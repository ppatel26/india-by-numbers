import { scaleLinear } from 'd3-scale'
import type { Chart } from '~/content/types'
import { select, type Point } from '~/lib/data'
import { formatNumber } from '~/lib/format'
import { INDIA, geoName, places } from '~/lib/geography'
import { attr, svg } from '~/lib/markup'
import { fillVar } from '~/lib/tokens'
import { FONT, WIDTH, frame, tipAttr } from './axes'
import { wrapLines } from './line'
import { seriesOf, statesOf } from './model'
import { stateTip } from './states'

type Width = 'wide' | 'narrow'

function review(chart: Chart, ok: unknown, reason: string): asserts ok {
  if (!ok) throw new Error(`${chart.slug}: review comparison. ${reason}`)
}

function value(chart: Chart, point: Point | undefined, label: string, period = chart.punches.period) {
  review(chart, point?.y != null && Number.isFinite(point.y) && point.y >= 0 && point.row.period === period,
    `Expected a non-negative value for ${label} in ${period}.`)
  return point.y
}

function lookup(chart: Chart) {
  const series = seriesOf(chart)
  return (key: string, x: string, period?: string) => {
    const point = series.find(s => s.key === key)?.points.find(p => p.x === x)
    return value(chart, point, `${key}, ${x}`, period)
  }
}

function label(lines: string[], x: number, baseline: number) {
  return svg`${lines.map((line, i) => svg`<text class="name" x="${x}" y="${baseline + i * 17}">${line}</text>`)}`
}

function rowLabel(lines: string[], y: number, geo?: string) {
  const text = label(lines, 0, y + 5 - (lines.length - 1) * 8.5)
  return geo && geo !== INDIA ? svg`<a aria-label="${geoName(geo)}" href="/states/${geo}/">${text}</a>` : text
}

type Pair = { name: string; geo?: string; a: number; b: number; focus: boolean }

/** One zero and maximum for both measures. On phones the numbers sit above their bars. */
function paired(chart: Extract<Chart, { kind: 'dots' | 'bars' }>, title: string, data: Pair[], width: Width) {
  const narrow = width === 'narrow'
  const left = narrow ? 138 : 290
  const step = (WIDTH[width] - left) / 2
  const span = step - (narrow ? 12 : 78)
  const rates = chart.kind === 'dots'
  const keys = rates ? ['chargesheeting', 'conviction'] : ['filed', 'granted']
  const colors = keys.map(key => chart.series.find(s => s.key === key)!.color)
  const max = rates ? 100 : Math.max(...data.flatMap(p => [p.a, p.b]))
  const full = rates
    ? ['State or territory', 'Charge-sheets per 100 cases closed', 'Convictions per 100 trials completed']
    : ['Field of invention', 'Applications filed', 'Patents granted']
  const heads = !narrow ? full : rates
    ? [full[0]!, 'Charge-sheets\nper 100\ncases closed', 'Convictions\nper 100\ntrials completed']
    : ['Field', 'Applications', 'Grants']
  const header = narrow && rates ? 60 : 26
  let top = header
  const rows = data.map(({ name, geo, a, b, focus }) => {
    const lines = wrapLines(name, narrow ? 18 : 34, Infinity)
    const height = Math.max(narrow ? 46 : 38, lines.length * 17 + 10)
    const y = top + height / 2
    top += height
    const tip = () => `${name}\n${full[1]}: ${formatNumber(a, chart.format).text}\n${full[2]}: ${formatNumber(b, chart.format).text}`
    return svg`<g class="row" font-weight="${focus || geo === INDIA ? 600 : 400}"${attr('data-geo', geo)}${tipAttr(tip)}>
      ${rowLabel(lines, y, geo)}
      ${[a, b].map((n, i) => {
        const x = left + i * step
        const w = span * n / max
        const shown = formatNumber(n, chart.format)
        return svg`<rect class="bar" x="${x}" y="${y + (narrow ? 4 : -7)}" width="${w}" height="${narrow ? 8 : 14}"
          fill="${fillVar(geo === INDIA ? 'ink' : colors[i]!)}" fill-opacity="${focus || geo === INDIA ? 1 : 0.88}"/>
          <text x="${narrow ? x : x + w + 7}" y="${y + (narrow ? -2 : 5)}" font-family="${FONT.mono}"${attr('data-alt', shown.alt)}>${shown.text}</text>`
      })}
    </g>`
  })
  return frame(width, top + 2, title, svg`<g fill="var(--ink)" font-size="${narrow ? 14 : 16}">
    <g font-weight="600">${heads.map((head, i) => label(head.split('\n'), i ? left + (i - 1) * step : 0, i ? 17 : header - 9))}</g>
    <path d="M0 ${header}H${WIDTH[width]}" stroke="var(--rule)"/>${rows}</g>`)
}

