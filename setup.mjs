import { randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'

// Never replace an existing deployment config or change a running site's salt.
function createIfMissing(name, data) {
  try {
    writeFileSync(name, data, { flag: 'wx', mode: 0o600 })
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
  }
}

createIfMissing('wrangler.jsonc', readFileSync('wrangler.example.jsonc'))
createIfMissing('private-config.js', "export const fingerprintSalt = '" + randomBytes(32).toString('hex') + "'\n")
