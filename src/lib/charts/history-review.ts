import { scaleLinear } from 'd3-scale'
import { fmt } from '~/lib/format'
import { attr, embed, svg } from '~/lib/markup'
import { colorVar } from '~/lib/tokens'
import { frame, hit, spread, WIDTH, xLabels, yGrid } from './axes'
import type { Decision } from './decision'
import { renderColumns } from './columns'
import { renderLine } from './line'
import { seriesOf } from './model'
import { birthRatio, projection, vitalRates } from './population-review'

const cropNote = 'The 2024–25 figures may change. Source: Agricultural Statistics at a Glance 2024-25, Department of Agriculture and Farmers Welfare, Government of India (desagri.gov.in). Reproduced with its permission.'
const surveyYears = 'From 2004–05, secondary work had to last at least 30 days a year. PLFS replaced NSS in 2017–18. Calendar estimates for 2022–24 (dashes) overlap July–June rounds. The 2025 dots use a new sample design.'

// Compare the levels and their difference at exactly the same horizontal position.
const annualGap: NonNullable<Decision['plot']> = (chart, width, social) => {
  const trade = chart.slug === 'merchandise-exports-imports'
  const harvest = chart.slug === 'rice-wheat-pulses-production'
  const series = seriesOf(chart)
  const years = series[0]!.points.map(p => p.x)
  const values = series.map(s => years.map((year, i) => {
    const p = s.points[i]
    if (!p || p.x !== year || p.y === null) throw new Error(`${chart.slug}: missing ${s.label} in ${year}`)
    return trade ? p.y / 1000 : p.y
  }))
  // Use RBI's published balance, not the difference of rounded export and import labels.
  const gaps = years.map((_, i) => trade ? -values[2]![i]! : harvest
    ? values[0]![i]! - values[1]![i]! - values[2]![i]! : values[1]![i]! - values[0]![i]!)
  const heading = trade ? 'Goods deficit' : harvest ? 'Rice minus wheat and pulses combined' : 'Wheat minus rice'
  const decimals = trade ? 1 : harvest ? 2 : 0
  const number = (v: number, signed = false) => fmt(v, { decimals, signed }).replace('-', '−')
  const narrow = width === 'narrow'
  const w = WIDTH[width], left = trade ? 40 : 56, right = w - (narrow ? 82 : 118)
  const bottom = narrow ? 244 : 312, top = bottom + 58, end = top + (narrow ? 112 : 130)
  const x = scaleLinear([0, years.length - 1], [left, right])
  const step = x(1) - left
  const y = scaleLinear([0, trade ? 800 : harvest ? 160 : 4000], [bottom, 14])
  const gap = scaleLinear([Math.min(0, ...gaps), Math.max(...gaps)], [end, top]).nice(3)
  const lines = series.flatMap((s, i) => s.hidden ? [] : [{ ...s, values: values[i]!, y: y(values[i]!.at(-1)!) }])
  const paths = lines.map(s => svg`<polyline points="${s.values.map((v, i) => svg`${x(i)},${y(v)} `)}"
    stroke="${colorVar(s.color)}" stroke-width="2.3" stroke-linejoin="round" fill="none"${attr('stroke-dasharray', s.key === 'rice' ? '6 3' : undefined)}/>`)
  const labels = spread(lines, 36, 17, bottom - 12).map(s => svg`<g transform="translate(${right} ${s.ly})">
    <circle cy="${s.y - s.ly}" r="3" stroke="${colorVar(s.color)}" stroke-width="2" fill="${trade ? 'var(--paper)' : colorVar(s.color)}"/>
    <path d="M4 ${s.y - s.ly}L11 0" stroke="${colorVar(s.color)}"/>
    <text x="15" y="-2" font-weight="600">${s.label}</text><text x="15" y="15">${number(s.values.at(-1)!)}</text></g>`)
  const bars = gaps.map((v, i) => svg`<rect x="${x(i) - step * .4}" y="${gap(Math.max(0, v))}"
    width="${step * .8}" height="${Math.abs(gap(v) - gap(0))}" fill="${colorVar(trade ? 's1' : v > 0 ? 'div-2' : 'div-6')}"/>`)
  const interval = (trade ? 5 : 10) * (narrow ? 2 : 1)
  const ticks = years.flatMap((year, i) => (i === years.length - 1 || (i % interval === 0 && right - x(i) >= 70))
    ? [{ x: x(i), label: year }] : [])
  const dates = harvest ? ['2022-23', '2023-24', '2024-25'] : ['1965-66', '1966-67', '1973-74', '2024-25']
  const detail = trade ? [
    ['Year', 'Exports', 'Imports', 'Deficit'],
    ...years.slice(-2).map((year, i) => [year, ...[values[0]!, values[1]!, gaps].map(v => number(v.at(i - 2)!))]),
    ['Change', ...[values[0]!, values[1]!, gaps].map(v => number(v.at(-1)! - v.at(-2)!, true))],
  ].map((row, i) => svg`<g transform="translate(0 ${end + 49 + i * 22})" font-weight="${i === 0 || i === 3 ? 600 : 400}">
    ${row.map((cell, j) => svg`<text x="${j === 0 ? left : right + 65 - (3 - j) * (narrow ? 76 : 148)}" text-anchor="${j ? 'end' : 'start'}">${cell}</text>`)}</g>`)
    : dates.map((date, j) => {
    const px = w / 2 + (j - (dates.length - 1) / 2) * (narrow ? 84 : 152)
    return svg`<g transform="translate(${px} ${end + 51})" text-anchor="middle">
      <text fill="var(--slate)">${date.replace('-', '–')}</text><text y="19" font-weight="600">${number(gaps[years.indexOf(date)]!, true)}</text></g>`
  })
  const hits = years.map((year, i) => hit(x(i) - step / 2, 0, step, end, () =>
    [year, ...lines.map(s => `${s.label}: ${number(s.values[i]!)}`), `${heading}: ${number(gaps[i]!, !trade)}`].join('\n'), year))
  const height = end + (trade ? 122 : 77)
  const difference = svg`${yGrid(gap, gap.ticks(3), left, right)}${xLabels(ticks, end + 6)}
    <g font-size="${narrow ? 14 : 16}" fill="var(--ink)">
      <text x="${left}" y="${top - 16}" font-weight="600">${heading}</text>${bars}${detail}</g>`
  if (social) return frame(width, height - top + 32, chart.title, svg`<g transform="translate(0 ${32 - top})">${difference}</g>`)
  return frame(width, height, chart.title, svg`${yGrid(y, y.ticks(5), left, right)}${xLabels(ticks, bottom + 6)}
    <g font-size="${narrow ? 14 : 16}" fill="var(--ink)">${paths}${labels}</g>${difference}<g class="hits">${hits}</g>`)
}

