import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

import { HOME, download, place, unpack } from '../start/checker.mjs'
import { CouldNotStart } from '../start/problem.mjs'
import { AUDIENCE, proofFromGitHub } from '../start/proof.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const folders = []
after(() => Promise.all(folders.map((folder) => rm(folder, { recursive: true, force: true }))))

async function emptyFolder() {
  const folder = await mkdtemp(join(tmpdir(), 'release-check-test-'))
  folders.push(folder)
  return folder
}

const packedWith = (files) => gzipSync(JSON.stringify({ files }))
const sumOf = (packed) => createHash('sha256').update(packed).digest('hex')
const refusal = (words) => (error) => error instanceof CouldNotStart && words.test(error.message)

function answering(...answers) {
  const asked = []
  const fetch = async (address, options) => {
    asked.push({ address, ...options })
    const answer = answers.length > 1 ? answers.shift() : answers[0]
    if (answer instanceof Error) throw answer
    return answer.clone()
  }
  return { asked, options: { fetch, wait: 0 } }
}

describe('asking GitHub which project this is', () => {
  const env = { ACTIONS_ID_TOKEN_REQUEST_URL: 'https://github.example/token?api-version=2.0', ACTIONS_ID_TOKEN_REQUEST_TOKEN: 'short-lived' }

  it('asks for a note that only Nincol accepts', async () => {
    const { asked, options } = answering(Response.json({ value: 'signed-note' }))
    assert.equal(await proofFromGitHub({ env, ...options }), 'signed-note')
    const address = new URL(asked[0].address)
    assert.equal(address.searchParams.get('audience'), AUDIENCE)
    assert.equal(address.searchParams.get('api-version'), '2.0')
    assert.equal(asked[0].headers.authorization, 'Bearer short-lived')
  })

  it('says which line is missing when the workflow does not allow it', async () => {
    await assert.rejects(proofFromGitHub({ env: {} }), refusal(/Add "id-token: write" under "permissions"/))
  })

  it('does not go on with an empty or refused answer', async () => {
    for (const answer of [Response.json({}), Response.json({ value: '' }), new Response('no', { status: 403 }), new Response('not json')])
      await assert.rejects(proofFromGitHub({ env, ...answering(answer).options }), refusal(/GitHub answered \d+/))
  })
})

describe('getting the checker from Nincol', () => {
  it('asks for its own version and shows the note', async () => {
    const { asked, options } = answering(new Response('packed', { headers: { 'release-check-newest': '1.4.0' } }))
    const { packed, newest } = await download({ version: '1.0.0', proof: 'signed-note', ...options })
    assert.equal(packed.toString(), 'packed')
    assert.equal(newest, '1.4.0')
    assert.equal(asked[0].address, `${HOME}/1.0.0/`)
    assert.equal(asked[0].headers.authorization, 'Bearer signed-note')
    assert.equal(asked[0].redirect, 'error')
  })

  it('tries again when the line is down, and gives up after three times', async () => {
    const away = answering(new Error('no line'), new Response('', { status: 502 }), new Response('packed'))
    assert.equal((await download({ version: '1.0.0', proof: 'x', ...away.options })).packed.toString(), 'packed')
    const down = answering(new Response('', { status: 503 }))
    await assert.rejects(download({ version: '1.0.0', proof: 'x', ...down.options }), refusal(/Nincol could not be reached after 3 tries/))
    assert.equal(down.asked.length, 3)
  })

  it('explains each refusal and does not repeat the question', async () => {
    const reasons = { 401: /could not confirm the project/, 404: /does not have this version/, 429: /too often/, 418: /answered 418/ }
    for (const [status, words] of Object.entries(reasons)) {
      const { asked, options } = answering(new Response('', { status: Number(status) }))
      await assert.rejects(download({ version: '1.0.0', proof: 'x', ...options }), refusal(words))
      assert.equal(asked.length, 1)
    }
  })
})

