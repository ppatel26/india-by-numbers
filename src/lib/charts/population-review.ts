import { scaleLinear } from 'd3-scale'
import type { Point } from '~/lib/data'
import { fmt, formatNumber } from '~/lib/format'
import { attr, svg } from '~/lib/markup'
import { colorVar } from '~/lib/tokens'
import { frame, hit, tipAttr, WIDTH, xLabels, yGrid } from './axes'
import type { Decision } from './decision'
import { seriesOf } from './model'

type Plot = NonNullable<Decision['plot']>

// Different sources cover adjacent years. End the time axis at the last SRS
// observation and give the two UN projections a separate, dated readout.
export const vitalRates: Plot = (chart, width) => {
  const narrow = width === 'narrow', w = WIDTH[width]
  const fertility = chart.slug === 'fertility-rate-india'
  const all = seriesOf(chart)
  const estimates = all.filter(s => !s.key.endsWith('-wpp_projection'))
  const survey = estimates.filter(s => s.key.endsWith('-srs'))
  const last = survey[0]!.points.at(-1)!
  const rates = (year: number) => survey.map(s => s.points.find(p => p.t === year)!.y!)
  const spike = rates(2021)[1]
  const left = 28, right = w - (fertility ? 28 : 65), bottom = narrow ? 244 : 306
  const x = scaleLinear([1950, 2024], [left, right])
  const y = scaleLinear([0, fertility ? 7 : 50], [bottom, 38])
  const boundary = x(1970.5)
  const ticks = (narrow ? [1950, 1971, 1990, 2005, 2024] : [1950, 1960, 1971, 1980, 1990, 2000, 2010, 2024])
    .map(t => ({ x: x(t), label: String(t) }))
  const paths = estimates.map(s => svg`<polyline points="${s.points.map(p => svg`${x(p.t)},${y(p.y!)} `)}"
    stroke="${colorVar(s.color)}" fill="none" stroke-width="${survey.includes(s) ? 2.5 : 1.75}" stroke-linejoin="round"/>`)
  const hits = Array.from({ length: 75 }, (_, i) => {
    const year = i + 1950
    const values = estimates.flatMap(s => s.points.filter(p => p.t === year).map(p => `${s.label}: ${p.raw}`))
    return hit(x(year - 0.5), 32, x(1951) - left, bottom - 32, () => [year, ...values].join('\n'), String(year))
  })
  const history = svg`${yGrid(y, y.ticks(fertility ? 7 : 5), left, right)}${xLabels(ticks, bottom + 5)}
    <rect x="${left}" y="30" width="${boundary - left}" height="${bottom - 30}" fill="var(--band)" opacity="0.6"/>
    <text x="${boundary - 8}" y="18" text-anchor="end">UN estimates</text>
    <text x="${boundary + 8}" y="18" font-weight="600">SRS survey estimates</text>
    <path d="M${boundary} 6V${bottom}" stroke="var(--slate)" stroke-dasharray="1 3"/>${paths}`
  const detailTop = bottom + 53
  const detail = fertility ? svg`
    <path d="M${left} ${y(2.1)}H${right}" stroke="var(--slate)" stroke-dasharray="2 3"/>
    <text x="${left + 4}" y="${y(2.1) - 7}">2.1</text>
    <circle cx="${right}" cy="${y(last.y!)}" r="3.5"/>
    <text x="${right}" y="${y(last.y!) + 22}" text-anchor="end" font-weight="600">${last.raw} in ${last.x}</text>
    <text y="${detailTop}" font-weight="600">Last six SRS estimates</text>
    ${survey[0]!.points.slice(-6).map((p, i) => svg`<g transform="translate(${w * (i + 0.5) / 6} ${detailTop + 25})" text-anchor="middle">
      ${p.y! < 2.1 && svg`<rect x="${-w / 12}" y="-14" width="${w / 6}" height="43" fill="var(--band)"/>`}
      <text fill="var(--slate)">${p.x}</text>
      <text y="22" font-weight="600" fill="${p.y! < 2.1 ? 'var(--year3)' : 'var(--ink)'}">${p.raw}</text>
    </g>`)}` : svg`
    ${survey.map(s => svg`<text x="${right + 8}" y="${y(s.points.at(-1)!.y!) + 5}" font-weight="600">${s.label.split(' ')[0]}</text>`)}
    ${[1971, 2024].map(year => {
      const [birth, death] = rates(year) as [number, number]
      const start = year === 1971
      return svg`<g transform="translate(${x(year)} 0)">
        <path d="M0 ${y(birth)}V${y(death)}" stroke="var(--ink)" stroke-width="1.5"/>
        ${[birth, death].map((v, i) => svg`<circle cy="${y(v)}" r="4" fill="${colorVar(survey[i]!.color)}"/>`)}
        <text x="${start ? 7 : -7}" y="${y((birth + death) / 2) + 4}" text-anchor="${start ? 'start' : 'end'}" font-weight="600">Gap ${fmt(birth - death)}</text>
      </g>`
    })}
    <circle cx="${x(2021)}" cy="${y(spike!)}" r="3.5" fill="var(--s8)"/>
    <path d="M${x(2021)} ${y(spike!) + 4}l-15 ${bottom - y(spike!) - 15}" stroke="var(--slate)"/>
    <text x="${x(2021) - 20}" y="${bottom - 7}" text-anchor="end">${spike} deaths in 2021</text>
    ${['SRS', 'Births', 'Deaths', 'Gap'].map((name, i) => svg`<text y="${detailTop + i * 21}" font-weight="600">${name}</text>`)}
    ${[1971, 2020, 2021, 2024].map((year, j) => {
      const [birth, death] = rates(year) as [number, number]
      return svg`<g transform="translate(${w - 2 - (3 - j) * (w - 68) / 4} ${detailTop})" text-anchor="end" font-weight="${year === 2021 ? 600 : 400}">
        <text>${year}</text>${[birth, death, birth - death].map((v, i) => svg`<text y="${21 * (i + 1)}">${v.toFixed(1)}</text>`)}
      </g>`
    })}`
  const py = detailTop + (fertility ? 84 : 100)
  const projections = all.filter(s => s.key.endsWith('-wpp_projection'))
  const positions = [w * .62, w * .93]
  const future = svg`<g transform="translate(0 ${py})">
    <text font-weight="600">UN projections</text>
    ${positions.map((at, i) => svg`<text x="${at}" text-anchor="middle">${projections[0]!.points[i]!.x}</text>`)}
    ${projections.map((s, i) => svg`<g transform="translate(0 ${23 * (i + 1)})">
      <text>${s.label.split(' ')[0]}</text>
      <path d="M${positions[0]! + 24} -5H${positions[1]! - 24}" stroke="${colorVar(s.color)}" stroke-dasharray="5 4" stroke-width="2"/>
      ${s.points.map((p, j) => svg`<text x="${positions[j]}" text-anchor="middle"${tipAttr(() => `${s.label}, ${p.x}: ${p.raw}`)}>${fmt(p.y!, chart.format)}</text>`)}
    </g>`)}
  </g>`
  return frame(width, py + projections.length * 23 + 8, chart.title, svg`<g font-size="${narrow ? 14 : 16}" fill="var(--ink)">
    ${history}${detail}${future}</g><g class="hits">${hits}</g>`)
}

