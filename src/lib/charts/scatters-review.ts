import { scaleLinear, scaleLog } from 'd3-scale'
import type { Chart } from '~/content/types'
import { formatNumber } from '~/lib/format'
import { attr, svg, type Markup } from '~/lib/markup'
import { FONT, WIDTH, frame, yGrid } from './axes'
import type { Decision } from './decision'
import { rowName } from './dots'
import { show } from './model'
import { scatterData, scatterMarks, wrapList } from './scatter'

// Offsets from each observation to its name. Positive x starts the name to the right,
// negative x ends it to the left and zero centres it above or below the dot.
type Offsets = Record<string, [number, number]>

function education(narrow: boolean): Offsets {
  return {
    PY: [-10, 0], LD: [-10, 0], TN: [-8, 0], TG: [-8, 0], KA: [-8, 0], HR: [-8, 0],
    MZ: [-8, 0], PB: [8, -6], MN: [-8, -5], RJ: [-9, 10], UP: [-8, 6], ML: [8, 5],
    OD: [-9, 9], JK: [-8, 0], JH: [-8, 0], LA: [-8, 0], MP: [0, 16], GJ: [-9, -5],
    ...(narrow && {
      TN: [0, 22], TG: [0, 22], KA: [8, 21], HR: [0, -21], AR: [0, 22],
      UK: [8, -4], AP: [8, -5], KL: [0, 22], MZ: [-8, -14], GA: [8, -5], UP: [-8, 0],
      PB: [8, 0], MN: [8, -2], RJ: [-8, 16], MP: [0, -55], ML: [-8, 2],
      GJ: [8, -3], OD: [-12, 12], CG: [12, 40], JK: [-9, 0], NL: [-8, 2],
      AN: [9, 0], DD: [8, -6], LD: [-8, 0],
    }),
  }
}

function patents(narrow: boolean): Offsets {
  return {
    CH: [10, 0], DL: [10, 0], KA: [8, -4], TG: [8, 5], GA: [-8, 0], AP: [8, -10],
    OD: [-8, 0], HR: [8, -19], MH: [-8, 0], HP: [8, 3], SK: [-8, 0], CG: [-8, -9], RJ: [-9, 15],
    UP: [-8, 0], JH: [-8, 0], JK: [-8, -2], WB: [-8, 2], MP: [-8, 0], ML: [-10, -17],
    AS: [-10, -3], MN: [-9, 11], AR: [8, -8], MZ: [8, 6], TR: [-8, 0],
    ...(narrow && {
      CH: [-9, -4], TN: [8, 7], DL: [0, -45], UK: [-30, 0], KA: [-8, -5], TG: [8, 18], PY: [8, 11],
      AP: [8, -6], MH: [8, -6], HR: [8, -16], HP: [8, 5],
      CG: [-4, -24], UP: [-8, -5], RJ: [-9, 26], JH: [-8, 5], JK: [-6, 6], WB: [-8, 16],
      MP: [-8, 3], ML: [-10, -13], AS: [-9, -1], MN: [-9, 9], AN: [9, 0], TR: [-8, 5],
    }),
  }
}

