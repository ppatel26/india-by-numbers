import { scaleLinear } from 'd3-scale'
import { comparison, WDI_UPDATED } from '~/content/international'
import type { Chart, Format } from '~/content/types'
import { fmt } from '~/lib/format'
import { isPlace } from '~/lib/geography'
import { attr, svg } from '~/lib/markup'
import { colorVar, seq, type Token } from '~/lib/tokens'
import { WIDTH, frame, hit, spread, xLabels, yGrid } from './axes'
import { tableOf } from './table'

/** Keep the original dot comparison even when the annual series starts earlier. */
export function annualComparison(spec: Parameters<typeof comparison>[0], start = 1990): Chart {
  const chart = comparison(spec)
  if (chart.kind !== 'dots') throw new Error(chart.slug)
  const [last, first] = chart.series
  if (!last || !first) throw new Error(`${chart.slug}: missing endpoints`)
  const years = Array.from({ length: +last.label - start + 1 }, (_, i) => {
    const period = String(+last.label - i)
    if (period === last.label) return last
    if (period === first.label) return first
    return { ...first, key: period, label: period, hidden: true, where: { ...first.where, period } }
  })
  return {
    ...chart, checked: '2026-12-28', geography: spec.countries ? 'Four countries and the world' : 'Seven countries and the world', rowHead: 'Country or world',
    series: years.map(s => ({ ...s, where: { ...s.where, release: `WDI, last updated ${WDI_UPDATED}` } })),
    processing: [`Take every available value from ${start} to ${last.label} for the selected panel from the same WDI update of 11 Nov 2026. Keep every digit WDI prints.`, ...spec.processing],
  }
}

// Keep each country's stroke across WDI comparisons, even when the ranking changes.
const countries: Record<string, [Token, string?]> = {
  India: ['ink'], Bangladesh: ['s5'], Pakistan: ['other-line'], Nepal: ['s7'],
  'Sri Lanka': ['s3'], China: ['s2'], Indonesia: ['s6'], World: ['slate', '8 4'],
}

const scales: Record<string, [number, number]> = {
  'life-expectancy-comparison': [50, 80],
  'women-labour-force-comparison': [10, 75],
  'fertility-rate-comparison': [0, 8],
  'gdp-per-person-comparison': [0, 26000],
  'armed-forces-comparison': [0, 4],
  'co2-per-person-comparison': [0, 10],
}