export const history: Record<string, Decision> = {
  '006': {
    question: 'How long have survey estimates of fertility been below replacement level?',
    decision: 'Show all six recent estimates to distinguish the five below 2.1 from 2019 at 2.1. A separate projection row avoids mistaking the UN’s 1.93 for an SRS result.',
    lookup: 'The UN projects 1.93 children per woman in 2026.',
    title: 'India’s estimated fertility rate stayed below replacement level from 2020 to 2024',
    subtitle: 'At about 2.1 births per woman, each generation replaces itself in the absence of migration.',
    note: 'The survey’s geographic coverage varied in its early years.',
    plot: vitalRates,
  },
  '009': {
    question: 'By how much did births outnumber deaths at either end of the survey?',
    decision: 'Join births to deaths at the two survey endpoints. Compare the 2021 death spike with 2020, and separate the UN projections so the change of source cannot look like a fall in births.',
    lookup: 'The UN projects 15.6 births and 6.7 deaths per 1,000 people in 2026.',
    title: 'Births exceeded deaths by 22 per 1,000 in 1971 and 11.9 in 2024',
    subtitle: 'Estimated annual live births and deaths per 1,000 people in India.',
    note: 'The UN projections use a different model. The gap between them and the survey is not a measured change.',
    plot: vitalRates,
  },
  '012': {
    question: 'How did the sex ratio at birth change after the 2014 survey redesign?',
    decision: 'Compare non-overlapping periods entirely after the last sample change. The earlier low of 880 straddles the 2004 redesign.',
    lookup: 'The survey estimated 907 girls per 1,000 boys in 2018–20.',
    title: 'India’s estimated sex ratio at birth rose from 896 in 2015–17 to 918 in 2022–24',
    subtitle: 'Girls born per 1,000 boys, from annual UN estimates and three-year SRS averages.',
    note: 'Survey periods overlap by two years and appear at their middle year. The 2003–05 low spans a sample change.',
    plot: birthRatio,
  },
  '019': {
    question: 'How much did the urban share change over a century of censuses?',
    decision: 'Label the two censuses 100 years apart. The line also shows the dip before 1911 and keeps the ministry’s projection separate.',
    lookup: 'The projected urban share in 2026 is 36.01%.',
    title: 'India’s urban share roughly tripled between the 1911 and 2011 censuses',
    subtitle: 'Percentage of people living in urban areas, with projections after 2011.',
    callouts: [{ series: 'census', x: '1911' }, { series: 'census', x: '2011' }],
  },
  '022': {
    question: 'How much smaller is the projected gain in 2026–36 than in 2016–26?',
    decision: 'Compare equal decades. The projected gains of 134,834,000 and 96,380,000 differ by 28.5% of the earlier gain. Retain census history separately.',
    lookup: 'The 2026 projection is 1,425,908,000 people, not a new census count.',
    title: 'India is projected to add 29% fewer people in 2026–36 than in 2016–26',
    subtitle: 'Population on 1 March each year, projected in 2020 from the 2011 census.',
    note: 'The projections predate recent birth and death estimates. The figure for 2027 is not a census result.',
    period: '2011–2036',
    alternative: 'Since 1901',
    plot: projection,
  },
  '026': {
    question: 'How did inflation move after the January 2026 change of basket?',
    decision: 'Mark January on the new base and keep the RBI band. The ten increases are within one basket, not a comparison with December 2025.',
    lookup: 'November’s 6.17% was above the RBI’s 6% upper limit.',
    title: 'India’s inflation rose from 2.74% in January to a provisional 6.17% in November 2026',
    subtitle: 'Year-on-year change in consumer prices for industrial workers through 2011, then for all India.',
    note: 'No figures for April–May 2020. The basket changed in January 2026 (2024=100). Earlier figures from 2012 use 2012=100 except June–December 2013 (2010=100).',
    plot(chart, width, social) {
      if (chart.kind !== 'line' || !chart.band) throw new Error(chart.slug)
      // Reserve shading for the RBI target. The short change of base is dated in the note.
      const series = { ...chart, spans: undefined }
      // The phone band itself marks the start of targeting. Date it in the key so
      // the adjacent change from industrial workers to all India keeps its name.
      const past = renderLine(width === 'wide' ? series : {
        ...series, markers: [], band: { ...chart.band, label: 'RBI target from Aug 2016: 4% (2% to 6%)' },
        breaks: chart.breaks?.map(b => b.label === 'CPI Combined' ? { ...b, label: 'All India' } : b),
      }, width)
      const recent = renderLine({ ...series, series: chart.series.filter(s => s.key === 'base-2024'),
        y: { min: 0, max: 8, step: 2 }, breaks: [], markers: [], refs: [{ y: 4, label: '' }],
        band: { from: 2, to: 6, label: '2026 · RBI target range: 2% to 6%' },
        callouts: [{ series: 'base-2024', x: '2026-01' }, { series: 'base-2024', x: '2026-10', label: 'Oct: 6.09%' }],
      }, width)
      if (social) return recent
      const w = WIDTH[width], top = embed(recent.html, 0, 0, w), bottom = embed(past.html, 0, top.height + 20, w)
      return frame(width, top.height + bottom.height + 20, chart.title, svg`${top.el}${bottom.el}`)
    },
  },
  '027': {
    question: 'How long did industrial workers’ inflation stay below the national rate?',
    decision: 'Mark the first and last of five consecutive years below the national rate on the new CPI-IW base. No full-year comparison is available for 2025–26.',
    lookup: 'India’s overall inflation rate was 4.6% in 2024–25.',
    title: 'Inflation for industrial workers stayed below India’s overall rate from 2020–21 to 2024–25',
    subtitle: 'Change in average consumer prices from the previous financial year.',
    note: 'RBI links the CPI-IW bases in 2005–06 and 2020–21. A base change leaves no full-year CPI Combined rate for 2025–26.',
    callouts: [
      { series: 'cpi-combined', x: '2024-25', label: 'CPI Combined 4.6% in 2024–25' },
      { series: 'cpi-iw', x: '2020-21', label: '1.2 points below in 2020–21' },
      { series: 'cpi-iw', x: '2024-25', label: 'CPI-IW 3.4% in 2024–25' },
    ],
  },
  '031': {
    question: 'How much did inflation in food and beverages rise under the new basket?',
    decision: 'Pair January with November. The rate rose ten months running. Show the food-only series separately from the wider division.',
    lookup: 'Transport prices rose 5.98% over the year to November.',
    title: 'Food and beverage inflation rose every month from January to November 2026',
    subtitle: 'Year-on-year price changes in India’s four largest CPI divisions by weight, base 2024=100.',
    note: 'The Consumer Food Price Index (CFPI) covers food only and uses different weights.',
    plot(chart, width) {
      if (chart.kind !== 'line' || !chart.panels) throw new Error(chart.slug)
      // The division and its benchmarks nearly coincide in November. Align the division readings above the lines.
      const series = seriesOf(chart)
      const panels = chart.panels.map(panel => {
        const last = series.find(s => s.key === panel.series[0])!.points.at(-1)!
        return { ...panel, note: `${last.label}: ${last.raw}%` }
      })
      return renderLine({ ...chart, panels, y: { min: -3, max: 12, step: 3 }, callouts: [
        { series: 'food', x: '2026-01', label: 'Jan: 2.11%' },
        { series: 'cfpi', x: '2026-11', label: 'CFPI 9.04%' },
        { series: 'transport', x: '2026-02', label: 'Feb: −0.05%' },
        { series: 'all-items', x: '2026-11', label: 'All items 6.17%' },
      ] }, width)
    },
  },
  '033': {
    question: 'How long did rural inflation run ahead of urban inflation in 2026?',
    decision: 'Keep the complete histories and compare signed monthly gaps with 2019, when the urban rate led by over two points from March to August.',
    lookup: 'In November 2026 rural inflation was 6.74%, against 5.46% in urban India.',
    title: 'Rural inflation exceeded urban inflation for ten straight months in 2026',
    subtitle: 'Year-on-year price changes in India’s separate rural and urban consumer baskets, 2012 to 2026.',
    note: 'In January–May 2013, the rural index used a 2010 base and the urban index a 2012 base. Both used 2010 for the rest of 2013. April and May 2020 are missing.',
    callouts: [
      { series: 'urban-2012', x: '2019-05', label: 'May 2019: Urban 4.51%' },
      { series: 'rural-2012', x: '2019-05', label: 'May 2019: Rural 1.86%' },
    ],
    plot(chart, width) {
      if (chart.kind !== 'line') throw new Error(chart.slug)
      const w = WIDTH[width]
      const compact = width === 'narrow'
      const plot = embed(renderLine({ ...chart, spans: undefined, callouts: compact ? [] : chart.callouts }, width).html, 0, 0, w)
      const series = seriesOf(chart)
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov']
      const step = (w - 48) / months.length
      const gapRows = [2019, 2026].map((year, i) => {
        const rates = (area: string) => series.find(s => s.key === `${area}-${i ? 2024 : 2012}`)!.points.filter(p => p.x.startsWith(`${year}-`))
        const rural = rates('rural'), urban = rates('urban')
        return svg`<g transform="translate(0 ${50 + i * 64})"><text y="6" font-weight="600">${year}</text>
          <path d="M48 0H${w}" stroke="var(--slate)"/>${months.map((month, j) => {
            const gap = rural[j]!.y! - urban[j]!.y!
            return svg`<g transform="translate(${48 + (j + .5) * step} 0)">
              <rect x="${-step * .34}" y="${-Math.max(0, gap) * 12}" width="${step * .68}" height="${Math.abs(gap) * 12}" fill="${colorVar(gap > 0 ? 's4' : 's5')}"/>
              ${j === (i ? 10 : 4) && svg`<text y="-22" text-anchor="${i ? 'end' : 'middle'}">${i ? '+' : '−'}${Math.abs(gap).toFixed(2)}</text>`}
              ${i === 1 && svg`<text y="27" text-anchor="middle">${month}</text>`}</g>`
          })}</g>`
      })
      const bottom = plot.height + (compact ? 28 : 0)
      return frame(width, bottom + 180, chart.title, svg`${plot.el}
        ${compact && svg`<text y="${plot.height + 22}" font-size="14" fill="var(--ink)">May 2019: Rural 1.86%, urban 4.51%</text>`}
        <g transform="translate(0 ${bottom + 24})" fill="var(--ink)" font-size="${width === 'wide' ? 16 : 14}">
        <text font-weight="600">Rural minus urban (percentage points)</text>${gapRows}</g>`)
    },
  },
  '034': {
    question: 'How did the RBI’s lending rate change across policy regimes?',
    decision: 'Date the October increase and keep the changes in 2004 and 2011 separate.',
    title: 'In October 2026, the RBI raised its repo rate for the first time since February 2023',
    callouts: [{ series: 'repo', x: '2026-10-07', label: '7 Oct 2026: 5.50%' }],
    lookup: 'The fixed rate stood at 4% in May 2020.',
    note: 'The RBI replaced auctions with a fixed rate in March 2004. It became the sole policy rate in May 2011.',
  },
  '035': {
    question: 'Did the rebound in April to June 2021 restore output to its 2019 level?',
    decision: 'The two labelled columns share a GDP base. Compound the rates rather than adding them: 100 falls to 76.9, then rises to 94.3.',
    lookup: 'The new GDP base starts in Q1 of 2023–24.',
    title: 'India’s GDP in April–June 2021 was still about 6% below the same quarter in 2019',
    subtitle: 'Real GDP growth from the same quarter a year earlier. Q1 runs from April to June.',
    note: 'For every ₹100 of output in April–June 2019, India produced ₹76.90 a year later and about ₹94.30 in 2021.',
    callouts: [{ series: 'base-2022-23', x: '2026-27 Q2', label: 'Q2 2026–27: 7.9%' }],
  },
  '036': {
    question: 'How long did India’s economy grow without a contraction?',
    decision: 'The labelled declines bracket 40 positive columns on the same GDP base. A line would make the sign of small annual changes harder to see.',
    lookup: 'Real GDP fell 5.24% in 1979–80 and 5.78% in 2020–21.',
    title: 'India’s economy shrank in 2020–21 after 40 straight years of growth',
    subtitle: 'Percentage change in real GDP from the previous financial year.',
    note: 'We derive growth through 2022–23 from GDP levels. MoSPI revised 2024–25 growth to 7.2%. The 2025–26 estimate is provisional.',
  },
  '040': {
    question: 'How much did industrial growth slow after the October peak on the new base?',
    decision: 'Show the full history with separate bases. Label the October peak and keep April 2021 blank. The two-year recovery calculation is useful context, but a different measure.',
    lookup: 'Industrial output fell 57.3% year on year in April 2020.',
    title: 'Industrial output growth slowed from 14.2% in October to an estimated 2.8% in November 2026',
    subtitle: 'Change in output from the same month a year earlier.',
  },
  '041': {
    question: 'Did mining move with the other three sectors?',
    decision: 'Distinguish mining from its peers. Four aligned histories retain each sector’s level and the zero line. A rank alone would hide months when the slowest sector still grew.',
    lookup: 'Electricity and gas growth slowed from 21.0% in October to 9.8% in November 2026.',
    title: 'November 2026 estimates show a fall in output only in mining and quarrying',
    subtitle: 'Year-on-year change in output by sector in India, base 2022–23.',
    callouts: [
      { series: 'mining', x: '2025-09', label: 'Sep 2025: 15.7%' },
      { series: 'mining', x: '2026-10', label: 'Oct: 0%' },
      { series: 'manufacturing', x: '2026-10', label: 'Oct: 15.5%' },
      { series: 'electricity', x: '2026-10', label: 'Oct: 21.0%' },
    ],
  },
  '045': {
    question: 'Did workers and establishments grow at the same pace?',
    decision: 'Compare growth across the October to September rounds: 23.2% for workers and 22.9% for establishments. Keep 2025 separate because both timing and sample design changed.',
    lookup: 'The 2025 survey estimated about 128 million workers.',
    title: 'Counts of establishments and workers both rose about 23% from 2021–22 to 2023–24',
    subtitle: 'India’s unincorporated non-farm establishments and their paid and unpaid workers, excluding construction.',
    note: 'In 2025 the survey changed its sample design and switched from October–September to calendar years.',
    callouts: [
      { series: 'workers', x: '2023-10/2024-09', label: '2023–24: +23.2%' },
      { series: 'establishments', x: '2023-10/2024-09', label: '+22.9%' },
    ],
  },
  '047': {
    question: 'How much did the rupee recover from its weakest day in 2026?',
    decision: 'Compare the labelled May peak with the last working-day rate. The October rise rules out a steady recovery.',
    lookup: 'A dollar cost ₹89.98 on 1 January.',
    title: 'A dollar cost ₹3.20 less on 29 December than at its 2026 peak in May',
    subtitle: 'FBIL reference rate in rupees per US dollar on working days.',
    callouts: [{ series: 'fbil', x: '2026-05-20', label: '20 May: ₹96.84' },
      { series: 'fbil', x: '2026-10-08', label: '8 Oct: ₹96.77' }],
  },
  '048': {
    question: 'How much did the rupee cost of a dollar change between the first and last full months?',
    decision: 'Compare complete months. Even after retreating from the July high, the November average was more than double the September 1998 rate.',
    lookup: 'A dollar averaged ₹39.37 in January 2008.',
    title: 'The rupee cost of a dollar more than doubled from September 1998 to November 2026',
    subtitle: 'Daily rupee reference rates per US dollar, averaged by month since September 1998.',
    callouts: [{ series: 'monthly', x: '2026-11' }],
  },
  '052': {
    question: 'Did credit cards overtake debit cards first in payment value or in number?',
    decision: 'Date each crossing on its own scale. Shares would hide the rise in credit payments alongside the fall in debit payments.',
    lookup: 'Debit card payments still outnumbered credit card payments in 2022.',
    title: 'Credit cards overtook debit cards in payment value in 2021 and in payment count in 2023',
    subtitle: 'Monthly card payments in India, with values in rupees at current prices.',
    note: 'Figures include RBI revisions but exclude ATM withdrawals and cards issued by regional rural banks.',
    callouts: [
      { series: 'credit-value', x: '2021-01', label: 'Jan 2021' },
      { series: 'credit-volume', x: '2023-01', label: 'Jan 2023' },
    ],
  },
  '054': {
    question: 'How often did India run a current account surplus?',
    decision: 'Count the columns above zero rather than comparing deficit sizes across GDP bases. The colours separate three consecutive surpluses from the one in 2020–21.',
    lookup: 'The 2012–13 deficit was 4.81% of GDP.',
    title: 'India ran a current account surplus in just four of 39 years',
    subtitle: 'Annual balance as a share of GDP at current market prices, 1987–88 to 2025–26.',
    note: 'The GDP base changed in 2004–05, 2011–12 and 2022–23.',
    callouts: [
      { series: 'balance', x: '2003-04', label: '2001–02 to 2003–04' },
      { series: 'balance', x: '2025-26', label: '−0.61%' },
    ],
    plot(chart, width) {
      if (chart.kind !== 'columns') throw new Error(chart.slug)
      return renderColumns({ ...chart, breaks: chart.breaks?.map(b => ({ ...b, label: width === 'wide' ? b.x : b.x.slice(2) })) }, width)
    },
  },
  '056': {
    question: 'How much did private transfer receipts grow in five years?',
    decision: 'Mark 2020–21 on the receipts line. The preceding dip matters: starting one year earlier gives a smaller percentage increase.',
    lookup: 'Receipts were US$30.8 billion in 2006–07.',
    title: 'Private transfers to India nearly doubled from 2020–21 to 2025–26',
    subtitle: 'Receipts per financial year in US$ billion, mostly money sent home by Indians abroad.',
    note: 'The current account shows net transfers after deducting money sent abroad. The 2025–26 estimate is preliminary.',
    callouts: [{ series: 'receipts', x: '2020-21' }],
  },
  '057': {
    question: 'Why did the goods trade deficit widen despite higher exports?',
    decision: 'Align the deficit with both flows. The rounded labels imply a gap of 333.3 in 2025–26. The published balance gives 333.2.',
    lookup: 'India exported US$441.7 billion of goods in 2025–26.',
    title: 'India’s goods trade deficit widened by US$49.8 billion in 2025–26',
    subtitle: 'Customs values in US$ billion per financial year.',
    note: 'The deficit uses unrounded values. Customs and balance of payments figures count different items.',
    plot: annualGap,
  },
  '061': {
    question: 'How much of India’s reserves did gold account for in March 2026?',
    decision: 'Compare the gold band with the full stack at one date. Its lower edge moves with foreign currency assets, so its height above zero does not measure the change in gold.',
    lookup: 'Foreign currency assets were worth US$552.3 billion in March 2026.',
    title: 'Gold accounted for 16.7% of India’s US$691.1 billion in reserves in March 2026',
    subtitle: 'RBI holdings on 31 March each year, in US$ billion. Gold values reflect prices as well as quantities.',
    note: 'The IMF reserve tranche first appears in 2003. RBI marks some early values as negligible.',
  },
  '062': {
    question: 'How consistently did urban unemployment exceed rural unemployment?',
    decision: 'All 20 estimates put urban unemployment above rural unemployment. Label the narrowest gap as a check rather than treating that month as the start of a trend.',
    lookup: 'The national unemployment rate was 4.7% in November 2026.',
    title: 'The estimated unemployment rate was higher in urban than rural India in all 20 months',
    subtitle: 'Unemployed share of India’s labour force aged 15 and over, April 2025 to November 2026.',
    note: 'The survey asks about work in the previous seven days (current weekly status).',
    callouts: [
      { series: 'urban', x: '2026-05', label: 'May 2026: 6.4%' },
      { series: 'rural', x: '2026-05', label: 'May 2026: 5.1%' },
    ],
  },
  '063': {
    question: 'When did both urban unemployment rates peak?',
    decision: 'Label both peaks on one scale. No line spans the missing quarter or the new sample design. The frozen table begins in July 2018, one quarter after the first bulletin’s earliest estimate.',
    lookup: 'In July–September 2026 the urban rates were 18.9% for ages 15–29 and 6.8% for ages 15+.',
    title: 'Urban unemployment peaked in April–June 2020 for both age groups',
    subtitle: 'Share of India’s urban labour force unemployed in the week before the interview.',
    callouts: [{ series: 'youth-old', x: '2020-Q2' }],
  },
  '064': {
    question: 'How far did women’s participation rise within the July–June PLFS rounds?',
    decision: 'Mark the comparable endpoints, 23.3% and 41.7%, separately from the redesigned 2025 survey. Label the coincident unemployment estimates once.',
    lookup: 'In 2025, participation was 40.0% for women and 79.1% for men, but unemployment was 3.1% for both.',
    title: 'Women’s labour force participation in India rose from 23.3% in 2017–18 to 41.7% in 2023–24',
    subtitle: 'Rates for people aged 15 and over, based on work and job search in the past year (usual status).',
    note: `Only unemployment uses the labour force rather than the whole age group. ${surveyYears}`,
    callouts: [
      { series: 'lfpr-female-jul-jun', x: '2017-07-01', label: '2017–18: 23.3%' },
      { series: 'lfpr-female-jul-jun', x: '2023-07-01', label: '41.7%' },
      { series: 'ur-male', x: '2025', label: 'Both 3.1%' },
    ],
    plot(chart, width) {
      if (chart.kind !== 'line' || !chart.panels) throw new Error(chart.slug)
      const panels = chart.panels.map(p => p.series.includes('lfpr-female') ? { ...p, label: 'Participation · 2025: women 40%, men 79.1%' }
        : p.series.includes('wpr-female') ? { ...p, label: 'Share in work' } : p)
      return renderLine({ ...chart, panels }, width)
    },
  },
  '071': {
    question: 'How did unemployment among young women compare in towns and villages?',
    decision: 'Put the 2025 rates in the panel headings because the rural dots overlap. The urban rate exceeded the rural rate by 10.3 percentage points for women but only 3.6 for men.',
    lookup: 'Young men had a smaller urban–rural gap in 2025.',
    title: 'Young women’s urban unemployment rate was more than twice their rural rate in 2025',
    subtitle: 'Unemployed share of each group’s labour force aged 15 to 29 in India, by usual status over the past year.',
    note: surveyYears,
    plot(chart, width) {
      if (chart.kind !== 'line' || !chart.panels) throw new Error(chart.slug)
      const labels: Record<string, string> = {
        'All areas': 'All areas · 2025: 9.9%',
        'Towns and cities': 'Urban · 2025: women 18.9%, men 11.8%',
        Villages: 'Rural · 2025: women 8.6%, men 8.2%',
      }
      return renderLine({ ...chart, panels: chart.panels.map(p => ({ ...p, label: labels[p.label] ?? p.label })) }, width)
    },
  },
  '076': {
    question: 'How much did spending per person rise after inflation in the two comparable HCES surveys?',
    decision: 'Print the earlier HCES levels next to the endpoints. Rural growth was 71/2,008 and urban growth 122/3,510. Neither rate spans a survey change.',
    lookup: 'Urban spending rose from ₹3,510 to ₹3,632 per month at 2011–12 prices.',
    title: 'After inflation, spending per person rose about 3.5% in rural and urban India from 2022–23 to 2023–24',
    subtitle: 'Monthly household spending per person at 2011–12 prices.',
    callouts: [{ series: 'rural-hces', x: '2022-23' }, { series: 'urban-hces', x: '2022-23' }],
  },
  '077': {
    question: 'How did food’s share of spending differ between rural and urban India?',
    decision: 'The rural share exceeded the urban share by about seven points in both HCES rounds. Neither sub-point annual change establishes a trend.',
    lookup: 'In 2023–24 the rural share was 47.04% and the urban share 39.68%.',
    title: 'Food took 47% of household spending in rural India and 40% in urban India in 2023–24',
    subtitle: 'Food as a percentage of monthly household consumption spending per person.',
    callouts: [{ series: 'rural-hces', x: '2022-23' }, { series: 'urban-hces', x: '2022-23' }],
  },
  '091': {
    question: 'Was the difference between the rice and wheat harvests bigger than the pulse harvest?',
    decision: 'Keep each crop and align a signed difference below. Show the latest reversal without implying it was the first.',
    lookup: 'India harvested 117.94 million tonnes of wheat in 2024–25.',
    title: 'India harvested more rice than wheat and pulses combined in 2023–24 and 2024–25',
    subtitle: 'Production in million tonnes per agricultural year, July to June.',
    note: cropNote,
    plot: annualGap,
  },
  '092': {
    question: 'When did wheat start yielding more per hectare than rice?',
    decision: 'Mark the first year wheat led. The full series shows that the lead persisted even when it narrowed to 21 kg per hectare in 1973–74.',
    lookup: 'In 2024–25 wheat yielded 3,595 kg per hectare, 666 more than rice.',
    title: 'Wheat has yielded more per hectare than rice every year since 1966–67',
    subtitle: 'India’s crop yields in kilograms per hectare sown, through 2024–25.',
    note: cropNote,
    plot: annualGap,
  },
}