export function patents(chart: Chart) {
  review(chart, chart.kind === 'bars' && chart.order, 'Expected patent fields.')
  const get = lookup(chart)
  const rows = chart.order.map(key => ({
    key,
    name: chart.labels?.[key] ?? key,
    a: get('filed', key), b: get('granted', key), focus: key === 'communication' || key === 'bio-medical',
  })).sort((a, b) => b.a - a.a)
  const comm = rows.find(r => r.key === 'communication')
  const bio = rows.find(r => r.key === 'bio-medical')
  review(chart, comm && bio, 'Show both communication and biomedicine.')
  const rounded = (n: number) => Math.round(n / 1000) * 1000
  review(chart, rounded(bio.a) > 0 && rounded(comm.a) === rounded(bio.a) && Math.abs(comm.a - bio.a) <= 0.05 * bio.a,
    'Communication and biomedicine filings must be within 5% and round to the same thousand.')
  const ratio = comm.b / bio.b
  review(chart, Number.isFinite(ratio) && ratio >= 2, 'Expected at least twice as many communication grants as biomedicine grants.')
  const title = `India granted ${ratio.toFixed(1)} times as many patents in communication as in biomedicine`
  const grants = chart.series.find(s => s.key === 'granted')!
  const total = select({ ...grants, where: { ...grants.where, field: 'all fields' } })[0]?.value
  const discrepancy = rows.reduce((n, r) => n + r.b, 0) - Number(total)
  const caveat = discrepancy ? ` Field counts sum to ${Math.abs(discrepancy).toLocaleString('en-US')} ${discrepancy > 0 ? 'more' : 'fewer'} grants than the published total.` : ''
  return {
    title,
    subtitle: `About ${rounded(comm.a).toLocaleString('en-US')} applications in each of the two fields in ${chart.punches.period.replace('-', '–')}.`,
    note: `Grants include earlier filings, so these are not approval rates.${caveat}`,
    plot: (width: Width) => paired(chart, title, rows, width),
  }
}

export function justice(chart: Chart) {
  review(chart, chart.kind === 'dots', 'Expected police and court rates.')
  const get = lookup(chart)
  const rows = [INDIA, ...places.map(p => p.slug)].map(geo => {
    const a = get('chargesheeting', geo)
    const b = get('conviction', geo)
    review(chart, a <= 100 && b <= 100, `Rate above 100% for ${geo}.`)
    return { geo, name: geoName(geo), a, b, focus: geo === 'puducherry' || geo === 'west-bengal' }
  }).sort((a, b) => Number(b.focus) - Number(a.focus) || b.b - a.b)
  const py = rows.find(r => r.geo === 'puducherry')!
  const wb = rows.find(r => r.geo === 'west-bengal')!
  review(chart, Math.abs(py.a - wb.a) <= 1, 'Expected charge-sheet rates within one percentage point.')
  review(chart, py.b - wb.b >= 50, 'Expected Puducherry’s conviction rate to exceed West Bengal’s by at least 50 percentage points.')
  const file = chart.series.find(s => s.key === 'conviction')!.file
  const trials = ({ geo, b }: typeof py) => {
    const rows = select({ file, where: { geography: geo, period: chart.punches.period, stage: 'courts' } })
    const count = (indicator: string) => Number(rows.find(r => r.indicator === indicator)?.value)
    const convictions = count('cases-convicted')
    const completed = count('trials-completed')
    review(chart, Math.round(1000 * convictions / completed) === 10 * b, `Check the trial counts for ${geo}.`)
    return `${convictions.toLocaleString('en-US')} of ${completed.toLocaleString('en-US')}`
  }
  const title = `Conviction rates: ${Math.round(py.b)}% in Puducherry, ${Math.round(wb.b)}% in West Bengal`
  return {
    title,
    subtitle: `In ${chart.punches.period}, ${trials(py)} completed IPC and BNS trials in Puducherry ended in conviction, compared with ${trials(wb)} in West Bengal.`,
    note: chart.note,
    plot: (width: Width) => paired(chart, title, rows, width),
  }
}