export function countryLines(chart: Chart, width: 'wide' | 'narrow') {
  const life = chart.slug === 'life-expectancy-comparison'
  const jobs = chart.slug === 'women-labour-force-comparison'
  const fertility = chart.slug === 'fertility-rate-comparison'
  const forces = chart.slug === 'armed-forces-comparison'
  const gdp = chart.slug === 'gdp-per-person-comparison'
  const format: Format = { ...chart.format, suffix: '', decimals: forces ? 2 : chart.format?.decimals }
  const narrow = width === 'narrow'
  const w = WIDTH[width]
  const left = gdp ? 62 : life || fertility ? 26 : 36
  const right = w - (narrow ? (gdp || fertility || forces ? 151 : 141) : 175)
  const top = 12
  const bottom = narrow ? 348 : 428
  const { columns, rows } = tableOf(chart)
  const years = columns.slice(1).reverse().map(Number)
  const last = years.at(-1)!
  const x = scaleLinear([years[0]!, last], [left, right])
  const y = scaleLinear(scales[chart.slug]!, [bottom, top])
  const lines = rows.map(({ head, cells }) => {
    const [color, dash] = countries[head]!
    const values = cells.toReversed().map((cell, i) => {
      if (!cell.raw) throw new Error(`${chart.slug}: missing ${head} in ${years[i]}`)
      return +cell.raw
    })
    return { head, values, stroke: colorVar(color), dash, india: head === 'India', y: y(values.at(-1)!) }
  })
  // Draw India last so the other countries never cover it at a crossing.
  const paths = lines.toSorted((a, b) => +a.india - +b.india).map(({ values, stroke, dash, india }) =>
    svg`<polyline points="${values.map((v, i) => svg`${x(years[i]!)},${y(v)} `)}" fill="none" stroke="${stroke}"
      stroke-width="${india ? 3.8 : 1.9}" stroke-linejoin="round"${attr('stroke-dasharray', dash)}/>`)
  const labels = spread(lines, narrow ? 20 : 23, top, bottom)
  const tx = right + 21
  const ends = labels.map(({ head, values, stroke, india, y, ly }) => svg`<g transform="translate(0 ${ly})" font-weight="${india ? 700 : 400}">
    <circle cx="${right}" cy="${y - ly}" r="${india ? 3.6 : 2.4}" fill="${stroke}"/>
    <path d="M${right + 4} ${y - ly}L${tx - 5} 0" stroke="${stroke}" stroke-width="1.25"/>
    <text x="${tx}" y="5">${head}</text><text x="${w - 1}" y="5" text-anchor="end">${fmt(values.at(-1)!, format)}</text></g>`)
  const india = lines.find(s => s.india)!
  const notes = (life ? [2021] : jobs ? [2005, 2020] : fertility ? [2011] : forces ? [1996] : []).map(year => {
    const value = india.values[years.indexOf(year)]!
    if (fertility || forces) {
      const ly = y(fertility ? 5.5 : 3.75)
      return svg`<g transform="translate(${x(year)} 0)" font-weight="700">
        <path d="M0 ${y(value)}V${ly + 5}" stroke="var(--slate)" stroke-dasharray="2 3"/>
        <circle cy="${y(value)}" r="4.5" stroke="var(--paper)" stroke-width="1.5"/>
        <text y="${ly}" text-anchor="middle">${year}</text></g>`
    }
    const peak = year === 2005
    const ly = y(peak ? 42.5 : life ? 60 : 15)
    return svg`<g transform="translate(${x(year)} 0)" font-weight="700">
      <path d="M0 ${y(value)}V${peak ? ly + 10 : ly}" stroke="var(--ink)"/>
      <circle cy="${y(value)}" r="4.5" stroke="var(--paper)" stroke-width="1.5"/>
      <text x="${peak ? (narrow ? 16 : 0) : -5}" y="${ly + 5}" text-anchor="${peak ? 'middle' : 'end'}">${year}: ${fmt(value, chart.format)}</text></g>`
  })
  // A small lead can be less than a pixel. Print both sides without moving either line.
  const comparisonYears = fertility ? [2010, 2011, last] : forces ? [1995, 1996, last]
    : gdp ? [1990, 2022, last] : life || jobs ? [] : [1970, 1990, last]
  const benchmark = lines.find(s => s.head === (forces ? 'China' : 'World'))!
  const measure = fertility ? 'India − world · births per woman' : forces ? 'India − China · percentage points'
    : gdp ? 'World − India · international dollars' : 'India as a share of the world average'
  const detail = comparisonYears.length > 0 && svg`<g transform="translate(0 ${bottom + 53})">
    <text font-weight="600">${measure}</text>
    ${comparisonYears.map((year, j) => {
      const i = years.indexOf(year)
      const a = india.values[i]!, b = benchmark.values[i]!
      const result = fertility || forces ? fmt(a - b, { signed: true, decimals: forces ? 4 : 3 }).replace('-', '−')
        : gdp ? fmt(b - a, { decimals: 0 }) : fmt(100 * a / b, { decimals: 1, unit: '%' })
      const px = narrow ? [0, w / 2, w - 1][j]! : w - 1 - (2 - j) * 172
      const anchor = narrow ? ['start', 'middle', 'end'][j] : 'end'
      return svg`<text x="${px}" y="${narrow ? 22 : 0}" text-anchor="${anchor}"><tspan fill="var(--slate)">${year}: </tspan>${result}</text>`
    })}</g>`
  const replacement = fertility && svg`<g fill="var(--slate)">
    <path d="M${left} ${y(2.1)}H${right}" stroke="var(--slate)" stroke-dasharray="2 3"/>
    <path d="M${left + 6} ${y(2.1)}v30" stroke="var(--slate)"/>
    <text x="${left + 2}" y="${y(2.1) + 46}">Replacement ≈ 2.1</text></g>`
  const startY = y(gdp ? 9400 : 2.9)
  const start = (gdp || chart.slug === 'co2-per-person-comparison') && svg`<g font-weight="700">
    <path d="M${left} ${y(india.values[0]!)}V${startY}" stroke="var(--ink)"/>
    <circle cx="${left}" cy="${y(india.values[0]!)}" r="3.5"/>
    <text x="${left + 4}" y="${startY}">${years[0]}: ${fmt(india.values[0]!, format)}</text></g>`
  const interval = years.length > 40 ? 10 : 5
  const ticks = years.filter(year => year === last || ((year - years[0]!) % (narrow ? 2 * interval : interval) === 0 && x(last) - x(year) >= 42))
  const step = x(years[1]!) - left
  const hits = years.map((year, i) => hit(x(year) - step / 2, top, step, bottom - top, () =>
    [String(year), ...lines.toSorted((a, b) => b.values[i]! - a.values[i]!).map(s =>
      `${s.head}: ${fmt(s.values[i]!, chart.format)}${life ? ' years' : ''}`)].join('\n'), String(year)))
  return frame(width, bottom + (detail ? narrow ? 82 : 61 : 27), chart.title, svg`${yGrid(y, y.ticks(6), left, right, format)}
    ${xLabels(ticks.map(year => ({ x: x(year), label: String(year) })), bottom + 6)}
    <g fill="var(--ink)" font-size="${narrow ? 14 : 16}">${replacement}${paths}${ends}${notes}${start}${detail}</g><g class="hits">${hits}</g>`)
}

