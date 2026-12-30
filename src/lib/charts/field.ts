/** Two comparisons whose labels and layout are tied to a particular survey or season. */
import { scaleLinear } from 'd3-scale'
import type { Chart, Series } from '~/content/types'
import { fmt } from '~/lib/format'
import { svg, type Markup } from '~/lib/markup'
import { colorVar, div, textOn } from '~/lib/tokens'
import { WIDTH, frame, hit, xLabels, yGrid } from './axes'
import { seriesOf, tipLine } from './model'
import { overlaps, scatterData, scatterMarks, wrapList } from './scatter'

type Width = 'wide' | 'narrow'

function checkUnits(chart: Chart, s: Series, unit: '₹' | '%', decimals: number) {
  const f = s.format ?? chart.format
  if (f?.unit !== unit || f.decimals !== decimals || f.suffix || (f.scale ?? 'none') !== 'none' ||
      (f.multiply ?? 1) !== 1 || (s.multiply ?? 1) !== 1) {
    throw new Error(`${chart.slug}: ${s.label} needs unscaled ${unit} with ${decimals} decimal places`)
  }
}

export function farmDebt(chart: Chart) {
  if (chart.kind !== 'scatter') throw new Error(`${chart.slug}: expected a farm income and debt scatter`)
  checkUnits(chart, chart.x, '₹', 0)
  checkUnits(chart, chart.y, '%', 1)
  const { sx, sy, pts, india, none } = scatterData(chart)
  const income = india?.x?.y
  const debt = india?.y?.y
  if (income == null || debt == null) throw new Error(`${chart.slug}: need both India benchmarks`)
  if (pts.length !== 28 || sx.points.length !== 29 || sy.points.length !== 29) {
    throw new Error(`${chart.slug}: review the fixed labels; expected 28 complete pairs and India`)
  }
  for (const { x, y, row } of sx.points) {
    if (row.geography !== x || row.period !== '2018-19' || row.unit !== 'rupees per household per month' ||
        row.land_possessed !== 'all sizes' || row.source !== 'total' || row.expenses !== 'paid out expenses' ||
        y == null || !Number.isInteger(y) || y <= 0 || y > 30000 || y !== Number(row.value)) {
      throw new Error(`${chart.slug}: ${x} needs 2018-19 monthly total income net of paid out expenses, ₹1–30,000`)
    }
  }
  for (const { x, y, row } of sy.points) {
    if (row.geography !== x || row.period !== '2019' || row.unit !== '% of agricultural households' ||
        row.land_possessed !== 'all sizes' || row.measure !== 'indebted agricultural households' ||
        y == null || !Number.isInteger(y * 10) || y < 0 || y > 100 || y !== Number(row.value)) {
      throw new Error(`${chart.slug}: ${x} needs the 2019 share of agricultural households in debt, 0–100%`)
    }
  }
  const kerala = pts.find(p => p.place.slug === 'kerala')
  const mizoram = pts.find(p => p.place.slug === 'mizoram')
  // Keep “similar” within 1% and the contrast at least 50 percentage points.
  if (!kerala || !mizoram || Math.abs(kerala.x.y! - mizoram.x.y!) > Math.min(kerala.x.y!, mizoram.x.y!) / 100 ||
      kerala.y.y! - mizoram.y.y! < 50) {
    throw new Error(`${chart.slug}: review the Kerala–Mizoram income and debt comparison`)
  }
  const title = `Similar incomes, but ${Math.round(kerala.y.y!)}% of farm households owed money in Kerala and ${Math.round(mizoram.y.y!)}% in Mizoram`
  const plot = (width: Width): Markup => {
    const compact = width === 'narrow'
    const left = compact ? 43 : 48
    const right = WIDTH[width] - (compact ? 10 : 20)
    const top = 38
    const bottom = top + (compact ? 660 : 580)
    const x = scaleLinear([0, 30000], [left, right])
    const y = scaleLinear([0, 100], [bottom, top])
    const ticks = x.ticks(compact ? 3 : 6).map(n => ({ x: x(n), label: fmt(n, sx.format ?? chart.format) }))
    const indiaX = `India ${fmt(income, sx.format ?? chart.format)}`
    const indiaY = `India ${fmt(debt, sy.format ?? chart.format)}`
    const missing = wrapList('No data:', none.map(p => p.name), Math.floor(WIDTH[width] / 7.5))

    // Displace names, never observations. Point away from the national income line by default.
    const offsets: Record<string, [number, number]> = {
      WB: [-8, -9], TR: [14, 3], MP: [-8, 3], PB: [-8, -4], ML: [-8, 0],
      UP: [-8, -4], BR: [-8, 3], AS: [9, -8], TN: [8, 4],
      ...(compact && {
        KA: [12, -36], TR: [11, 21], UK: [8, -6], AS: [9, -14], JK: [0, -28],
        AR: [0, -26], ML: [-7, -17], UP: [-8, -10], GJ: [9, 6],
      }),
    }
    const marks = pts.map(p => {
      const cx = x(p.x.y!)
      const cy = y(p.y.y!)
      const [dx, dy] = offsets[p.place.code] ?? [p.x.y! < income ? -8 : 8, 0]
      const focus = p === kerala || p === mizoram
      const r = focus ? 5 : 3.7
      const size = focus ? 16 : 14
      const anchor = dx < 0 ? 'end' : dx > 0 ? 'start' : 'middle'
      const values = focus ? `${fmt(p.x.y!, sx.format)} · ${fmt(p.y.y!, sy.format)}` : ''
      const w = Math.max(p.place.name.length * size / 2, values.length * 7)
      const l = cx + dx - (dx < 0 ? w : dx > 0 ? 0 : w / 2)
      return {
        ...p, cx, cy, r, fill: focus ? 'var(--year3)' : 'var(--other-line)',
        box: { l, r: l + w, t: cy + dy - size / 2, b: cy + dy + size / 2 + (focus ? 17 : 0) },
        dot: { l: cx - r, r: cx + r, t: cy - r, b: cy + r },
        leader: Math.abs(dy) > 7 ? svg`<path d="M${cx} ${cy}l${dx} ${dy - Math.sign(dy) * 7}" stroke="var(--other-line)" pointer-events="none"/>` : undefined,
        label: svg`<text class="pt-label" x="${cx + dx}" y="${cy + dy + 4}" text-anchor="${anchor}" fill="var(--${focus ? 'year3' : 'slate'})" font-size="${size}" font-weight="${focus ? 600 : 400}">${p.place.name}</text>
          ${focus && svg`<text x="${cx + dx}" y="${cy + dy + 21}" text-anchor="${anchor}" fill="var(--year3)">${values}</text>`}`,
      }
    })
    // Refuse a refresh that crowds the hand-placed names, rather than silently dropping one.
    const debtLabel = { l: right - indiaY.length * 7, r: right, t: y(debt) - 17, b: y(debt) - 3 }
    if (x(income) - indiaX.length * 3.5 < 0 || x(income) + indiaX.length * 3.5 > WIDTH[width] || debtLabel.t < top) {
      throw new Error(`${chart.slug}: review the ${width} India labels`)
    }
    for (const m of marks) {
      const { box, dot } = m
      if (box.l < 0 || box.r > WIDTH[width] || box.t < top || box.b > bottom ||
          dot.l < left || dot.r > right || dot.t < top || dot.b > bottom ||
          overlaps(box, debtLabel) || overlaps(dot, debtLabel) ||
          (box.l < x(income) && x(income) < box.r) || (box.t < y(debt) && y(debt) < box.b) ||
          marks.some(n => n !== m && (overlaps(box, n.box) || overlaps(box, n.dot) || overlaps(dot, n.dot)))) {
        throw new Error(`${chart.slug}: review the ${width} label layout around ${m.place.name}`)
      }
    }
    return frame(width, bottom + 56 + missing.length * 17, title, svg`<g fill="var(--ink)" font-size="14">
      ${yGrid(y, y.ticks(5), left, right, sy.format ?? chart.format)}
      ${ticks.map(t => svg`<path d="M${t.x} ${top}V${bottom}" stroke="var(--grid)"/>`)}
      ${xLabels(ticks, bottom + 5, { left: 0, right })}
      <g font-weight="600"><text y="14">Households in debt, %</text>
      <text x="${right}" y="${bottom + 40}" text-anchor="end">Average monthly income, ₹</text>
      <g class="india"><path d="M${x(income)} ${top}V${bottom}M${left} ${y(debt)}H${right}" stroke="var(--ink)"/>
      <text x="${x(income)}" y="${top - 6}" text-anchor="middle">${indiaX}</text>
      <text x="${right}" y="${y(debt) - 6}" text-anchor="end">${indiaY}</text></g></g>
      ${scatterMarks(chart, sx, sy, marks)}
      ${missing.map((s, i) => svg`<text y="${bottom + 64 + i * 17}" fill="var(--slate)">${s}</text>`)}
    </g>`)
  }
  const tableCopy = {
    subtitle: 'Average monthly income per rural farm household in 2018–19 and the share in debt at the first interview, January–August 2019.',
    note: 'Income deducts only expenses households paid. State averages cannot tell us why a household borrowed.',
  }
  return {
    title, plot, tableCopy,
    subtitle: 'Each dot shows rural farm households in one state or territory. Income in 2018–19 deducts only paid expenses. Debt is from the first interview, January–August 2019.',
    note: 'Deducting the estimated cost of unpaid family labour and other inputs such as home-grown seed widens the income gap between Kerala and Mizoram. State averages cannot tell us why a household borrowed.',
  }
}