export const birthRatio: Plot = (chart, width) => {
  const w = WIDTH[width], narrow = width === 'narrow'
  const [un, srs] = seriesOf(chart)
  const left = 38, right = w - 21, bottom = narrow ? 260 : 314
  const x = scaleLinear([1950, 2023], [left, right]), y = scaleLinear([870, 960], [bottom, 68])
  const ticks = (narrow ? [1950, 1965, 1980, 1999, 2011, 2023] : [1950, 1960, 1970, 1980, 1990, 1999, 2004, 2014, 2023])
    .map(t => ({ x: x(t), label: String(t) }))
  const path = (ps: Point[], stroke: string) => svg`<polyline points="${ps.map(p => svg`${x(p.t)},${y(p.y!)} `)}" fill="none" stroke="${stroke}" stroke-width="2.5"/>`
  const periods = Map.groupBy(srs!.points, p => p.t < 2004 ? 0 : p.t < 2014 ? 1 : 2)
  const marks = [2004, 2016, 2019, 2023].map((year, i) => {
    const p = srs!.points.find(p => p.t === year)!
    return svg`<circle cx="${x(year)}" cy="${y(p.y!)}" r="3.7" stroke="var(--paper)" stroke-width="1"/>
      <g transform="translate(${w * (i + .5) / 4} ${bottom + 73})" text-anchor="middle">
        <text>${p.label.replace('-', '–')}</text><text y="21" font-weight="600">${p.raw}</text></g>`
  })
  const hits = [...un!.points, ...srs!.points].map(p => hit(x(p.t - .5), 54, x(1951) - left, bottom - 54,
    () => `${p.t < 1999 ? 'UN' : 'SRS'} ${p.label}: ${p.raw}`, p.x))
  return frame(width, bottom + 103, chart.title, svg`${yGrid(y, y.ticks(5), left, right)}${xLabels(ticks, bottom + 5)}
    <g font-size="${narrow ? 14 : 16}" fill="var(--ink)">
      <text x="${left}" y="16" fill="var(--slate)">Annual UN estimates</text>
      <text x="${x(1999)}" y="16" text-anchor="middle" font-weight="600">SRS from 1998–00</text>
      <text x="${x(2004) - 6}" y="45" text-anchor="end">New sample: 2004</text>
      <text x="${x(2014) + 2}" y="45" text-anchor="middle">2014</text>
      ${[1999, 2004, 2014].map(year => svg`<path d="M${x(year - .5)} ${year === 1999 ? 53 : 49}V${bottom}" stroke="var(--slate)" stroke-dasharray="2 3"/>`)}
      ${path(un!.points, 'var(--slate)')}${[...periods.values()].map(ps => path(ps, 'var(--ink)'))}
      <text y="${bottom + 50}" font-weight="600">SRS three-year estimates</text>${marks}
    </g><g class="hits">${hits}</g>`)
}

