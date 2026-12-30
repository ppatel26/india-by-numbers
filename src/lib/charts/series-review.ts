import { both, fmt, formatNumber } from '~/lib/format'
import { attr, embed, svg } from '~/lib/markup'
import { frame, WIDTH } from './axes'
import type { Decision } from './decision'
import { renderColumns } from './columns'
import { renderLine } from './line'
import { seriesOf } from './model'

// The second layer has a moving baseline. Print each gain alongside its share
// of the increase, using the same order as the stacks below.
const defenceGains: NonNullable<Decision['plot']> = (chart, width) => {
  if (chart.kind !== 'columns') throw new Error(chart.slug)
  const spending = chart.slug === 'defence-spending'
  const series = seriesOf(chart)
  const gains = (spending ? ['revenue', 'capital', 'total'] : ['dpsu', 'private', 'all']).map(key => {
    const points = series.find(s => s.key === key)!.points
    return points.find(p => p.x === '2025-26')!.y! - points.find(p => p.x === '2024-25')!.y!
  })
  const names = spending ? ['Revenue', 'Capital', 'Total'] : ['State-owned', 'Private', 'Total']
  const w = WIDTH[width]
  const history = embed(renderColumns({ ...chart, markers: spending ? [{ x: '2025-26', label: '2025–26 RE · 2026–27 BE' }] : [] }, width).html, 0, 96, w)
  return frame(width, 96 + history.height, chart.title, svg`
    <g font-size="${width === 'wide' ? 16 : 14}" fill="var(--ink)">
      <text y="15" font-weight="600">Increase from 2024–25 to 2025–26${spending ? ' (RE)' : ''}</text>
      ${gains.map((gain, i) => {
        const amount = formatNumber(gain, { unit: '₹', multiply: 1e7, scale: 'crore', decimals: 0, intlDecimals: 2 })
        return svg`<g transform="translate(0 ${36 + i * 21})" font-weight="${i === 2 ? 600 : 400}">
          <text>${names[i]}</text>
          <text x="${w * 0.72}" text-anchor="end"${attr('data-alt', amount.alt && '+' + amount.alt)}>+${amount.text}</text>
          <text x="${w - 2}" text-anchor="end">${(gain / gains[2]! * 100).toFixed(i === 2 ? 0 : 1)}%</text>
        </g>`
      })}
    </g>${history.el}`)
}

// Adjacent stacks leave too little room for dated labels on phones. Align the
// decisive years above the full history, including the last pre-majority year.
const patentHistory: NonNullable<Decision['plot']> = (chart, width) => {
  if (chart.kind !== 'columns' && chart.kind !== 'line') throw new Error(chart.slug)
  const series = seriesOf(chart)
  const w = WIDTH[width]
  const size = width === 'wide' ? 16 : 14
  const value = (key: string, year: string) => series.find(s => s.key === key)!.points.find(p => p.x === year)!.y!
  if (chart.kind === 'line') {
    const total = value('indian', chart.punches.period) + value('foreign', chart.punches.period)
    const label = both(() => `1 April 2025: ${fmt(total, chart.format)} patents in force`)
    const history = embed(renderLine(chart, width).html, 0, 26, w)
    return frame(width, 26 + history.height, chart.title, svg`
      <text y="16" font-size="${size}" font-weight="600" fill="var(--ink)"${attr('data-alt', label.alt)}>${label.text}</text>${history.el}`)
  }
  const filings = chart.slug === 'patent-applications'
  const totals = series.find(s => s.key === (filings ? 'all applicants' : 'all'))!.points.slice(filings ? -4 : -3)
  const headers = filings ? ['FY', 'All filings', 'Residents', 'Resident %'] : ['FY', 'Indian', 'Foreign', 'All grants']
  const step = (w - (width === 'wide' ? 180 : 84)) / totals.length
  const history = embed(renderColumns(chart, width).html, 0, 100, w)
  return frame(width, 100 + history.height, chart.title, svg`
    <g font-size="${size}" fill="var(--ink)">
      ${headers.map((name, i) => svg`<text y="${16 + i * 21}" font-weight="${i === 3 ? 600 : 400}">${name}</text>`)}
      ${totals.map((p, i) => {
        const first = filings ? p.y! : value('indian', p.x)
        const second = value(filings ? 'residents' : 'foreign', p.x)
        const result = filings ? formatNumber(100 * second / p.y!, { unit: '%', decimals: 1 }) : formatNumber(p.y!, chart.format)
        return svg`<g transform="translate(${w - 2 - step * (totals.length - i - 1)} 0)" text-anchor="end">
          ${[{ text: p.label.replace('-', '–') }, formatNumber(first, chart.format), formatNumber(second, chart.format), result].map((n, j) => svg`
            <text y="${16 + j * 21}" font-weight="${j === 3 ? 600 : 400}"${attr('data-alt', n.alt)}>${n.text}</text>`)}
        </g>`
      })}
    </g>${history.el}`)
}

