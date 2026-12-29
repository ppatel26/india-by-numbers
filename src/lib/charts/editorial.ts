import type { Chart } from '~/content/types'
import { points } from '~/lib/data'
import { observationRange } from '~/lib/metadata'
import { formatDate } from '~/lib/period'
import { checkedOf } from '~/lib/site'
import { sourceBrief } from '~/lib/sources'
import { seriesOf, statesOf } from './model'
import { flagged, rse, surveyLeads } from './survey'
import { openView, renderPlot, type View } from './index'
import { ageGap, commodityHistory, jobs } from './changes'
import { coaching, housework, justice, patents } from './comparisons'
import { farmDebt, monsoon } from './field'
import { currentAccount, payments } from './finance'
import { reviewed } from './collection'

const findings = { ageGap, commodityHistory, jobs, coaching, housework, justice, patents, farmDebt, monsoon, currentAccount, payments }
export type Finding = keyof typeof findings
type FindingView = ReturnType<typeof findings[Finding]> & { period?: string; unit?: string; tableCopy?: Chart['tableCopy'] }

/** Reference titles make no comparison, but their coverage and annotations can still go stale. */
function checkReference(chart: Chart) {
  if (chart.kind === 'line' && chart.slug === 'maternal-mortality') {
    const data = seriesOf(chart)[0]!.points
    if (data.at(-1)?.x !== chart.punches.period || data.some(p => p.row.unit !== 'maternal deaths per 100,000 live births' ||
        (p.y !== null && ['2012-14', '2013-15'].includes(p.x)))) {
      throw new Error(`${chart.slug}: review the denominator, end date and missing bulletins`)
    }
  } else if (chart.kind === 'line' && chart.slug === 'population-by-census') {
    const [counts, projections] = seriesOf(chart)
    if (counts?.points.at(-1)?.x !== '2011' || projections?.points[0]?.x !== '2011' || projections.points.at(-1)?.x !== '2026' || !projections.dash ||
        chart.callouts?.some(c => !counts.points.some(p => p.x === c.x && p.y !== null))) {
      throw new Error(`${chart.slug}: review census milestones and the start of projections`)
    }
  } else if (chart.kind === 'states' && chart.slug === 'school-spending-by-state') {
    const rural = points({ ...chart.data, where: { ...chart.data.where, geography: 'chandigarh', sector: 'rural' } }, 'category')
    const { values } = statesOf(chart)
    if (rural.length !== 1 || rural[0]!.y !== null || values.some(({ pt }) => !pt || pt.row.period !== chart.punches.period ||
        (rse(pt) && flagged(chart, pt) !== (Number(rse(pt)) > 25)))) {
      throw new Error(`${chart.slug}: review the Chandigarh rural sample, survey dates and uncertainty flags`)
    }
  } else if (chart.kind === 'bars' && chart.slug === 'trade-partners') {
    const totals = new Map<string, number>()
    for (const s of chart.series) {
      const all = points({ ...s, where: { level: 'country', period: chart.punches.period, flow: s.key } }, 'category')
      for (const p of all) {
        if (p.y === null || p.row.unit !== 'US$ million') throw new Error(`${chart.slug}: check ${s.key} for ${p.x}`)
        totals.set(p.x, (totals.get(p.x) ?? 0) + p.y)
      }
    }
    const ranked = [...totals.keys()].sort((a, b) => totals.get(b)! - totals.get(a)!)
    if (chart.order?.length !== 12 || chart.order.some((name, i) => ranked[i] !== name)) {
      throw new Error(`${chart.slug}: review the top 12 partners by combined exports and imports`)
    }
  }
}

// Compact ledger stamps sometimes include the age group. The chart already names it.
const chartUnits: Record<string, string> = {
  'min 15-59': 'minutes per day', 'min/day': 'minutes per day',
  '% y/y': 'year-on-year % change', '% from LPA': '% from long-term average',
  '% of MPCE': '% of spending per person', '% urban': '% of urban labour force',
  'per woman': 'births per woman', 'per 1,00,000': 'deaths per 100,000 live births',
  'pupils': 'pupils per teacher', '% of estimated': '% of estimated total',
  'GER': 'gross enrolment ratio (%)', 'GER 18-23': 'gross enrolment ratio (%)',
  'GPI': 'gender parity index', 'GPI 18-23': 'gender parity index',
  '% 7+ · GER 18-23': '%', 'years, 25+': 'years', 'persons': 'people',
  'intl $, 2021 prices': 'international dollars at 2021 prices',
  'TIV, million': 'million trend-indicator values', 't CO2 per person': 'tonnes of CO₂ per person',
}

function chartUnit(unit: string) {
  return chartUnits[unit] ?? unit.replace(/^% (aged )?\d+(?:-\d+|\+)$/, '%')
    .replace(/^% (workers|households|women|schools|students)$/, '% of $1').replaceAll(' · ', ' and ')
}

