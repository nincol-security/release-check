import { CouldNotStart } from './problem.mjs'

const TRIES = 3
const TIMEOUT = 30_000

export async function request(address, { who, headers, fetch = globalThis.fetch, wait = 2000 }) {
  for (let attempt = 1; ; attempt += 1) {
    const answer = await fetch(address, { headers, redirect: 'error', signal: AbortSignal.timeout(TIMEOUT) }).catch(() => null)
    if (answer && answer.status < 500) return answer
    if (attempt === TRIES) throw new CouldNotStart(`${who} could not be reached after ${TRIES} tries. Run the check again in a few minutes.`)
    await new Promise((resolve) => setTimeout(resolve, wait * attempt))
  }
}
