import { realpathSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export const startedAs = (address, file = process.argv[1]) => Boolean(file) && address === pathToFileURL(realpathSync(file)).href
