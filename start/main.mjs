import { appendFile, mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

import { download, place, unpack } from './checker.mjs'
import { proofFromGitHub } from './proof.mjs'

const line = (text) => text.replaceAll(/\s+/g, ' ').replaceAll('%', '%25')

async function write(variable, text) {
  if (process.env[variable]) await appendFile(process.env[variable], `${text}\n`)
}

async function reportNotStarted(error) {
  console.log(`::error title=Release Check::${line(`Could not check: ${error.message}`)}`)
  await write('GITHUB_STEP_SUMMARY', `# Could not check\n\n${error.message}\n\nNothing was checked, so this is not a pass.`)
  await write('GITHUB_OUTPUT', 'result=unknown')
  process.exitCode = process.env.INPUT_STOP === 'false' ? 0 : 1
}

const folder = await mkdtemp(join(process.env.RUNNER_TEMP || tmpdir(), 'release-check-'))
try {
  const { version, sha256 } = JSON.parse(await readFile(new URL('../checker.json', import.meta.url), 'utf8'))
  const proof = await proofFromGitHub({ env: process.env })
  const { packed, newest } = await download({ version, proof })
  await place(unpack(packed, sha256), folder)
  delete process.env.ACTIONS_ID_TOKEN_REQUEST_URL
  delete process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN
  if (newest && newest !== version) console.log(`::notice title=Release Check::${line(`Version ${newest} is ready. This project uses ${version}.`)}`)
  await import(pathToFileURL(join(folder, 'src', 'main.mjs')).href)
} catch (error) {
  await reportNotStarted(error)
} finally {
  await rm(folder, { recursive: true, force: true }).catch(() => {})
}
