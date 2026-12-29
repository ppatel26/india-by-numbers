import { readFileSync } from 'node:fs'
import type { Chart } from '~/content/types'
import { openView, renderPlot } from '~/lib/charts'
import { presentation } from '~/lib/charts/editorial'
import { decisions } from '~/lib/charts/collection'
import { displayTable, tableOf } from '~/lib/charts/table'
import collection from './iris/collection.json'
import { svg } from '~/lib/markup'
import { SITE } from '~/lib/site'
import { statusLabel, statusMark } from '~/lib/status'
import { tokenCss } from '~/lib/tokens'
import { value, type Rows } from './data'
import { change, columns, differences, pairs, rainfall, timeUse, upi, waterfall } from './plots'
import { reviews } from './reviews'

const css = tokenCss() + readFileSync('pipeline/editorial/sheet.css', 'utf8')

type Width = 'wide' | 'narrow'
type Stage = 'original' | 'synthesis' | 'final'

function proposal(id: string, chart: Chart, rows: Rows, width: Width) {
  const compact = width === 'narrow'
  const site = renderPlot(chart, openView(chart) === 'map' ? 'map' : 'chart', width)
  switch (id) {
    case '151': {
      const data = pairs(rows, 'Applications filed', 'Patents granted').sort((a, b) => b.a - a.a)
      const ratio = value(rows, 'Communication', 'Patents granted') / value(rows, 'Biomedicine', 'Patents granted')
      return {
        title: `India granted ${ratio.toFixed(1)} times as many patents in communication as in biomedicine`,
        subtitle: 'Each field drew about 10,000 filings in 2024–25.',
        plot: columns(data, compact ? ['Field', 'Applications', 'Grants'] : ['Field of invention', 'Applications filed', 'Patents granted'], []),
        note: 'Both columns use the same scale. Most grants cover earlier filings, so these counts do not show approval rates.',
      }
    }
    case '050': return {
      title: 'The number of UPI payments grew faster than their total value',
      subtitle: 'Monthly transactions in India, relative to November 2020 (1×).',
      unit: 'multiples of Nov 2020',
      plot: upi(rows, width),
      note: 'Domestic payments only. Values are at current prices.',
    }
    case '170': {
      const data = pairs(rows, 'Charge-sheeting rate', 'Conviction rate')
      const focus = ['Puducherry', 'West Bengal']
      return {
        title: 'Similar charge-sheet rates, but convictions in 88% of trials in Puducherry and 7% in West Bengal',
        subtitle: 'India, 2024. Police and courts count different sets of IPC and BNS cases.',
        plot: columns(data, ['State or territory', 'Charge-sheets per 100 cases closed', 'Convictions per 100 trials completed'], focus, true),
        note: 'Trials completed in 2024 include cases from earlier years.',
      }
    }
    case '065': return {
      title: 'The housework gap barely changed in five years',
      subtitle: 'Minutes per day among people aged 15–59 who did each activity in India.',
      plot: timeUse(rows), note: '',
    }
    case '206': return {
      title: 'Central India went from 50% below normal in June to 33% above in July',
      subtitle: 'Monsoon rainfall in 2026, percentage above or below the long-term average.',
      plot: rainfall(rows), note: 'The season compares June–September rainfall with the usual total for those four months.',
    }
    case '097': {
      if (chart.kind !== 'scatter') throw new Error(chart.slug)
      return {
        title: 'Similar farm incomes, but 70% of households owed money in Kerala and 8% in Mizoram',
        subtitle: 'Average monthly income in 2018–19 and debt in 2019 among agricultural households.',
        plot: renderPlot({ ...chart, labels: ['kerala', 'mizoram'] }, 'chart', width),
        note: 'The lines mark India. State averages cannot tell us why a household borrowed.',
      }
    }
    case '055': return {
      title: 'Services and private transfers more than covered India’s goods deficit',
      subtitle: 'India’s current account in 2025–26, net flows in US$ billion.',
      period: '2025–26',
      plot: waterfall(rows, width), note: 'Positive amounts are inflows. Totals use unrounded figures.',
    }
    case '058': {
      const data = pairs(rows, '2020-21', '2025-26').map(p => ({ name: p.name, a: p.a / 1000, b: p.b / 1000 }))
      data.sort((a, b) => b.b - a.b)
      return {
        title: 'Engineering exports added US$46 billion, ahead of electronics at US$37 billion',
        subtitle: 'India’s ten largest goods export groups in 2025–26, US$ billion.',
        plot: differences(data, ['Goods', '2020–21', '2025–26', 'Gain'], ['Engineering goods', 'Electronic goods']),
        note: 'Customs data. Changes use unrounded values.',
      }
    }
    case '069': {
      const data = [...new Set(rows.map(r => r.series!))].map(name => ({ name, a: value(rows, 'India', name, '1993-94'), b: value(rows, 'India', name, '2025') }))
      data.sort((a, b) => change(b) - change(a))
      const summary = differences(data, ['Industry', '1993–94', '2025', 'Change (points)'], ['Agriculture', 'Construction'])
      return {
        title: 'Agriculture’s share of jobs fell from 65% to 43%. Construction gained the most.',
        subtitle: 'Percentage of India’s workers in each industry, by usual employment status.',
        period: '1993–94, 2025',
        plot: summary,
        note: 'Rules for subsidiary work changed in 2004–05. A new survey began in 2017–18 and changed design in 2025.',
      }
    }
    case '004': {
      const data = pairs(rows, 'Men', 'Women').map(p => ({ name: p.name, a: p.a / 1e6, b: p.b / 1e6 }))
      return {
        title: 'Only at ages 20–24 did women outnumber men in the 1961 census',
        subtitle: 'India, millions of people. The difference is women minus men.',
        unit: 'million people',
        plot: differences(data, ['Age', 'Men', 'Women', 'Difference'], ['20-24'], 2),
        note: `Age groups widen at 35. ${chart.note}`,
      }
    }
    case '137': {
      const data = rows.map(r => ({ name: r.entity!, share: +r.value! })).sort((a, b) => b.share - a.share)
      return {
        title: 'Four states reported private coaching for over half of school students',
        subtitle: 'Students taking private coaching or tuition in India, 2025 survey estimates.',
        plot: svg`<table class="coaching"><thead><tr><th>State or territory</th><th></th><th>Share</th></tr></thead><tbody>${data.map(p => svg`<tr class="${p.share > 50 ? 'focus' : ''}"><td>${p.name}</td><td><i style="width:${p.share}%"></i></td><td>${p.share.toFixed(1)}%</td></tr>`)}</tbody></table>`,
        note: 'The survey was not designed to give precise state estimates.',
      }
    }
    case '105': return { title: 'India’s maternal mortality ratio fell from 398 to 87', subtitle: 'Maternal deaths per 100,000 live births, 1997–98 to 2022–24.', plot: site, note: chart.note }
    case '135': return { title: 'School spending estimates in Chandigarh were nearly twice Haryana’s', subtitle: chart.subtitle, plot: renderPlot(chart, 'chart', width), note: chart.note }
    case '001': return { title: 'India’s 2026 population projection exceeds the last census by 215 million', subtitle: chart.subtitle, plot: site, note: chart.note }
    case '060': {
      const data = pairs(rows, 'Imports into India', 'Exports from India').map(p => ({ name: p.name, a: p.a / 1000, b: p.b / 1000 }))
      return { title: 'Only trade with the US produced a surplus among India’s 12 largest partners', subtitle: 'Goods trade in 2025–26, US$ billion.', plot: differences(data.sort((a, b) => change(b) - change(a)), ['Partner', 'Imports', 'Exports', 'Balance'], ['United States']), note: 'Customs data. Balances use unrounded values.' }
    }
    default: throw new Error(`Missing synthesis for ${id}`)
  }
}

