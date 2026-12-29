import { INDIA, geoName } from '~/lib/geography'
import { svg } from '~/lib/markup'
import { WIDTH, frame, tipAttr } from './axes'
import type { Decision } from './decision'
import { fitRow } from './dots'
import { tableOf } from './table'

/** Count shortfalls at the published precision. Neither India nor an exact tie counts. */
export const stateParity: NonNullable<Decision['plot']> = (chart, width, social) => {
  if (chart.kind !== 'states' || !chart.timeline) throw new Error(chart.slug)
  const table = tableOf(chart)
  const years = table.columns.slice(1)
  const rows = table.rows.map(({ key, cells }) => {
    const values = cells.map(c => c.raw)
    return { key, values, below: values.filter(v => +v < 1).length }
  })
  const peers = rows.filter(r => r.key !== INDIA).sort((a, b) => b.below - a.below || geoName(a.key).localeCompare(geoName(b.key)))
  const narrow = width === 'narrow'
  const w = WIDTH[width]
  const left = narrow ? 133 : 304
  const col = (w - left) / years.length
  const x = (i: number) => left + (i + 0.5) * col
  const dates = years.map((year, i) => svg`<text x="${x(i)}" text-anchor="middle" fill="var(--slate)">${year.slice(narrow ? 2 : 0).replace('-', '–')}</text>`)
  const counts = years.map((_, i) => {
    const n = peers.filter(r => +r.values[i]! < 1).length
    const h = n * 5
    return svg`<rect x="${x(i) - col * 0.3}" y="${70 - h}" width="${col * 0.6}" height="${h}" fill="var(--year3)"/>
      <text x="${x(i)}" y="${64 - h}" font-weight="600" text-anchor="middle">${n}</text>`
  })
  // On the social card, keep the all-state counts but name just the four uninterrupted runs.
  const shown = social ? peers.filter(r => r.below === years.length) : peers
  const body = [rows.find(r => r.key === INDIA)!, ...shown].map(({ key, below, values }, i) => {
    const strong = key === INDIA || below === years.length
    const label = svg`<text class="name" font-weight="${strong ? 600 : 400}" y="5">${fitRow(key, narrow ? 18 : 45)}</text>`
    const tip = () => [geoName(key), ...years.map((year, j) => `${year}: ${values[j]}`)].join('\n')
    return svg`<g class="row" data-geo="${key}" transform="translate(0,${110 + 23 * i})"${tipAttr(tip)}>
      <rect y="-11" width="${w}" height="22" fill="${key === INDIA ? 'var(--band)' : 'transparent'}"/>
      ${key === INDIA ? label : svg`<a href="/states/${key}/">${label}</a>`}
      ${values.map((v, j) => svg`${+v < 1 && svg`<rect x="${left + j * col + 1}" y="-11" width="${col - 2}" height="22" fill="var(--year3)"/>`}
        <text x="${x(j)}" y="5" text-anchor="middle" font-weight="${strong ? 600 : 400}" fill="${+v < 1 ? 'var(--paper)' : 'var(--ink)'}">${v}</text>`)}
    </g>`
  })
  const end = 110 + 23 * body.length
  return frame(width, end + (social ? 0 : 15), chart.title, svg`<g font-size="${narrow ? 14 : 16}" fill="var(--ink)">
    <text y="44" font-weight="600" fill="var(--year3)">States and UTs</text>
    <text y="64" fill="var(--year3)">below 1.00 (of ${peers.length})</text>
    ${counts}<path d="M${left} 70H${w}" stroke="var(--rule)"/>
    <text y="89" fill="var(--slate)">1.00 = parity</text>
    <g transform="translate(0,89)">${dates}</g>${body}
    ${!social && svg`<g transform="translate(0,${end + 7})">${dates}</g>`}
  </g>`)
}
