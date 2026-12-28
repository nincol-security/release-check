import { createHash } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { gunzipSync } from 'node:zlib'

import { CouldNotStart } from './problem.mjs'
import { request } from './request.mjs'

export const HOME = 'https://api.nincol.com/api/v1/release-check/checker'

const LARGEST = 20_000_000
const SAFE_PATH = /^(?:[\w-][\w.-]*\/)*[\w-][\w.-]*$/

const REASONS = {
  401: 'Nincol could not confirm the project with GitHub. Run the check again.',
  404: 'Nincol does not have this version of the check. Copy the newest set-up file from nincol.com/release-check/set-up.',
  429: 'This project has asked for the check too often. Wait an hour and run it again.',
}

export async function download({ version, proof, ...options }) {
  const answer = await request(`${HOME}/${version}/`, { ...options, who: 'Nincol', headers: { authorization: `Bearer ${proof}` } })
  if (!answer.ok) throw new CouldNotStart(REASONS[answer.status] ?? `Nincol answered ${answer.status} when this run asked for the check.`)
  return { packed: Buffer.from(await answer.arrayBuffer()), newest: answer.headers.get('release-check-newest') }
}

export function unpack(packed, sha256) {
  if (createHash('sha256').update(packed).digest('hex') !== sha256)
    throw new CouldNotStart('The check that arrived is not the one this version expects, so it was not started. Tell us at info@nincol.com.')
  const { files } = JSON.parse(gunzipSync(packed, { maxOutputLength: LARGEST }))
  const unsafe = Object.keys(files).find((path) => !SAFE_PATH.test(path))
  if (unsafe !== undefined) throw new CouldNotStart(`The check holds a file with a name that is not allowed: "${unsafe}"`)
  return files
}

export async function place(files, folder) {
  for (const [path, text] of Object.entries(files)) {
    const file = join(folder, path)
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, text, { flag: 'wx' })
  }
}