describe('opening the checker', () => {
  it('opens only the file this version expects', () => {
    const packed = packedWith({ 'src/main.mjs': 'export {}' })
    assert.deepEqual(unpack(packed, sumOf(packed)), { 'src/main.mjs': 'export {}' })
    assert.throws(() => unpack(packedWith({ 'src/main.mjs': 'export { }' }), sumOf(packed)), refusal(/not the one this version expects/))
  })

  it('refuses a file that would land outside its folder', () => {
    for (const path of ['../outside', '/etc/passwd', 'src/../../outside', 'C:\\outside', 'src\\main.mjs', '', 'src//main.mjs', '.git/config']) {
      const packed = packedWith({ [path]: 'x' })
      assert.throws(() => unpack(packed, sumOf(packed)), refusal(/name that is not allowed/), path)
    }
  })

  it('writes the files and never replaces one', async () => {
    const folder = await emptyFolder()
    await place({ 'src/main.mjs': 'one', 'rules/code/go.yml': 'two' }, folder)
    assert.equal(await readFile(join(folder, 'rules/code/go.yml'), 'utf8'), 'two')
    await assert.rejects(place({ 'src/main.mjs': 'three' }, folder))
  })
})

describe('a whole run', () => {
  const CHECKER = `
import { appendFile } from 'node:fs/promises'
import { word } from './word.mjs'
console.log(word, process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN ?? 'no key left')
await appendFile(process.env.GITHUB_OUTPUT, 'result=stopped\\n')
process.exitCode = 1
`

  async function runWith({ served, expected = served, status = 200, env = {} }) {
    const project = await emptyFolder()
    await cp(join(root, 'start'), join(project, 'start'), { recursive: true })
    await writeFile(join(project, 'package.json'), '{ "type": "module" }')
    await writeFile(join(project, 'checker.json'), JSON.stringify({ version: '1.0.0', sha256: sumOf(expected) }))
    const server = createServer((asked, answer) => {
      if (asked.url.startsWith('/token')) return answer.end(JSON.stringify({ value: 'signed-note' }))
      answer.writeHead(asked.headers.authorization === 'Bearer signed-note' ? status : 401, { 'release-check-newest': '1.1.0' })
      return answer.end(served)
    })
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
    const address = `http://127.0.0.1:${server.address().port}`
    const starter = join(project, 'start/checker.mjs')
    await writeFile(starter, (await readFile(starter, 'utf8')).replace(HOME, address))
    const temp = join(project, 'temp')
    await mkdir(temp)
    const run = spawn(process.execPath, [join(project, 'start/main.mjs')], {
      env: {
        PATH: process.env.PATH,
        SystemRoot: process.env.SystemRoot,
        RUNNER_TEMP: temp,
        GITHUB_OUTPUT: join(project, 'output'),
        GITHUB_STEP_SUMMARY: join(project, 'summary'),
        ACTIONS_ID_TOKEN_REQUEST_URL: `${address}/token`,
        ACTIONS_ID_TOKEN_REQUEST_TOKEN: 'short-lived',
        ...env,
      },
    })
    let log = ''
    for (const stream of [run.stdout, run.stderr]) stream.on('data', (part) => (log += part))
    const code = await new Promise((resolve) => run.on('close', resolve))
    server.close()
    const read = (name) => readFile(join(project, name), 'utf8').catch(() => '')
    return { code, log, output: await read('output'), summary: await read('summary'), left: await readdir(temp) }
  }

  const checker = packedWith({ 'src/main.mjs': CHECKER, 'src/word.mjs': "export const word = 'checked'" })

  it('starts the checker, passes on its result and leaves nothing behind', async () => {
    const { code, log, output, left } = await runWith({ served: checker })
    assert.match(log, /checked no key left/)
    assert.match(log, /Version 1\.1\.0 is ready\. This project uses 1\.0\.0\./)
    assert.equal(code, 1)
    assert.equal(output, 'result=stopped\n')
    assert.deepEqual(left, [])
  })

  it('is never a pass when the checker is not the expected one', async () => {
    const { code, log, output, summary } = await runWith({ served: checker, expected: packedWith({}) })
    assert.equal(code, 1)
    assert.doesNotMatch(log, /checked/)
    assert.equal(output, 'result=unknown\n')
    assert.match(summary, /^# Could not check\n\nThe check that arrived is not the one/)
  })

  it('fails without the right to show the project, unless it only reports', async () => {
    const env = { ACTIONS_ID_TOKEN_REQUEST_URL: '' }
    assert.equal((await runWith({ served: checker, env })).code, 1)
    const reporting = await runWith({ served: checker, env: { ...env, INPUT_STOP: 'false' } })
    assert.equal(reporting.code, 0)
    assert.equal(reporting.output, 'result=unknown\n')
  })
})