export function coaching(chart: Chart) {
  review(chart, chart.kind === 'states', 'Expected state coaching estimates.')
  const data = statesOf(chart)
  const rows = [...data.values, { place: undefined, pt: data.india }].map(({ place, pt }) => {
    const geo = place?.slug ?? INDIA
    const share = value(chart, pt, geo)
    review(chart, share <= 100, `Coaching share above 100% for ${geo}.`)
    const tip = () => place ? stateTip(chart, data, place) : `India: ${formatNumber(share, chart.format).text}`
    return { geo, place, share, tip }
  }).sort((a, b) => b.share - a.share)
  const above = rows.filter(r => r.share > 50)
  review(chart, above.length === 4 && above.every(r => r.place?.type === 'state'),
    'Expected four states and no territories above 50% in the coaching survey.')
  const title = 'In four states, an estimated majority of pupils took private coaching'
  return {
    title,
    subtitle: `Share of pupils from pre-primary to class 12 taking private tuition in the current academic year, India, ${chart.punches.period}.`,
    note: chart.note,
    plot(width: Width) {
      const narrow = width === 'narrow'
      const right = WIDTH[width] - 2
      const left = narrow ? 138 : 290
      const span = right - left - (narrow ? 58 : 70)
      const halfway = left + span / 2
      let top = 26
      const marks = rows.map(({ geo, share, tip }) => {
        const lines = wrapLines(geoName(geo), narrow ? 18 : 34, Infinity)
        const height = Math.max(narrow ? 26 : 28, lines.length * 17 + 8)
        const y = top + height / 2
        top += height
        return svg`<g class="row" data-geo="${geo}" font-weight="${share > 50 || geo === INDIA ? 600 : 400}"${tipAttr(tip)}>
          ${rowLabel(lines, y, geo)}
          <rect class="bar" x="${left}" y="${y - 5}" width="${span * share / 100}" height="10" fill="${fillVar(geo === INDIA ? 'ink' : share > 50 ? 'year3' : 'other')}"/>
          <text x="${right}" y="${y + 5}" text-anchor="end" font-family="${FONT.mono}">${formatNumber(share, chart.format).text}</text>
        </g>`
      })
      return frame(width, top + 2, title, svg`<g fill="var(--ink)" font-size="${narrow ? 14 : 16}">
        <g font-weight="600"><text y="17">State or territory</text><text x="${halfway}" y="17" text-anchor="middle">50%</text>
          <text x="${right}" y="17" text-anchor="end">Share</text></g>
        <path d="M0 26H${right}" stroke="var(--rule)"/>${marks}
        <path d="M${halfway} 26V${top}" stroke="var(--ink)" pointer-events="none"/>
      </g>`)
    },
  }
}

export function housework(chart: Chart) {
  review(chart, chart.kind === 'dots' && chart.by === 'activity', 'Expected time use by activity.')
  review(chart, chart.series.every(s => s.where?.measure === 'minutes per participant' && s.where.age_group === '15-59'),
    'Expected minutes per participant aged 15–59, not participation rates or a population average.')
  const get = lookup(chart)
  const activities = ['unpaid domestic services', 'unpaid caregiving', 'employment']
  const rows = activities.flatMap(key => ['2019', '2024'].map(year => {
    const women = get(`female-${year}`, key, year)
    const men = get(`male-${year}`, key, year)
    return { name: chart.labels?.[key] ?? key, year, women, men, gap: women - men, focus: key === 'unpaid domestic services' }
  }))
  review(chart, rows.filter(r => r.focus).every(r => Math.round(r.gap / 10) === 22),
    'Expected a daily housework gap of about 3 hours 40 minutes in both surveys.')
  const title = 'Among people doing housework, women averaged about 3 hours 40 minutes more a day than men'
  return {
    title,
    subtitle: 'Minutes per day among people aged 15–59 who did each activity in India.',
    note: 'Gap: women minus men. Paid work includes job searches and commuting. The survey table gives no sampling errors.',
    plot(width: Width) {
      const narrow = width === 'narrow'
      const right = WIDTH[width] - 2
      const [yearX, womenX, menX, left] = narrow ? [124, 188, 232, 248] as const : [294, 406, 512, 560] as const
      const gaps = rows.map(r => r.gap)
      const x = scaleLinear([Math.min(-160, ...gaps), Math.max(240, ...gaps)], [left, narrow ? right : right - 60])
      const height = narrow ? 48 : 40
      const marks = rows.map(({ name, year, women, men, gap, focus }, i) => {
        const y = 26 + height * (i + 0.5)
        const signed = formatNumber(gap, { signed: true }).text.replace('-', '−')
        const tip = () => `${name}, ${year}\nWomen: ${women} min\nMen: ${men} min\nGap: ${signed} min`
        return svg`<g class="row" font-weight="${focus ? 600 : 400}"${tipAttr(tip)}>
          ${i % 2 === 0 && svg`<path d="M0 ${y - height / 2}H${right}" stroke="var(--rule)"/>
            ${rowLabel(wrapLines(name, narrow ? 11 : 28, Infinity), y)}`}
          <g font-family="${FONT.mono}" text-anchor="end">
            <text x="${yearX}" y="${y + 5}">${year}</text><text x="${womenX}" y="${y + 5}">${women}</text>
            <text x="${menX}" y="${y + 5}">${men}</text><text x="${right}" y="${y + (narrow ? 15 : 5)}">${signed}</text>
          </g>
          <rect x="${x(Math.min(0, gap))}" y="${y - (narrow ? 13 : 7)}" width="${Math.abs(x(gap) - x(0))}" height="${narrow ? 8 : 14}"
            fill="${fillVar(gap > 0 ? 's3' : 's2')}" fill-opacity="${focus ? 1 : 0.85}"/>
          <path d="M${x(0)} ${y - (narrow ? 17 : 13)}v${narrow ? 16 : 26}" stroke="var(--slate)"/>
        </g>`
      })
      return frame(width, 26 + height * rows.length, title, svg`<g fill="var(--ink)" font-size="${narrow ? 14 : 16}">
        <g font-weight="600" text-anchor="end"><text text-anchor="start" y="17">Activity</text><text x="${yearX}" y="17">Year</text>
          <text x="${womenX}" y="17">Women</text><text x="${menX}" y="17">Men</text><text x="${right}" y="17">Gap</text></g>
        ${marks}</g>`)
    },
  }
}
