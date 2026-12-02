// Encrypt the licensed CSVs for the repository (research/licensed/README.md).
//
//   LICENSED_DATA_KEY=<64 hex digits> node pipeline/licensed/seal.mjs [work/licensed]
//
// Reads each .csv in the folder (default work/licensed, which git ignores) and writes
// research/licensed/<name>.csv.enc. AES-256-GCM. The nonce is an HMAC of the plaintext, so the
// same CSV always gives the same file and git shows a change only when the data change.
// src/lib/data.ts decrypts the files in memory at build time.
import { createCipheriv, createDecipheriv, createHmac } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'

const hex = process.env.LICENSED_DATA_KEY ?? ''
if (!/^[0-9a-f]{64}$/.test(hex)) throw new Error('LICENSED_DATA_KEY must be 64 hex digits')
const key = Buffer.from(hex, 'hex')
const from = process.argv[2] ?? 'work/licensed'
const to = 'research/licensed'

for (const name of readdirSync(from).filter((f) => f.endsWith('.csv'))) {
  const plain = readFileSync(join(from, name))
  const iv = createHmac('sha256', key).update(plain).digest().subarray(0, 12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  const body = Buffer.concat([cipher.update(plain), cipher.final()])
  const sealed = Buffer.concat([iv, cipher.getAuthTag(), body])
  // Check the round trip before writing.
  const d = createDecipheriv('aes-256-gcm', key, sealed.subarray(0, 12))
  d.setAuthTag(sealed.subarray(12, 28))
  if (!Buffer.concat([d.update(sealed.subarray(28)), d.final()]).equals(plain)) throw new Error(`${name}: round trip failed`)
  writeFileSync(join(to, `${basename(name)}.enc`), sealed)
  console.log(`${to}/${name}.enc: ${plain.length} bytes sealed`)
}
