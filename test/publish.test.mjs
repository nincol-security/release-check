import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { githubAt, publish, reasonNotToPublish } from '../start/publish.mjs'

const NEW = 'b'.repeat(40)
const OLD = 'a'.repeat(40)

function pretend({ live = OLD, relation = 'ahead', marked = true, moves = 200, after = live, relationAfter = relation } = {}) {
  const calls = []
  let moved = false
  const github = async (method, path, body) => {
    if (method !== 'GET') calls.push([method, path, body])
    if (path.startsWith('git/ref/')) {
      const sha = moved ? after : live
      return sha ? { status: 200, body: { object: { sha } } } : { status: 404, body: {} }
    }
    if (path.startsWith('compare/')) return { status: 200, body: { status: moved ? relationAfter : relation } }
    if (path.startsWith('commits/')) return { status: 200, body: { statuses: marked ? [{ context: 'Release Check: published', state: 'success' }] : [] } }
    if (path.startsWith('statuses/')) return { status: 201, body: {} }
    moved = true
    return { status: moves, body: { message: 'Refused' } }
  }
  return { github, calls }
}
const publishWith = async (options) => {
  const { github, calls } = pretend(options)
  return { lines: await publish({ github, branch: 'live', commit: NEW }), calls }
}

describe('publish', () => {
  it('moves live forward without force and marks the commit', async () => {
    const { lines, calls } = await publishWith()
    assert.deepEqual(calls[0], ['PATCH', 'git/refs/heads/live', { sha: NEW, force: false }])
    assert.equal(calls[1][1], `statuses/${NEW}`)
    assert.deepEqual(lines, ['live is now bbbbbbb.'])
  })

  it('creates live the first time', async () => {
    const { calls } = await publishWith({ live: null, moves: 201 })
    assert.deepEqual(calls[0], ['POST', 'git/refs', { ref: 'refs/heads/live', sha: NEW }])
  })

  it('leaves live alone when a newer commit is there', async () => {
    const { lines, calls } = await publishWith({ relation: 'behind' })
    assert.deepEqual(calls, [])
    assert.match(lines[0], /newer commit/)
  })

  it('moves nothing when live already holds the commit', async () => {
    const { calls } = await publishWith({ relation: 'identical' })
    assert.deepEqual(calls.map(([, path]) => path), [`statuses/${NEW}`])
  })

  it('stops when live holds other work', async () => {
    await assert.rejects(publishWith({ relation: 'diverged' }), /holds work that is not in this commit/)
  })

  it('says when somebody moved live by hand', async () => {
    assert.match((await publishWith({ marked: false })).lines[0], /not put there by Release Check/)
  })

  it('gives the one command to run when GitHub refuses', async () => {
    await assert.rejects(publishWith({ moves: 403 }), new RegExp(`git push origin ${NEW}:refs/heads/live`))
  })

  it('is content when a newer run was faster', async () => {
    const { lines } = await publishWith({ moves: 422, after: 'c'.repeat(40), relationAfter: 'behind' })
    assert.match(lines[0], /moved by a newer run/)
  })

  it('runs only after a push to the main branch', () => {
    assert.equal(reasonNotToPublish({ event: 'push', ref: 'refs/heads/main', mainBranch: 'main' }), null)
    assert.match(reasonNotToPublish({ event: 'pull_request', ref: 'refs/pull/1/merge', mainBranch: 'main' }), /only after a push/)
    assert.match(reasonNotToPublish({ event: 'push', ref: 'refs/heads/other', mainBranch: 'main' }), /only on main/)
  })

  it('asks GitHub again when it is down or cannot be reached, then gives up', async () => {
    const answering = (...answers) => {
      const fetch = async () => {
        const status = answers.shift()
        if (status === undefined) throw new TypeError('fetch failed')
        return { status, json: async () => ({}) }
      }
      return githubAt({ api: 'x', repository: 'a/b', token: 't', fetch, wait: 0 })('GET', 'y')
    }
    assert.equal((await answering(502, undefined, 200)).status, 200)
    assert.equal((await answering(502, 502, 502, 200)).status, 502)
    await assert.rejects(answering(), /^Error: GitHub could not be reached after 3 tries\.$/)
  })
})
