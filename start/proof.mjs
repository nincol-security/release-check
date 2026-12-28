import { CouldNotStart } from './problem.mjs'
import { request } from './request.mjs'

export const AUDIENCE = 'https://nincol.com/release-check'

const NOT_ALLOWED =
  'GitHub did not let this run show which project it belongs to. Add "id-token: write" under "permissions" in the workflow file. A pull request from a fork never gets this right.'

export async function proofFromGitHub({ env, ...options }) {
  const { ACTIONS_ID_TOKEN_REQUEST_URL: address, ACTIONS_ID_TOKEN_REQUEST_TOKEN: key } = env
  if (!address || !key) throw new CouldNotStart(NOT_ALLOWED)
  const asked = new URL(address)
  asked.searchParams.set('audience', AUDIENCE)
  const answer = await request(asked.href, { ...options, who: 'GitHub', headers: { authorization: `Bearer ${key}` } })
  const { value } = answer.ok ? await answer.json().catch(() => ({})) : {}
  if (typeof value !== 'string' || !value) throw new CouldNotStart(`GitHub answered ${answer.status} when this run asked it to confirm the project.`)
  return value
}