export const projection: Plot = (chart, width) => {
  const w = WIDTH[width], narrow = width === 'narrow'
  const ps = seriesOf(chart).find(s => s.key === 'projection')!.points
  const left = 112, right = w - 22, bottom = narrow ? 213 : 260
  const x = scaleLinear([2011, 2036], [left, right]), y = scaleLinear([1.2e9, 1.6e9], [bottom, 20])
  const ticks = [2011, 2016, 2021, 2026, 2031, 2036].map(t => ({ x: x(t), label: String(t) }))
  const milestones = [2011, 2016, 2026, 2036].map(t => ps.find(p => p.t === t)!)
  const details = milestones.map((p, i) => {
    const count = formatNumber(p.y!, { scale: 'none' })
    const gain = i >= 2 && formatNumber(p.y! - milestones[i - 1]!.y!, { scale: 'none', signed: true })
    return svg`<circle cx="${x(p.t)}" cy="${y(p.y!)}" r="3.5"/>
      <g transform="translate(0 ${bottom + 78 + i * 25})">
        <text>${p.t}${i === 0 ? ' base' : ''}</text><text x="${w * .53}" text-anchor="end"${attr('data-alt', count.alt)}>${count.text}</text>
        ${gain && svg`<text x="${w - 2}" text-anchor="end" font-weight="600"${attr('data-alt', gain.alt)}>${gain.text}</text>`}
      </g>`
  })
  const hits = ps.map(p => hit(x(p.t - .5), 12, x(2012) - left, bottom - 12,
    () => `${p.t} ${p.t === 2011 ? 'base' : 'projection'}: ${fmt(p.y!, { scale: 'none' })}`, p.x))
  return frame(width, bottom + 162, chart.title, svg`${yGrid(y, y.ticks(4), left, right, chart.format)}${xLabels(ticks, bottom + 5)}
    <g font-size="${narrow ? 14 : 16}" fill="var(--ink)">
      <text x="${x(2027)}" y="14" text-anchor="middle">Census 2027</text>
      <path d="M${x(2027)} 20V${bottom}" stroke="var(--slate)" stroke-dasharray="2 3"/>
      <polyline points="${ps.map(p => svg`${x(p.t)},${y(p.y!)} `)}" stroke="var(--ink)" stroke-width="2.5" fill="none" stroke-dasharray="5 4"/>
      <g transform="translate(0 ${bottom + 52})" font-weight="600"><text>March</text>
        <text x="${w * .53}" text-anchor="end">Population</text><text x="${w - 2}" text-anchor="end">Ten-year gain</text></g>
      ${details}
    </g><g class="hits">${hits}</g>`)
}