function scatter(chart: Chart, width: 'wide' | 'narrow', social = false): Markup {
  if (chart.kind !== 'scatter') throw new Error(`${chart.slug}: expected a scatter`)
  const { sx, sy, pts, india, none } = scatterData(chart)
  if (!india?.x || !india.y) throw new Error(`${chart.slug}: need both India benchmarks`)
  const literacy = sx.key === 'literacy'
  const narrow = width === 'narrow'
  const left = narrow ? 36 : 40
  const right = WIDTH[width] - (narrow ? 10 : 20)
  const top = 40
  const bottom = top + (literacy ? (narrow ? 960 : 770) : (narrow ? 784 : 700))
  const x = scaleLinear(literacy ? [70, 100] : [0, 650000], [left, right])
  // On a linear scale Assam and Meghalaya would be less than two pixels apart on a phone.
  const y = literacy ? scaleLinear([5, 75], [bottom, top]) : scaleLog([2, 280], [bottom, top]).base(2)
  const offsets = literacy ? education(narrow) : patents(narrow)
  const pair = literacy ? ['UK', 'WB'] : ['TN', 'HR']
  if (social && !literacy) {
    const rows = pair.map(code => pts.find(p => p.place.code === code)!)
    const rate = scaleLinear([0, Math.max(...rows.map(p => p.y.y!))], [0, 438])
    return frame(width, 188, chart.title, svg`<g font-size="20" fill="var(--ink)">
      <text y="28">State</text><text x="338" y="28" text-anchor="end">Annual income per person</text>
      <text x="382" y="28">Applications per million people</text>
      ${rows.map((p, i) => svg`<g transform="translate(0 ${80 + i * 68})">
        <text font-weight="600">${p.place.name}</text><text x="338" text-anchor="end">${show(chart, p.x, sx).text}</text>
        <rect x="382" y="-18" width="${rate(p.y.y!)}" height="22" fill="var(--year3)"/>
        <text x="${394 + rate(p.y.y!)}" font-weight="600">${show(chart, p.y, sy).text}</text></g>`)}
    </g>`)
  }
  const wrap = literacy ? ['JK', 'MP', 'UP', 'AP', 'HP', 'AR'] : ['JK', 'MP', 'UP']
  const metric = literacy ? 'Literacy' : 'Income'
  const marks = pts.map(p => {
    const cx = x(p.x.y!)
    const cy = y(p.y.y!)
    const focus = pair.includes(p.place.code)
    const [dx, dy] = offsets[p.place.code] ?? [8, 0]
    const anchor = dx < 0 ? 'end' : dx > 0 ? 'start' : 'middle'
    const name = narrow && p.place.code === 'JK' ? 'Jammu & Kashmir' : rowName(p.place.slug)
    const lines = !narrow ? [name] : p.place.code === 'AN' ? name.split(/ (?=Nicobar)/)
      : wrap.includes(p.place.code) ? name.split(/ (?=\S+$)/) : [name]
    const xx = cx + dx
    const yy = cy + dy + 4
    const value = show(chart, p.x, sx)
    const label = focus
      ? svg`<text class="pt-label" x="${xx}" y="${yy - 9}" text-anchor="${anchor}" font-size="${narrow ? 14 : 16}" font-weight="600" fill="var(--year3)">${name} ${show(chart, p.y, sy).text}${literacy ? '%' : ''}</text>
          <text x="${xx}" y="${yy + 10}" text-anchor="${anchor}" fill="var(--year3)"${attr('data-alt', value.alt && `${metric} ${value.alt}`)}>${metric} ${value.text}</text>`
      : svg`${lines.map((line, i) => svg`<text class="pt-label" x="${xx}" y="${yy + 15 * i - 7.5 * (lines.length - 1)}" text-anchor="${anchor}" fill="var(--slate)">${line}</text>`)}`
    const gap = focus ? 20 : lines.length * 8
    const leader = Math.abs(dy) > gap || Math.abs(dx) > 10
      ? svg`<path d="M${cx} ${cy}l${dx - Math.sign(dx) * 3} ${Math.sign(dy) * Math.max(0, Math.abs(dy) - gap)}" stroke="var(--other-line)" pointer-events="none"/>`
      : undefined
    return { ...p, cx, cy, label, leader, r: focus ? 5 : narrow ? 2.9 : 3.8, fill: focus ? 'var(--year3)' : 'var(--other-line)' }
  })

  const ticks = x.ticks(narrow ? 3 : 6).map(n => ({ x: x(n), label: formatNumber(n, n ? { unit: sx.format?.unit } : {}) }))
  const ix = x(india.x.y!)
  const iy = y(india.y.y!)
  const indiaX = show(chart, india.x, sx)
  const missing = wrapList('Missing income or filings:', none.map(p => rowName(p.slug)), Math.floor(WIDTH[width] / 7.5))
  return frame(width, bottom + 56 + missing.length * 20, chart.title, svg`<g fill="var(--ink)" font-size="14">
    ${yGrid(y, literacy ? y.ticks(7) : y.ticks(), left, right, literacy ? { unit: '%' } : undefined)}
    ${ticks.map(t => svg`<path d="M${t.x} ${top}V${bottom}" stroke="var(--grid)"/>
      <text x="${t.x}" y="${bottom + 22}" text-anchor="${t.x === right ? 'end' : 'middle'}" font-family="${FONT.mono}" fill="var(--slate)"${attr('data-alt', t.label.alt)}>${t.label.text}</text>`)}
    <g font-weight="600">
      <text y="14">${literacy ? 'Gross college enrolment ratio, %' : 'Patent applications per million people'}</text>
      <text x="${right}" y="${bottom + 43}" text-anchor="end">${sx.label}</text>
      <g class="india"><path d="M${ix} ${top}V${bottom} M${left} ${iy}H${right}" stroke="var(--ink)"/>
        <text x="${ix}" y="${top - 6}" text-anchor="middle"${attr('data-alt', indiaX.alt && `India ${indiaX.alt}`)}>India ${indiaX.text}</text>
        <text x="${left}" y="${iy - 6}">India ${show(chart, india.y, sy).text}${literacy ? '%' : ''}</text>
      </g>
    </g>
    ${scatterMarks(chart, sx, sy, marks)}
    ${missing.map((s, i) => svg`<text y="${bottom + 64 + i * 20}" fill="var(--slate)">${s}</text>`)}
  </g>`)
}

export const scatters: Record<string, Decision> = {
  '143': {
    question: 'How far apart were college enrolment ratios in places with similar literacy rates?',
    decision: 'Both 2025 literacy estimates are 84.6%, while the 2023–24 enrolment ratios are 48.5% and 24.6%. Keep both dates explicit until the full 2023–24 PLFS series and national guide can be replaced together.',
    lookup: 'Telangana had lower literacy than India but a higher college enrolment ratio.',
    title: 'Same literacy estimate, but Uttarakhand’s college enrolment ratio was nearly twice West Bengal’s',
    subtitle: 'Each dot pairs a state or UT’s 2025 literacy estimate (ages 7 and over) with its 2023–24 college enrolment per 100 residents aged 18–23.',
    note: 'Students of any age count where they study. The two measures cover different years and populations and cannot establish cause.',
    plot: scatter,
  },
  '147': {
    question: 'How did patent filing rates compare in places with similar incomes per person?',
    decision: 'Compare two large states with similar incomes rather than a small UT with a volatile filing count. A doubling scale separates the lowest filing rates.',
    lookup: 'Sikkim had higher income per person than India but fewer patent applications per million people.',
    title: 'Tamil Nadu had about four times Haryana’s patent filing rate at a similar income per person',
    subtitle: 'One dot per state or UT in FY 2024–25. Each step up doubles the filing rate.',
    note: 'Rates use Indian applicants’ addresses and projected populations. Income uses net state domestic product (net national income for India) at current prices. The comparison cannot establish cause.',
    plot: scatter,
  },
}