/** Research surveys have different schedules. Never bridge missing years with a line. */
export function researchHistory(chart: Chart, width: 'wide' | 'narrow', social = false) {
  const spending = chart.slug === 'rd-spending-comparison'
  const narrow = width === 'narrow'
  const w = WIDTH[width]
  const { columns, rows } = tableOf(chart)
  const years = columns.slice(1).reverse().map(Number)
  const left = spending ? 46 : 54
  const right = w - (narrow ? 136 : 166)
  const bottom = narrow ? 350 : 394
  const x = scaleLinear([years[0]!, years.at(-1)!], [left, right])
  const y = scaleLinear([0, spending ? 2.5 : 1800], [bottom, 15])
  const series = rows.map(({ head, cells }) => {
    const values = cells.toReversed().map(c => c.raw ? Number(c.raw) : null)
    const [token, dash] = countries[head]!
    const last = values.at(-1)!
    return { head, values, stroke: colorVar(token), dash, last, y: y(last), india: head === 'India' }
  }).sort((a, b) => +a.india - +b.india)
  const marks = series.map(({ head, values, stroke, dash, india }) => {
    const path = spending && svg`<path fill="none" stroke="${stroke}" stroke-linejoin="round" stroke-width="${india ? 3.6 : 2}"${attr('stroke-dasharray', dash)}
      d="${values.map((v, i) => v == null ? '' : `${values[i - 1] == null ? 'M' : 'L'}${x(years[i]!)} ${y(v)}`).join(' ')}"/>`
    const points = values.map((v, i) => {
      if (v == null || (spending && values.every(n => n != null) && i !== values.length - 1)) return null
      const shape = head === 'World' ? svg`<rect x="-4" y="-4" width="8" height="8"/>`
        : head === 'Indonesia' ? svg`<path d="M0 -5L4 0L0 5L-4 0Z"/>`
        : head === 'Sri Lanka' ? svg`<circle r="3.6" fill="var(--paper)" stroke="${stroke}" stroke-width="1.8"/>`
        : svg`<circle r="${india ? 4.3 : 3}"/>`
      return svg`<g transform="translate(${x(years[i]!)} ${y(v)})" fill="${stroke}">${shape}</g>`
    })
    return svg`<g>${path}${points}</g>`
  })
  const ends = spread(series, narrow ? 23 : 26, 15, bottom - 4).map(({ head, stroke, last, y, ly, india }) =>
    svg`<g transform="translate(0 ${ly})" font-weight="${india ? 700 : 400}">
      <path d="M${right + 5} ${y - ly}L${right + 16} 0" stroke="${stroke}" stroke-width="1.5"/>
      <text x="${right + 19}" y="5">${head}</text><text x="${w - 1}" y="5" text-anchor="end">${fmt(last, chart.format)}</text></g>`)
  const india = series.find(s => s.india)!.values
  const comparison = series.find(s => s.head === (spending ? 'China' : 'World'))!.values
  const peak = india[years.indexOf(2008)]
  const label = spending && peak != null && svg`<g transform="translate(${x(2008)} ${y(peak)})" font-weight="600">
    <path d="M0 0V-23" stroke="var(--ink)"/><circle r="4"/><text x="${narrow ? 25 : 0}" y="-29" text-anchor="middle">2008: ${fmt(peak, chart.format)}</text></g>`
  const detail = spending ? svg`<text font-weight="600">China − India · percentage points</text>
    ${[1998, 1999, 2020].map((year, j) => {
      const i = years.indexOf(year)
      const gap = fmt(comparison[i]! - india[i]!, { signed: true, decimals: 3 }).replace('-', '−')
      return svg`<text x="${narrow ? [0, w / 2, w - 1][j] : w - 1 - (2 - j) * 172}" y="${narrow ? 23 : 0}" text-anchor="${narrow ? ['start', 'middle', 'end'][j] : 'end'}"><tspan fill="var(--slate)">${year}: </tspan>${gap}</text>`
    })}` : svg`<text fill="var(--slate)">Gaps use unrounded rates.</text>
    ${[0, ...years.filter((_, i) => comparison[i] != null && india[i] != null)].map((year, j) => {
      const i = years.indexOf(year)
      const a = india[i]!, b = comparison[i]!
      const cells = year ? [year, fmt(a, chart.format), fmt(b, chart.format), fmt(b - a, chart.format), fmt(100 * a / b, { decimals: 1, unit: '%' })]
        : ['Year', 'India', 'World', 'Gap', 'India / world']
      return svg`<g transform="translate(0 ${24 + j * 22})" fill="${year ? 'var(--ink)' : 'var(--slate)'}">
        ${cells.map((v, k) => svg`<text x="${k ? (w - 1) * [0, .25, .46, .66, 1][k]! : 0}" text-anchor="${k ? 'end' : 'start'}">${v}</text>`)}</g>`
    })}`
  if (social && !spending) return frame(width, 194, chart.title, svg`<g transform="translate(0 21)" font-size="18">${detail}</g>`)
  const ticks = years.filter(year => (year - 1996) % (narrow ? 8 : 4) === 0)
  const step = x(1997) - left
  const hits = years.map((year, i) => hit(x(year) - step / 2, 12, step, bottom - 12, () =>
    [year, ...series.toReversed().map(s => `${s.head}: ${s.values[i] == null ? 'No data' : fmt(s.values[i], chart.format)}`)].join('\n'), String(year)))
  return frame(width, bottom + (spending ? narrow ? 85 : 62 : 220), chart.title, svg`${yGrid(y, y.ticks(6), left, right, chart.format)}
    ${xLabels(ticks.map(year => ({ x: x(year), label: String(year) })), bottom + 6)}
    <g fill="var(--ink)" font-size="${narrow ? 14 : 16}">${marks}${ends}${label}<g transform="translate(0 ${bottom + 52})">${detail}</g></g><g class="hits">${hits}</g>`)
}