const periods = [
  ['Jun', '2026-06'], ['Jul', '2026-07'], ['Aug', '2026-08'], ['Sep', '2026-09'], ['Season', '2026-06/2026-09'],
] as const
const regions = new Map([
  ['india', 'All India'], ['northwest-india', 'Northwest'], ['east-northeast-india', 'East and Northeast'],
  ['central-india', 'Central'], ['south-peninsula', 'South Peninsula'],
])

export function monsoon(chart: Chart) {
  if (chart.kind !== 'columns') throw new Error(`${chart.slug}: expected monthly monsoon columns`)
  const rows = seriesOf(chart).map((s, i) => {
    const spec = chart.series[i]!
    checkUnits(chart, spec, '%', 1)
    const geo = s.points[0]?.row.geography
    if (!geo || regions.get(geo) !== s.label || spec.y !== 'departure_pct' || s.points.length !== periods.length) {
      throw new Error(`${chart.slug}: ${s.label} needs four monthly rainfall departures and the published Season`)
    }
    // Each departure is a percentage, even though the rainfall and its normal are in mm.
    const values = periods.map(([month, period]) => {
      const p = s.points.find(p => p.x === month)
      if (!p || p.row.geography !== geo || p.row.period !== period || p.row.unit !== 'mm' ||
          p.y == null || !Number.isInteger(p.y * 10) || p.y < -100 || p.y >= 1000) {
        throw new Error(`${chart.slug}: ${s.label}, ${month} needs the ${period} departure (%) for rainfall in mm`)
      }
      return { ...p, y: p.y }
    })
    return { s, geo, values, season: values.at(-1)!.y }
  }).sort((a, b) => b.season - a.season)
  if (rows.length !== regions.size || new Set(rows.map(r => r.geo)).size !== regions.size) {
    throw new Error(`${chart.slug}: expected All India and four distinct regions`)
  }
  const central = rows.find(r => r.geo === 'central-india')!
  const below = Math.round(-central.values[0]!.y)
  const above = Math.round(central.values[1]!.y)
  if (below <= 0 || above <= 0) throw new Error(`${chart.slug}: review Central India’s dry June to wet July comparison`)
  const [june, july] = central.values.map(({ row }) => Number(row.rainfall_mm) - Number(row.normal_mm))
  if (!(june! < 0 && july! > 0)) throw new Error(`${chart.slug}: check Central India’s rainfall and normal in mm`)
  const title = `Central India went from ${below}% below normal in June to ${above}% above in July`
  const plot = (width: Width): Markup => {
    const compact = width === 'narrow'
    const left = compact ? 80 : 200
    const gap = 7
    const cell = (WIDTH[width] - left - gap) / periods.length
    const x = (i: number) => left + i * cell + (i === periods.length - 1 ? gap : 0)
    const row = 50
    const top = 40
    return frame(width, top + row * rows.length, title, svg`<g font-size="${compact ? 14 : 16}" fill="var(--ink)">
      <g font-weight="600"><text y="24">Region</text>
      ${periods.map(([month], i) => svg`<text x="${x(i) + cell / 2}" y="24" text-anchor="middle">${month}</text>`)}</g>
      <path d="M0 ${top - 2}H${WIDTH[width]}" stroke="var(--rule)"/>
      ${rows.map(({ s, values }, i) => {
        const y = top + i * row
        const lines = compact && s.label.length > 10 ? s.label.split(/ (?=\S+$)/) : [s.label]
        return svg`<g>${lines.map((line, j) => svg`<text y="${y + 30 + 16 * j - 8 * (lines.length - 1)}">${line}</text>`)}
          ${values.map((p, j) => {
            const band = div[3 - Math.sign(p.y) * [5, 20, 40].filter(t => Math.abs(p.y) >= t).length]!
            const signed = fmt(p.y, { signed: true, decimals: 1 }).replace('-', '−')
            return svg`<rect x="${x(j) + 1}" y="${y + 1}" width="${cell - 2}" height="${row - 2}" fill="${colorVar(band)}"/>
              <text x="${x(j) + cell / 2}" y="${y + 30}" text-anchor="middle" fill="${textOn(band)}">${signed}</text>
              ${hit(x(j), y, cell, row, () => `${p.x}\n${tipLine(chart, s, p)}`, p.x)}`
          })}</g>`
      })}</g>`)
  }
  return {
    title, plot,
    subtitle: 'Rainfall in 2026 as a percentage above or below IMD’s 1971–2020 normal for each month or the full season.',
    note: `In Central India, June fell ${(-june!).toFixed(1)} mm short and July exceeded normal by ${july!.toFixed(1)} mm. The season compares June–September totals, not the average of the monthly percentages.`,
  }
}