function displayPeriod(period: string) {
  return period.replace(/\b[A-Z]{3}\b/g, word => word[0] + word.slice(1).toLowerCase())
    .replaceAll('-', '–').replace(' TO ', ' to ').replace(' BE', ' budget estimate')
    .replace(/^(\d{4})(?:, | and | to )(\d{4})$/, '$1–$2')
    .replace(/^([A-Z][a-z]{2}) (\d{4}), ([A-Z][a-z]{2}) \2$/, '$1–$3 $2')
    // A second dash would join separate survey windows or unlike measures into one span.
    .replaceAll(' and ', ', ')
}

export function dataDetails(chart: Chart) {
  const { count, label } = observationRange(chart)
  const mapPeriod = chart.coverage ?? displayPeriod(chart.punches.period)
  // Keep an explicit span or an exact snapshot. Expand a latest-period stamp for a series.
  const expand = count > 1 && !chart.coverage && !/\d{4}-\d{4}| and | to /i.test(chart.punches.period)
  const fullPeriod = expand ? displayPeriod(label) : mapPeriod
  const tableUnit = chartUnit(chart.tableCopy?.unit ?? chart.punches.unit)
  return { mapPeriod, fullPeriod, tableUnit }
}

/** Resolve the finding once, before choosing a width. The reference plot, maps and raw tables stay independent. */
export function presentation(chart: Chart) {
  const form = chart.editorial?.form
  if (form === 'reference') checkReference(chart)
  const finding: FindingView | undefined = form && form !== 'reference' ? findings[form](chart) : undefined
  const review = reviewed(chart)
  const edit = review?.edit
  const open = finding || edit?.plot ? 'chart' : openView(chart)
  const title = edit?.title ?? finding?.title ?? chart.title
  // Standalone images lack the page’s survey panel. Keep design limits before the marks.
  const subtitle = [edit?.subtitle ?? finding?.subtitle ?? chart.subtitle, surveyLeads[chart.slug]].filter(Boolean).join(' ')
  const note = finding ? finding.note : edit?.note ?? chart.note
  const source = sourceBrief(chart.sources)
  const sourceLabel = source.includes(' · ') ? 'Sources' : 'Source'
  const checked = formatDate(checkedOf(chart))
  const alternative = chart.editorial?.alternative ?? edit?.alternative
  const reason = chart.editorial?.reason ?? review?.reason
  const { mapPeriod, fullPeriod, tableUnit } = dataDetails(chart)
  const period = edit?.period ?? finding?.period ?? fullPeriod
  const endpoints = chart.kind === 'dots' && alternative && chart.series.some(s => s.hidden)
    ? chart.series.filter(s => !s.hidden).map(s => s.label).sort() : []
  const originalPeriod = chart.kind === 'states' ? mapPeriod
    : endpoints.length === 2 && endpoints.every(s => /^\d{4}(-\d{2})?$/.test(s))
    ? endpoints.join(', ').replaceAll('-', '–') : fullPeriod
  // The number switch changes the scale on the marks. Keep the hallmark scale-neutral.
  const originalUnit = chart.kind === 'pyramid' ? '% of population' : tableUnit.replace(/₹ (lakh )?crore/, '₹')
  const unit = chartUnit(edit?.unit ?? finding?.unit ?? originalUnit)
  const tableCopy = edit && chart.kind !== 'table' ? {
    ...(edit.subtitle && { subtitle: chart.subtitle }),
    ...(edit.note !== undefined && { note: chart.note ?? '' }),
    ...chart.tableCopy,
  } : chart.tableCopy ?? finding?.tableCopy
  function plot(width: 'wide' | 'narrow', view: Exclude<View, 'table'> = open === 'map' ? 'map' : 'chart', social = false) {
    if (view !== 'chart') return renderPlot(chart, view, width)
    if (finding) return finding.plot(width, social)
    if (!edit) return renderPlot(chart, view, width)
    const revised = { ...chart, title, focus: edit.focus }
    const colors = edit.colors
    if (colors && revised.kind === 'bars') revised.colors = colors
    if (colors && revised.kind === 'columns') {
      revised.series = revised.series.map(s => ({ ...s, color: colors[s.key] ?? s.color }))
    }
    if (edit.callouts && (revised.kind === 'line' || revised.kind === 'columns' || revised.kind === 'area')) {
      revised.callouts = [...edit.callouts, ...(revised.callouts ?? []).filter(c =>
        !edit.callouts!.some(e => e.x === c.x && e.series === c.series))]
    }
    return edit.plot ? edit.plot(revised, width, social) : renderPlot(revised, view, width)
  }
  return { title, subtitle, note, unit, originalUnit, tableUnit, period, originalPeriod, fullPeriod, mapPeriod, tableCopy, source, sourceLabel, checked, open, plot, alternative, reason }
}