export function wheatHarvests(chart: Chart, width: 'wide' | 'narrow') {
  const { columns, rows } = tableOf(chart)
  const periods = columns.slice(1).reverse()
  const dates = ['2005-06', '2024-25']
  const labels = dates.map(date => periods.indexOf(date))
  const latest = (r: typeof rows[number]) => r.cells[0]!.raw ? +r.cells[0]!.raw : -Infinity
  rows.sort((a, b) => latest(b) - latest(a))
  const narrow = width === 'narrow'
  const w = WIDTH[width]
  const top = 66
  const height = 25
  const left = narrow ? 142 : 190
  const right = narrow ? 234 : 702
  const step = (right - left) / periods.length
  const x = (i: number) => left + (i + .5) * step
  const at = (i: number) => w - 2 - (dates.length - 1 - i) * (narrow ? 63 : 96)
  const key = svg`<g fill="var(--slate)" font-size="14">
    ${seq.map((color, i) => svg`<rect x="${i * 44}" width="43" height="11" fill="${colorVar(color)}"/>
      ${i > 0 && svg`<text x="${i * 44}" y="27" text-anchor="middle">${fmt(i * 1000)}</text>`}`)}
    <rect x="280" y="3" width="14" height="11" fill="var(--paper)" stroke="var(--rule)"/><text x="300" y="14">No data</text></g>`
  const header = svg`<g transform="translate(0 ${top - 9})" fill="var(--slate)">
    <text>State or UT</text>
    ${narrow && svg`<text x="${(left + right) / 2}" text-anchor="middle">20 harvests</text>`}
    ${!narrow && [0, 5, 10, 15, 19].map(i =>
      svg`<text x="${x(i)}" text-anchor="middle">${periods[i]!.replace('-', '–')}</text>`)}
    ${dates.map((date, i) => svg`<text x="${at(i)}" text-anchor="end">${date.replace('-', '–')}</text>`)}</g>`
  const body = rows.map(({ head, key, cells }, j) => {
    const india = key === 'india'
    const values = cells.toReversed().map(cell => cell.raw ? +cell.raw : null)
    const value = (i: number) => values[i] == null ? '–' : fmt(values[i], chart.format)
    const name = svg`<text class="name">${head}</text>`
    const ink = india ? 'var(--s7)' : 'var(--ink)'
    const marks = values.map((v, i) => svg`<rect x="${left + i * step}" y="2" width="${step - (narrow ? .5 : 1)}" height="${height - 4}"
      fill="${v == null ? 'var(--paper)' : colorVar(seq[Math.floor(v / 1000)]!)}" stroke="${v == null ? 'var(--rule)' : 'none'}"/>`)
    return svg`<g class="row" data-geo="${key}" transform="translate(0 ${top + j * height})">
      ${india && svg`<rect width="${w}" height="${height}" fill="var(--band)"/>`}
      <g transform="translate(0 ${height / 2 + 5})" fill="${ink}" font-weight="${india ? 700 : 400}">
        ${isPlace(key) ? svg`<a href="/states/${key}/">${name}</a>` : name}
        ${labels.map((index, i) => svg`<text x="${at(i)}" text-anchor="end" font-weight="${india || i === labels.length - 1 ? 700 : 400}">${value(index)}</text>`)}</g>
      ${marks}<g class="hits">${periods.map((p, i) => hit(left + i * step, 0, step, height,
        () => `${head} · ${p.replace('-', '–')}\n${values[i] == null ? 'No data' : value(i) + ' kg per hectare'}`))}</g></g>`
  })
  return frame(width, top + rows.length * height, chart.title, svg`<g font-size="${narrow ? 14 : 16}">${key}${header}${body}</g>`)
}
