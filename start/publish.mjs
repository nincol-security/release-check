import { readFileSync } from 'node:fs'

import { startedAs } from './startedAs.mjs'

const MARK = 'Release Check: published'
const TRIES = 3

export function githubAt({ api, repository, token, fetch = globalThis.fetch, wait = 1000 }) {
  return async (method, path, body) => {
    for (let attempt = 1; ; attempt += 1) {
      const answer = await fetch(`${api}/repos/${repository}/${path}`, {
        method,
        headers: { accept: 'application/vnd.github+json', authorization: `Bearer ${token}`, 'x-github-api-version': '2022-11-28' },
        body: body && JSON.stringify(body),
        signal: AbortSignal.timeout(30_000),
      }).catch(() => null)
      if (answer && (answer.status < 500 || attempt === TRIES)) return { status: answer.status, body: await answer.json().catch(() => ({})) }
      if (attempt === TRIES) throw new Error(`GitHub could not be reached after ${TRIES} tries.`)
      await new Promise((resolve) => setTimeout(resolve, wait * attempt))
    }
  }
}

function expect({ status, body }, allowed, doing) {
  if (!allowed.includes(status)) throw new Error(`GitHub answered ${status} while ${doing}${body.message ? `: ${body.message}` : ''}.`)
  return body
}

async function relation(github, published, commit) {
  const { status } = expect(await github('GET', `compare/${published}...${commit}?per_page=1`), [200], 'comparing the two commits')
  if (!['identical', 'ahead', 'behind', 'diverged'].includes(status)) throw new Error('GitHub gave an answer we do not know while comparing the two commits.')
  return status
}

async function publishedCommit(github, branch) {
  const answer = await github('GET', `git/ref/heads/${branch}`)
  return answer.status === 404 ? null : expect(answer, [200], `reading ${branch}`).object.sha
}

async function cameThroughTheCheck(github, commit) {
  const { statuses } = expect(await github('GET', `commits/${commit}/status?per_page=100`), [200], 'reading what is published')
  return statuses.some(({ context, state }) => context === MARK && state === 'success')
}

const mark = async (github, commit) =>
  expect(await github('POST', `statuses/${commit}`, { state: 'success', context: MARK, description: 'Moved forward after a pass' }), [201], 'marking the commit')

export async function publish({ github, branch, commit }) {
  const lines = []
  const before = await publishedCommit(github, branch)
  const byHand = before !== null && !(await cameThroughTheCheck(github, before))
  if (byHand) lines.push(`${branch} held ${before.slice(0, 7)}, which was not put there by Release Check.`)

  const found = before === null ? 'missing' : await relation(github, before, commit)
  if (found === 'behind') return [...lines, `${branch} already holds a newer commit, so it stays where it is.`]
  if (found === 'diverged') throw new Error(`${branch} holds work that is not in this commit, so it was not moved. Bring that work into your main branch first.`)

  if (found !== 'identical') {
    const answer =
      found === 'missing'
        ? await github('POST', 'git/refs', { ref: `refs/heads/${branch}`, sha: commit })
        : await github('PATCH', `git/refs/heads/${branch}`, { sha: commit, force: false })
    if (![200, 201].includes(answer.status)) {
      const now = await publishedCommit(github, branch)
      if (now && now !== before && ['identical', 'behind'].includes(await relation(github, now, commit))) return [...lines, `${branch} was moved by a newer run, so it stays where it is.`]
      throw new Error(`GitHub refused to move ${branch}: ${answer.body.message ?? answer.status}. To publish this commit yourself, run: git push origin ${commit}:refs/heads/${branch}`)
    }
  }
  await mark(github, commit)
  return [...lines, found === 'identical' ? `${branch} already holds ${commit.slice(0, 7)}.` : `${branch} is now ${commit.slice(0, 7)}.`]
}

export function reasonNotToPublish({ event, ref, mainBranch }) {
  if (!['push', 'workflow_dispatch'].includes(event)) return `Publishing runs only after a push, not on "${event}".`
  if (ref !== `refs/heads/${mainBranch}`) return `Publishing runs only on ${mainBranch}, not on ${ref}.`
  return null
}

if (startedAs(import.meta.url)) {
  const { GITHUB_API_URL, GITHUB_REPOSITORY, GITHUB_SHA, GITHUB_REF, GITHUB_EVENT_NAME, GITHUB_EVENT_PATH, INPUT_TOKEN, INPUT_BRANCH } = process.env
  const line = (text) => text.replaceAll(/\s+/g, ' ').replaceAll('%', '%25')
  try {
    const mainBranch = JSON.parse(readFileSync(GITHUB_EVENT_PATH, 'utf8')).repository.default_branch
    const reason = reasonNotToPublish({ event: GITHUB_EVENT_NAME, ref: GITHUB_REF, mainBranch })
    if (reason) throw new Error(reason)
    if (!/^[\w][\w./-]*$/.test(INPUT_BRANCH) || INPUT_BRANCH.includes('..') || INPUT_BRANCH === mainBranch) throw new Error('"branch" has to be the name of a branch other than the main one.')
    const lines = await publish({ github: githubAt({ api: GITHUB_API_URL, repository: GITHUB_REPOSITORY, token: INPUT_TOKEN }), branch: INPUT_BRANCH, commit: GITHUB_SHA })
    for (const text of lines) console.log(`::notice title=Release Check::${line(text)}`)
  } catch (error) {
    console.log(`::error title=Not published::${line(error.message)}`)
    process.exitCode = 1
  }
}