// Keep one scale across all ten destinations, including the six interior dates.
export const destinations: Plot = (chart, width) => {
  if (chart.kind !== 'dots') throw new Error(chart.slug)
  const w = WIDTH[width], narrow = width === 'narrow'
  const history = seriesOf(chart).reverse()
  const latest = history.at(-1)!
  const x = scaleLinear([1990, 2024], narrow ? [104, 193] : [205, 587])
  const y = scaleLinear([0, 3500000], [42, 4])
  const start = w - (narrow ? 84 : 148)
  const groups = Map.groupBy(latest!.points.toSorted((a, b) => b.y! - a.y!), p => p.row.data_type!.startsWith('C') ? 'Citizenship' : 'Birthplace')
  let top = 0
  const body = [...groups].map(([basis, rows]) => {
    const heading = svg`<g transform="translate(0 ${top + 16})" font-weight="600">
      <text>${basis}</text><text x="${x(2007)}" text-anchor="middle">1990–2024</text>
      <text x="${start}" text-anchor="end">1990</text><text x="${w - 2}" text-anchor="end">2024</text></g>`
    top += 24
    const lines = rows.map(p => {
      const ps = history.map(s => ({ ...s.points.find(q => q.x === p.x)!, t: Number(s.key) }))
      if (ps.length !== 8 || ps.some(q => q.y == null || q.row.data_type !== p.row.data_type)) {
        throw new Error(`${chart.slug}: review history and definition for ${p.x}`)
      }
      const name = narrow && p.x === 'United Arab Emirates' ? 'UAE' : narrow && p.x === 'United Kingdom' ? 'UK' : chart.labels?.[p.x] ?? p.x
      const emphasis = name === 'United States' || name === 'Pakistan'
      const stroke = emphasis ? 'var(--year3)' : 'var(--slate)'
      const pos = top
      top += 54
      return svg`<g transform="translate(0 ${pos})" font-weight="${emphasis ? 600 : 400}"${tipAttr(() =>
        [p.x, ...ps.map(q => `${q.t}: ${fmt(q.y!, { scale: 'none' })}`)].join('\n'))}>
        <text y="28">${name}${p.row.data_type!.includes('R') ? '*' : ''}</text>
        ${name === 'Pakistan' && svg`<text y="45">${fmt(100 * (p.y! / ps[0]!.y! - 1), { decimals: 1, unit: '%' }).replace('-', '−')}</text>`}
        <path d="M${x(1990)} 42H${x(2024)}" stroke="var(--rule)"/>
        <polyline points="${ps.map(q => svg`${x(q.t)},${y(q.y!)} `)}" fill="none" stroke="${stroke}" stroke-width="2"/>
        ${ps.map(q => svg`<circle cx="${x(q.t)}" cy="${y(q.y!)}" r="2.6" fill="${stroke}"/>`)}
        ${[ps[0]!, p].map((q, i) => {
          const count = formatNumber(q.y!, { scale: 'none' })
          return svg`<text x="${i ? w - 2 : start}" y="28" text-anchor="end"${attr('data-alt', count.alt)}>${count.text}</text>`
        })}</g>`
    })
    return svg`${heading}${lines}`
  })
  return frame(width, top, chart.title, svg`<g font-size="${narrow ? 14 : 16}" fill="var(--ink)">${body}</g>`)
}