export const series: Record<string, Decision> = {
  '104': {
    question: 'How far apart were rural and urban infant death rates?',
    decision: 'Label both starting rates. A line for the gap alone would hide the fall in both rates and the years with incomplete coverage.',
    lookup: 'The national rate was 24 per 1,000 in 2024.',
    title: 'The rural–urban gap in infant mortality narrowed from 56 to 10 deaths per 1,000',
    subtitle: 'Deaths before age one per 1,000 live births in India, 1971 to 2024.',
    note: 'National rates exclude Mizoram before 1995, Jammu and Kashmir in 1991–97 and rural Nagaland in 1995–2003.',
    callouts: [
      { series: 'rural', x: '1971', label: 'Rural 138' },
      { series: 'urban', x: '1971', label: 'Urban 82' },
    ],
  },
  '106': {
    question: 'Who had the higher life expectancy at birth in each period?',
    decision: 'Keep the three paths. The female minus male gap went from −1.5 years to −0.4 in 1976–80, then +0.3 in 1981–85 and +4.1 in 2020–24. Label the first observed reversal rather than interpolate a date.',
    lookup: 'The estimate for both sexes was 70.6 years in 2020–24.',
    title: 'Life expectancy went from 1.5 years higher for men to 4.1 years higher for women',
    subtitle: 'Life expectancy at birth in India, 1970–75 to 2020–24.',
    note: 'Five-year periods overlap from 1987–91 and appear at their midpoint. The 1987–91 to 1997–2001 estimates exclude Jammu and Kashmir.',
    callouts: [
      { series: 'male', x: '1973', label: 'Men 50.5, women 49.0' },
      { series: 'female', x: '1983', label: '1981–85: women first ahead by 0.3 years' },
    ],
  },
  '110': {
    question: 'Did stunting and wasting fall by similar amounts among children under five?',
    decision: 'Label the solid lines where both age groups have values. A single change bar would hide the rise in wasting in 2015–16.',
    lookup: 'Severe wasting affected an estimated 5.2% of children under five in 2023–24.',
    title: 'Among children under five, stunting fell from 48% to 29%, but wasting stayed near 20%',
    subtitle: 'Stunting means low height for age. Wasting means low weight for height. Children under five in India, 2005–06 to 2023–24.',
    note: 'Wasting includes severe wasting. Dashed lines cover only the last two children under three of ever-married women.',
    callouts: [
      { series: 'stunted', x: '2006', label: '48.0% in 2005–06' },
      { series: 'wasted', x: '2006', label: '19.8% in 2005–06' },
    ],
  },
  '113': {
    question: 'How did full vaccination coverage change under the current vaccine schedule?',
    decision: 'Compare the card-or-recall estimates in the two rounds with the same schedule. A smaller difference between methods does not establish improved vaccination coverage.',
    lookup: 'The card-only estimate reached 87.1% in 2023–24.',
    title: 'By card or recall, full vaccination rose from 77% in 2019–21 to 83% in 2023–24',
    subtitle: 'Estimated share of children aged 12–23 months in India who received all basic doses.',
    note: '“Card or recall” uses vaccination cards or mothers’ answers. “Card seen” and “Card only” cover children whose cards interviewers saw, but the two measures are not directly comparable. From 2019–21, pentavalent doses can count in place of DPT.',
    callouts: [
      { series: 'card-or-recall', x: '2020', label: 'Card or recall: 76.6% in 2019–21' },
      { series: 'card-seen', x: '1999', label: 'Card seen' },
    ],
  },
  '128': {
    question: 'How far did the UN estimate rebound after 2021?',
    decision: 'Mark the dip on the annual line. A gap between publishers would compare single years with five-year periods.',
    lookup: 'India’s Sample Registration System estimated 70.6 years for 2020–24.',
    title: 'The UN estimate of India’s life expectancy rose from 67.3 years in 2021 to 72 in 2023',
    subtitle: 'Life expectancy at birth from modelled annual UN estimates and five-year SRS life tables.',
    note: 'SRS periods appear at their midpoint: 2022 represents 2020–24. SRS estimates from 1987–91 to 1997–2001 exclude Jammu and Kashmir.',
    callouts: [{ series: 'un', x: '2021', label: 'UN: 67.3 in 2021' }],
  },
  '129': {
    question: 'How did dropout in classes 9 and 10 change under the latest counting method?',
    decision: 'Lead with dropout, mark both ends of the pupil-record segment and date the two changes in reporting. A single trend through all years would cross both breaks.',
    lookup: 'Dropout in classes 9 and 10 was 14.1% in 2023–24 and 11.5% in 2024–25, above both lower levels in each year.',
    title: 'The dropout rate in classes 9 and 10 fell from 16.4% in 2022–23 to 9.5% in 2025–26',
    callouts: [
      { series: 'dropout-secondary-new', x: '2022-23', label: '16.4%' },
      { series: 'dropout-secondary-new', x: '2025-26', label: '9.5%' },
    ],
  },
  '145': {
    question: 'When did residents start filing more applications than non-residents?',
    decision: 'Compare residents with the published total on both sides of the crossover. Keep all three non-resident routes in shades of blue above residents in green.',
    colors: { 'non-residents, ordinary': 'div-3', 'non-residents, convention': 'div-2', 'non-residents, PCT national phase': 'div-1' },
    lookup: 'The international treaty route accounted for most non-resident filings in 2024–25.',
    title: 'Residents filed most patent applications in India for three years running',
    subtitle: 'Applications by the first applicant’s residence and filing route, FY 2005–06 to 2024–25.',
    unit: 'applications and %',
    note: 'In 2006–07 the categories add up to 29,744 applications, but the published total is 28,940.',
    plot: patentHistory,
  },
  '149': {
    question: 'How unusual was the 2023–24 peak in grants?',
    decision: 'Print the three totals and splits together. A line for total grants would hide how many went to foreign holders.',
    lookup: 'Foreign holders received most grants in all three years around the peak.',
    title: 'India granted over three times as many patents in 2023–24 as in the year before or after',
    subtitle: 'Annual grants to Indian and foreign holders include applications filed in earlier years.',
    note: 'Dividing grants by the same year’s filings does not give an approval rate. The report does not explain the peak.',
    plot: patentHistory,
  },
  '150': {
    question: 'Who held most of the patents in force in India at the latest year end?',
    decision: 'Show the dated total above both lines. Annual grants alone cannot tell us how many patents remain in force.',
    lookup: 'Indian holders had 50,848 patents in force on 1 April 2025.',
    title: 'Foreign holders owned 78% of patents in force in India on 1 April 2025',
    subtitle: 'Each financial year’s closing count includes patents granted in earlier years that remain in force.',
    plot: patentHistory,
  },
  '155': {
    question: 'How could annual gains rise as the growth rate fell?',
    decision: 'Keep the total on a line, breaking at the 2003 change of edition. Pair each recent gain with its rate in separate rows so the units are clear without a second scale.',
    lookup: 'In 2022 India gained 27,392 publication credits, up 15.8% from 2021.',
    title: 'India added about 27,000 publication credits a year from 2021 to 2023, but the percentage increase slowed',
    note: 'Only papers with English titles and abstracts count. Earlier editions may not be comparable with figures from 2003 onwards.',
    callouts: [{ series: 'india', x: '2020' }],
    plot(chart, width) {
      if (chart.kind !== 'line') throw new Error(chart.slug)
      const points = seriesOf(chart).find(s => s.key === 'india')!.points.slice(-4)
      const w = WIDTH[width]
      const line = embed(renderLine(chart, width).html, 0, 0, w)
      return frame(width, line.height + 80, chart.title, svg`${line.el}
        <g transform="translate(0 ${line.height + 20})" font-size="${width === 'narrow' ? 14 : 16}" fill="var(--ink)">
          <text y="21">Credits added</text><text y="43">Annual growth</text>
          ${points.slice(1).map((p, i) => {
            const prior = points[i]!.y!
            const gain = p.y! - prior
            return svg`<g transform="translate(${w - 2 - (2 - i) * (w - 119) / 3} 0)" text-anchor="end">
              <text fill="var(--slate)">${p.x}</text><text y="21">${fmt(gain, chart.format)}</text>
              <text y="43">${fmt(100 * gain / prior, { unit: '%', decimals: 1 })}</text></g>`
          })}
        </g>`)
    },
  },
  '156': {
    question: 'How much did the turnout gap between women and men narrow?',
    decision: 'Keep all three series but break the total after the two valid-vote observations and before the 2024 figure excluding post. Name MoSPI because its 1971 gap is absent from ECI’s atlas.',
    lookup: 'In 1962, turnout was 46.6% for women and 62.0% for men.',
    title: 'Women’s Lok Sabha turnout overtook men’s in 2019 and stayed ahead in 2024',
    subtitle: 'MoSPI puts women 15.4 percentage points behind men in 1962 and 0.2 points ahead in both 2019 and 2024.',
    note: 'The 1952 and 1957 totals count valid votes only. Unlike 2019, the 2024 total excludes postal ballots. Including them raises turnout to 66.10%.',
  },
  '157': {
    question: 'How much larger was the electorate in 2024 than at the first general election?',
    decision: 'Compare endpoints and label 2019. ECI’s 1991–92 total less Punjab’s deferred poll gives 498.4 million after rounding, so the apparent dip does not establish a fall in registrations.',
    lookup: 'The electoral roll grew from 911.9 million in 2019 to 978 million in 2024.',
    callouts: [{ series: 'total', x: '2019' }],
    title: 'India’s Lok Sabha electorate grew more than fivefold from 1951–52 to 2024',
    subtitle: 'Registered electors, not votes cast, at each general election.',
  },
  '158': {
    question: 'Did more women win seats when more stood in 2024?',
    decision: 'Label the last three elections, where MoSPI and ECI agree. Separate scales keep the four-seat decline visible. Flag earlier differences rather than replacing MoSPI’s observations.',
    lookup: 'Women won more seats in 2024 than in 2014.',
    title: 'In 2024, 74 more women stood for the Lok Sabha than in 2019, but four fewer won',
    subtitle: 'The two panels use different scales for candidates and winners, 1957–2024.',
    note: 'MoSPI gives no split for 1951–52. Its early figures differ from ECI’s atlas: 27 women elected in 1957 rather than 22, and 52 in 1999 rather than 49. Surat had no contest in 2024.',
    callouts: [
      { series: 'candidates', x: '2024', label: '2014: 668 · 2019: 726 · 2024: 800' },
      { series: 'elected', x: '2024', label: '2014: 62 · 2019: 78 · 2024: 74' },
    ],
  },
  '167': {
    question: 'When did the recorded rate peak, and what was the last rate before the law changed?',
    decision: 'Label the peak and 2023 on the total, retaining the two components and all three breaks. The 2024 definition excludes some offences counted in 2023.',
    lookup: 'The total rose from 422.2 in 2022 to 448.3 per lakh in 2023.',
    title: 'India’s highest recorded crime rate from 2015 to 2024 was in 2020',
    callouts: [
      { series: 'ipc-bns-sll-2020-2023', x: '2020', label: '487.8' },
      { series: 'ipc-bns-sll-2020-2023', x: '2023', label: '2023: 448.3' },
    ],
  },
  '171': {
    question: 'Did the fall from peak occupancy bring prisons back within capacity?',
    decision: 'Mark the peak against the final level. Separate panels avoid treating capacity and the number of prisoners as the same denominator.',
    lookup: 'Undertrials made up 72.5% of prisoners in 2024.',
    title: 'India’s prisons held 112 people per 100 places in 2024, down from 131 in 2022',
    subtitle: 'Prisoners as a share of capacity and undertrials as a share of prisoners, 2014 to 2024.',
    note: 'Counts are for 31 December each year.',
    callouts: [{ series: 'occupancy', x: '2022' }, { series: 'undertrials', x: '2024' }],
  },
  '174': {
    question: 'Which courts saw faster growth in pending cases?',
    decision: 'Label growth rather than comparing heights on separate scales. Keep the years in LS 3295: the dated High Court totals in LS 2362 differ in all three overlapping years.',
    lookup: 'Both backlogs increased in each of the four intervals.',
    title: 'Pending cases rose 16% in India’s district and subordinate courts and 9% in High Courts',
    subtitle: 'Cases pending in each year from 2021 to 2025, on separate scales.',
    callouts: [
      { series: 'district', x: '2025-12-31', label: '+16.1% since 2021' },
      { series: 'high', x: '2025-12-31', label: '+8.9% since 2021' },
    ],
  },
  '183': {
    question: 'How much of the estimated increase in defence spending went to capital outlay?',
    decision: 'Keep all 40 stacks and label both contributions. Capital accounts for 49.8% of the rise, not of spending (38.4%). Excluding Demand 30 would cut the contribution to 31.2%.',
    lookup: 'Revenue spending still exceeds capital outlay in the 2026–27 budget.',
    title: 'Capital outlay made up nearly half the estimated rise in India’s defence spending in 2025–26',
    subtitle: 'RBI counts spending at current prices, excluding defence pensions and civil spending.',
    note: 'The 2025–26 revised estimate (RE) includes ₹31,631 crore of defence capital under Economic Affairs, outside the Ministry of Defence. The 2026–27 budget estimate (BE) includes ₹9,800 crore under the same heading.',
    plot: defenceGains,
  },
  '184': {
    question: 'How far did defence’s share of central spending fall before the estimated rebound?',
    decision: 'Compare accounts with accounts, then distinguish the estimated rebound from the long fall. The 2026–27 budget share is below the preceding revised estimate.',
    lookup: 'The share fell to a low of 9.52% in 2022–23.',
    title: 'Defence’s share of India’s central spending fell from 17.5% in 1987–88 to 9.7% in 2024–25',
    subtitle: 'RBI’s defence figures exclude pensions and the ministry’s civil spending.',
    note: 'Accounts end in 2024–25. The dashed line shows the revised estimate (RE) for 2025–26 and the budget estimate (BE) for 2026–27.',
    callouts: [{ series: 'share', x: '1987-88' }, { series: 'share', x: '2024-25', label: '2024–25: 9.69%' },
      { series: 'share', x: '2022-23' }, { series: 'share', x: '2025-26', label: '2025–26 RE: 11.44%' }],
  },
  '186': {
    question: 'Which exporters accounted for most of the last year’s increase?',
    decision: 'Show both gains above the ten annual totals. The moving baseline hides the private sector gain. The public sector contributed 85.7% of growth but accounted for 54.8% of exports.',
    lookup: 'Private exports also grew in 2025–26, by ₹2,120 crore.',
    title: 'State-owned firms accounted for 86% of the rise in India’s defence exports in 2025–26',
    subtitle: 'Annual defence exports at current prices, 2016–17 to 2025–26.',
    note: 'These PIB releases give no breakdown by exporter before 2023–24.',
    plot: defenceGains,
  },
  '193': {
    question: 'Did road deaths fall as accidents fell from their 2015 peak?',
    decision: 'Mark the same year in both panels. A common scale would compress the dip in deaths. The comparison starts at the accident peak, not the 2020 low.',
    lookup: 'Both police counts fell in 2020 and rose in 2021.',
    title: 'India recorded 4% fewer road crashes in 2024 than in 2015, but 21% more deaths',
    subtitle: 'Police counts of road accidents and deaths, 1970 to 2024, on separate scales.',
    note: 'Police count deaths within 30 days and may miss some. Before 1995, only 1970, 1980 and 1990 are available.',
    callouts: [{ series: 'accidents', x: '2015' }, { series: 'deaths', x: '2015' }],
  },
  '194': {
    question: 'How did deaths per lakh people change around the lockdown year?',
    decision: 'Keep early dates as dots. Break the path at the first documented use of the Registrar General’s population projections, rather than assuming a common population series.',
    lookup: 'The rate fell from 12.1 in 2019 to 10.4 in 2020. The reported 2024 rate was 12.6 per lakh.',
    title: 'India recorded 12.6 road deaths per lakh people in 2024, up from 10.4 in 2020',
    subtitle: 'Police count deaths within 30 days of a crash. The rate is per lakh residents, not per journey.',
    plot(chart, width) {
      if (chart.kind !== 'line') throw new Error(chart.slug)
      const rate = chart.series[0]!
      const years = seriesOf(chart)[0]!.points.map(p => p.x)
      const series = ['rate', 'projected-base'].map((key, i) => ({ ...rate, key,
        where: { ...rate.where, period: years.filter(year => i ? +year >= 2021 : +year < 2021) },
      }))
      return renderLine({ ...chart, series, breaks: [{ x: '2021', label: '2021: projected population' }],
        callouts: [{ series: 'rate', x: '2020', label: '2020: 10.4' }, { series: 'rate', x: '2019', label: '2019: 12.1' }],
      }, width)
    },
  },
  '205': {
    question: 'How did the provisional monsoon shortfall compare with the preceding decade?',
    decision: 'The largest shortfall in 2016–25 was 7.4%. Avoid ranking 2026 against 2015, when the shortfall was just 0.1 point larger.',
    lookup: 'The largest shortfall in the series was 22.3% in 1972.',
    title: 'India’s 2026 monsoon was drier than any in the preceding decade',
    subtitle: 'June–September rainfall above or below IMD’s 1971–2020 normal of 868.6 mm. Shading marks 2016–25.',
    note: 'The 2026 figure is provisional.',
    plot(chart, width) {
      if (chart.kind !== 'columns') throw new Error(chart.slug)
      // The two recent trough labels share the same horizontal space on phones.
      const y = width === 'narrow' ? { ...chart.y, min: -40 } : chart.y
      return renderColumns({ ...chart, y, spans: [{ from: '2016', to: '2025', label: '' }] }, width)
    },
    callouts: [
      { series: 'india', x: '2018', label: '2018: −7.4%' },
      { series: 'india', x: '2026', label: '2026: −12.6%' },
      { series: 'india', x: '1972', label: '1972: −22.3%' },
    ],
  },
  '208': {
    question: 'Did the dip in 2020 interrupt the run of warmer years?',
    decision: 'Shade the run from 2015 and label its smallest positive departure. A ranking of the warmest years would lose the sequence.',
    lookup: 'The warmest year was 2024.',
    title: 'India was warmer than average for 11 years in a row, from 2015 to 2025',
    subtitle: 'Annual mean air temperature over land relative to the 1991–2020 average (°C), 1901 to 2025.',
    callouts: [{ series: 'anomaly', x: '2024', label: '2024 · Warmest' }, { series: 'anomaly', x: '2020' }],
    plot(chart, width) {
      if (chart.kind !== 'line') throw new Error(chart.slug)
      return renderLine({ ...chart, spans: [{ from: '2015', to: '2025', label: '2015–25' }], callouts: chart.callouts?.filter(c => c.x !== '2016') }, width)
    },
  },
  '209': {
    question: 'Which part of 2025 was furthest above its normal temperature?',
    decision: 'Show each signed difference to two decimal places so March–May (+0.29) remains distinct from the year (+0.28). Attribute the winter record to IMD, not the five columns.',
    lookup: 'October–December was 0.10°C cooler than its 1991–2020 average.',
    title: 'IMD ranks India’s winter of 2025 as the warmest since 1901',
    subtitle: 'Air temperature over land in °C above or below the 1991–2020 average for each season and the year.',
    plot(chart, width) {
      if (chart.kind !== 'columns') throw new Error(chart.slug)
      const callouts = seriesOf(chart)[0]!.points.map(p => ({ series: 'anomaly', x: p.x, label: fmt(p.y!, { signed: true, decimals: 2 }).replace('-', '−') }))
      const plot = renderColumns({ ...chart, callouts }, width)
      if (width === 'wide') return plot
      const columns = embed(plot.html, 0, 0, WIDTH[width])
      return frame(width, columns.height + 44, chart.title, svg`${columns.el}<g font-size="14" fill="var(--slate)">
        <text y="${columns.height + 16}">Winter: Jan–Feb. Pre-monsoon: Mar–May.</text>
        <text y="${columns.height + 35}">Monsoon: Jun–Sep. Post-monsoon: Oct–Dec.</text></g>`)
    },
  },
  '211': {
    question: 'When did non-fossil sources account for more than half of installed capacity?',
    decision: 'Use CEA’s May and June 2025 monthly reports to locate the crossing between March readings. Preserve all 43 non-fossil readings, the 20 for other renewables and four coverage breaks.',
    lookup: 'In November 2026 non-fossil capacity reached 55.94%, but renewables excluding large hydro accounted for 45.21%.',
    title: 'Non-fossil sources passed half of India’s installed power capacity in June 2025',
    subtitle: 'Other renewables are part of the non-fossil total, which also includes large hydro and nuclear power.',
    note: 'CEA changed sources in 1998 and 2006, revised renewable totals in 2014 and included off-grid power by March 2022. It excluded plants on long outages in April 2025 and August 2026. Capacity is not generation.',
    plot(chart, width) {
      if (chart.kind !== 'line') throw new Error(chart.slug)
      const w = WIDTH[width]
      const history = embed(renderLine({ ...chart, format: { unit: '%', decimals: 2 },
        refs: [{ y: 50, label: 'Half', align: 'start' }],
      }, width).html, 0, 80, w)
      const series = seriesOf(chart).find(s => s.key === 'non-fossil')!
      // CEA Installed Capacity, page 1, All India totals in MW. These two
      // monthly checks sit outside the March/November historical series.
      const recent = [
        ['Mar 2025', series.points.find(p => p.x === '2025-03-31')!.y!],
        ['May 2025', 100 * (8780 + 226750.76) / 475590.38],
        ['Jun 2025', 100 * (8780 + 233999.20) / 484818.82],
        ['Mar 2026', series.points.find(p => p.x === '2026-03-31')!.y!],
        ['Nov 2026', series.points.find(p => p.x === '2026-11-30')!.y!],
      ] as const
      return frame(width, 80 + history.height, chart.title, svg`<g font-size="${width === 'narrow' ? 14 : 16}" fill="var(--ink)">
        <text y="15" font-weight="600">Non-fossil share · CEA monthly reports</text>
        ${recent.map(([month, share], i) => svg`<g text-anchor="middle" transform="translate(${(i + 0.5) * w / recent.length} 0)" font-weight="${i === 1 || i === 2 ? 600 : 400}">
          <text y="39">${month}</text><text y="59">${share.toFixed(2)}%</text></g>`)}
      </g>${history.el}`)
    },
  },
  '215': {
    question: 'How did the two largest reported population shares change between censuses?',
    decision: 'Use rounded census shares rather than hundredths of a point of change. Coverage differed, but the direction for both groups holds with 1961 or 1971 as the starting year.',
    lookup: 'Christians accounted for 2.30% of the population in 2011.',
    title: 'Religion in India’s censuses, 1951–2011',
    subtitle: 'Shares of people covered by each census in India, 1951 to 2011, on separate scales.',
    note: 'In 1951 the Census omitted Jammu and Kashmir and several other areas. It combined other religions and unstated religion as “Others”. It excluded Sikkim in 1961 and 1971, and Arunachal Pradesh in 1961. In 1981 it omitted Assam and mostly used the household head’s religion. In 1991 it omitted Jammu and Kashmir and 33 Maharashtra villages, and in 2001 three Manipur subdivisions.',
    callouts: [
      { series: 'religion-0-early', x: '1951', label: '84.98%' },
      { series: 'religion-1-early', x: '1951', label: '9.91%' },
    ],
  },
  '219': {
    question: 'How close did registrations come to the earlier peak after the 2020 closure?',
    decision: 'Mark the peak and partial closure. The Board’s 2023–24 report ends in 2023. Its later web totals reverse the recovery, so distinguish them from the 38 report years rather than splicing them onto the line.',
    lookup: 'Registrations rose each year from 2020 to 2023.',
    title: 'Vaishno Devi registrations in 2023 were 9% below their 2012 peak',
    subtitle: 'Annual registrations in Jammu and Kashmir through 2023, the last year in the Shrine Board’s 2023–24 report.',
    note: 'The shrine closed from 18 March to 16 August 2020. The Board’s separate web figures, not plotted, fell to 9.48 million in 2024 and 6.98 million in 2025.',
    callouts: [{ series: 'pilgrims', x: '2012' }],
  },
  '220': {
    question: 'How far did attendance recover after the Amarnath yatra resumed?',
    decision: 'Label the first year back and the earlier peak. A continuous line through 2020 and 2021 would imply visits when the yatra was not held.',
    lookup: 'The 2024 count was still below the 2011 peak.',
    title: 'Amarnath pilgrim numbers rose 40% from 2022 to 2024',
    subtitle: 'Annual visitors to the Amarnath cave in Jammu and Kashmir, 1995 to 2024.',
    note: 'The yatra was cancelled in 2020 and 2021 because of COVID-19. The J&K Digest reports visits to the nearest thousand.',
    callouts: [{ series: 'yatris', x: '2011' }, { series: 'yatris', x: '2022' }],
  },
  '221': {
    question: 'How did the committee’s pilgrim count change after 2024?',
    decision: 'Keep both 2006 events and the cancellations. Align the latest counts with quotas above the bars so the gap marker does not cross the labels. The 17,500 decline almost matches the quota cut of 17,502. Counts rose by 42 in the last year.',
    lookup: 'The committee sent 122,422 pilgrims in 2025.',
    title: 'The Haj Committee of India sent 17,500 fewer pilgrims in 2026 than in 2024',
    subtitle: 'The committee’s quota fell by 17,502 places. Pilgrim counts exclude private tours and do not measure demand.',
    note: 'The two Hajs in 2006 drew 99,660 and 108,816 committee pilgrims. COVID-19 halted committee trips in 2020 and 2021. Snapshot: 30 Nov 2026, 22:34 IST.',
    plot(chart, width) {
      if (chart.kind !== 'columns') throw new Error(chart.slug)
      const w = WIDTH[width]
      const history = embed(renderColumns(chart, width).html, 0, 80, w)
      const series = seriesOf(chart)
      return frame(width, 80 + history.height, chart.title, svg`
        <g font-size="${width === 'wide' ? 16 : 14}" fill="var(--ink)">
          ${['Haj', ...series.map(s => s.label)].map((name, i) => svg`<text y="${16 + i * 22}">${name}</text>`)}
          ${['2024', '2025', '2026'].map((year, i) => svg`<g transform="translate(${(i + 2) * w / 4 - 2} 0)" text-anchor="end">
            <text y="16" font-weight="600">${year}</text>
            ${series.map((s, j) => {
              const count = formatNumber(s.points.find(p => p.x === year)!.y!, { scale: 'none' })
              return svg`<text y="${38 + j * 22}"${attr('data-alt', count.alt)}>${count.text}</text>`
            })}
          </g>`)}
        </g>${history.el}`)
    },
  },
}
