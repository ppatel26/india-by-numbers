import assert from 'node:assert/strict'
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { chromium } from '@playwright/test'
import { snapshot } from './data'
import manifest from './iris/manifest.json'
import collection from './iris/collection.json'

const root = 'pipeline/editorial'
const out = 'work/editorial'

export async function run(args: string[]) {
  if (args[0] === 'packet') {
    assert(args.length === 2, 'Use pnpm editorial packet <public chart slug>')
    const { blind, sha256, chart } = snapshot(args[1]!)
    const folder = `${out}/packets/${chart.slug}`
    mkdirSync(folder, { recursive: true })
    writeFileSync(`${folder}/observations.csv`, blind)
    console.log(`${folder}/observations.csv\nFull table SHA-256: ${sha256}`)
    return
  }
  const selected = [...manifest, ...collection].filter(item => !args.length || args.includes(item.id)).sort((a, b) => a.id.localeCompare(b.id))
  assert(!args.length || selected.length === args.length, 'Unknown, restricted or duplicate study ID.')
  const batch = selected.map(item => ({ ...item, ...snapshot(item.slug, item.sha256) }))
  const { sheet } = await import('./sheet')
  const folder = `${out}/${args.length ? 'sample' : 'gallery'}`
  mkdirSync(folder, { recursive: true })
  const browser = await chromium.launch()
  const records = []
  try {
    const page = await browser.newPage({ deviceScaleFactor: 2 })
    for (const { id, slug, chart, rows, csv, finding } of batch) {
      console.log(`${id} ${slug} (${rows.length} observations)`)
      copyFileSync(`${root}/iris/${id}.webp`, `${folder}/${id}.webp`)
      writeFileSync(`${folder}/${id}.csv`, csv)
      for (const width of ['wide', 'narrow'] as const) {
        for (const stage of ['original', 'synthesis', 'final'] as const) {
          const { html, review } = sheet(id, chart, rows, width, stage)
          if (stage === 'final' && width === 'wide') records.push({ id, slug, finding, title: chart.title, ...review })
          const file = `${folder}/../print-${args.length ? 'sample' : 'gallery'}.html`
          writeFileSync(file, html)
          await page.goto(pathToFileURL(file).href)
          await page.evaluate(() => document.fonts.ready)
          const overflow = await page.locator('article, article *:not(svg *)').evaluateAll(nodes => nodes.filter(n => n.scrollWidth > n.clientWidth + 1 && n.clientWidth).map(n => n.outerHTML.slice(0, 80)))
          assert.deepEqual(overflow, [], `${id} ${stage} ${width} overflow: ${overflow}`)
          await page.locator('article').screenshot({ path: `${folder}/${id}-${stage}-${width}.png` })
        }
      }
    }
  } finally {
    await browser.close()
  }
  const template = readFileSync(`${root}/gallery.html`, 'utf8')
  const json = JSON.stringify(records).replaceAll('<', '\\u003c')
  writeFileSync(`${folder}/index.html`, template.replace('/* RECORDS */', () => json))
  copyFileSync('public/favicon.svg', `${folder}/seal.svg`)
  for (const font of ['HankenGrotesk-400', 'HankenGrotesk-600', 'Marcellus']) copyFileSync(`assets/fonts/${font}.ttf`, `${folder}/${font}.ttf`)
  for (const name of ['hankengrotesk', 'marcellus']) copyFileSync(`assets/fonts/licences/${name}.txt`, `${folder}/${name}.txt`)
  console.log(`${folder}/index.html`)
}