function tableSheet(chart: Chart, width: Width, stage: Stage) {
  const combined = chart.slug === 'mother-tongues-by-state' && stage === 'final'
  const { columns, rows } = combined ? displayTable(chart) : tableOf(chart)
  // Pair each language with its share instead of squeezing seven columns onto a phone.
  const paired = chart.slug === 'mother-tongues-by-state'
  const headers = combined ? ['State or UT · top three', columns[2], columns[4], columns[6]]
    : paired ? columns.filter((_, i) => !i || i % 2) : columns
  return svg`<table class="reference"><thead><tr>${headers.map(h => svg`<th>${h}</th>`)}</tr></thead>
    <tbody>${rows.map(r => {
      const cells = combined ? r.cells.slice(1) : r.cells
      return svg`<tr><td>${r.head}${combined && svg`${width === 'wide' ? ' · ' : svg`<br>`}${r.cells[0]!.shown.text}`}</td>${cells.map((c, i) => {
        if (paired && i % 2) return null
        const share = paired && !c.empty ? cells[i + 1]!.shown.text : ''
        return svg`<td>${c.shown.text}${share && (width === 'wide' ? ' ' : svg`<br>`)}${share}</td>`
      })}</tr>`
    })}</tbody></table>`
}

export function sheet(id: string, chart: Chart, rows: Rows, width: Width, stage: Stage) {
  const study = collection.find(s => s.id === id)
  const edit = decisions[id]
  const review = study ? {
    label: chart.title, question: edit?.question ?? chart.title,
    issue: study.reason, decision: edit?.decision ?? `Retain the complete ${chart.kind === 'states' ? 'state' : 'source'} view for lookup.`,
    reference: !edit?.title && !edit?.plot,
    evidence: [study.evidence, edit?.lookup, `Data rows: ${study.rows.join(', ')}.`].filter(Boolean).join(' '),
  } : reviews[id]
  if (!review) throw new Error(`Missing review for ${id}`)
  // Replay the original label position before the mortality review moved it below the rule.
  const baseline = id === '105' && chart.kind === 'line'
    ? { ...chart, refs: chart.refs?.map(r => ({ ...r, below: false })) } : chart
  const view = presentation(chart)
  const table = chart.kind === 'table' && tableSheet(chart, width, stage)
  const draft = stage === 'synthesis'
  const candidate = draft && !study ? proposal(id, baseline, rows, width) : undefined
  const { title, subtitle, plot, note } = stage === 'final' ? { ...view, plot: table || view.plot(width) }
    : candidate ?? {
        title: draft ? study!.finding : baseline.title,
        subtitle: baseline.subtitle, note: baseline.note,
        plot: table || renderPlot(baseline, openView(baseline) === 'map' && !(draft && study?.verdict === 'rethink') ? 'map' : 'chart', width),
      }
  const period = stage === 'final' ? view.period : candidate?.period ?? view.originalPeriod
  const unit = table ? view.tableUnit : stage === 'final' ? view.unit : candidate?.unit ?? view.originalUnit
  const html = `<!doctype html><meta charset="utf-8"><style>${css}</style>` + svg`
    <article class="${width}"><h1>${title}</h1><p>${subtitle}</p><main>${plot}</main>
    <footer>${note && svg`<p>${note}</p>`}
      <div class="attribution"><span>${view.sourceLabel}: <strong>${view.source}</strong></span><span>Checked ${view.checked}</span></div>
      <div class="details"><span>${period}</span><span>${unit}</span>
        ${chart.status?.map(s => svg`<span class="status">${statusMark(s)}${statusLabel(chart, s)}</span>`)}</div>
      <div class="credit"><strong>${SITE.name}</strong><span>/charts/${chart.slug}/ · Graphic: CC BY 4.0</span></div>
    </footer></article>`.html
  return { html, review: { ...review, headline: title } }
}
