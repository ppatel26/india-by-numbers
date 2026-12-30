import { fmt } from '~/lib/format'
import { embed, svg } from '~/lib/markup'
import { fillVar } from '~/lib/tokens'
import { frame, WIDTH, tipAttr } from './axes'
import { renderBars } from './bars'
import { countryLines, researchHistory } from './chronology'
import type { Decision } from './decision'
import { renderDots } from './dots'
import { drawn } from './model'

export const groups: Record<string, Decision> = {
  '112': {
    question: 'How much did Nagaland close the gap with India in births at health facilities?',
    decision: 'Rank by change and keep both shares on the same scale. Nagaland had the largest gain but still the lowest share. Exclude Manipur from changes, not from the earlier survey.',
    lookup: 'Chandigarh’s share fell by 1.1 percentage points.',
    title: 'In Nagaland, the estimated share of births in health facilities rose from 45.7% to 62.2%',
    subtitle: 'Each survey covers all births in the previous five years.',
  },
  '116': {
    question: 'How did tobacco use among women in Mizoram compare with India?',
    decision: 'Mark both rows and give the latest estimates in the title. A ranking for women alone would lose the comparison with men and the earlier survey.',
    lookup: 'Tripura’s estimate for women was 47.7% in 2023–24, below Mizoram’s.',
    title: 'Tobacco use in Mizoram in 2023–24: about seven times India’s rate for women, twice for men',
    subtitle: 'Share of women and men aged 15 and over who used any tobacco, 2019–21 and 2023–24.',
    note: 'The 2023–24 survey excluded Manipur. Small differences may reflect sampling error. State margins are not shown.',
    focus: ['mizoram', 'india'],
  },
  '119': {
    question: 'What share of the population had each type of disability?',
    decision: 'Keep three bars per type on the same scale. The categories overlap, so cannot be stacked. Restore the asterisk on Other from NSS Statement 4.',
    lookup: 'Movement disability affected 1.4% of all people, compared with 0.3% for hearing disability.',
    note: 'People with multiple disabilities count in each relevant category. * Some women reported “Other”, but their share rounded to 0.0%.',
    plot(chart, width) {
      if (chart.kind !== 'bars') throw new Error(chart.slug)
      return renderBars({ ...chart, labels: { ...chart.labels, other: 'Other*' },
        series: chart.series.map(s => s.key === 'all' ? { ...s, label: 'All people' } : s) }, width)
    },
  },
  '120': {
    question: 'What share of people with disabilities received no aid from government or other organisations?',
    decision: 'Keep the three-part stacks and print each share above its bar. The 1.8% segment cannot hold a label, and separate bars would lose the whole.',
    lookup: '77.8% of women and 75.4% of men received no such aid.',
    title: 'In India, 76.4% of people with disabilities received no aid from government or other organisations',
    subtitle: 'The survey asked 106,894 people with disabilities about their main source of aid.',
    note: 'People who received help from several sources named the most important one. Rounding can affect totals.',
    plot(chart, width) {
      if (chart.kind !== 'bars' || !chart.order) throw new Error(chart.slug)
      const w = WIDTH[width]
      const series = drawn(chart)
      const labels = ['Government', 'Other organisations', 'No aid']
      const end = width === 'narrow' ? [149, 287, w - 2] : [320, 606, w - 2]
      const rows = chart.order.map((key, i) => {
        const name = key === 'person' ? 'All' : chart.labels![key]!
        const values = series.map(s => s.points.find(p => p.x === key)!.y!)
        const tip = () => [name, ...values.map((v, j) => `${labels[j]}: ${fmt(v, chart.format)}`)].join('\n')
        let x = 0
        return svg`<g class="row" transform="translate(0 ${28 + i * 56})" font-weight="${i ? 400 : 600}"${tipAttr(tip)}>
          <text y="17">${name}</text>
          ${values.map((v, j) => {
            const start = x
            x += v * (w - 2) / 100
            const fill = fillVar(series[j]!.color)
            return svg`<rect x="${end[j]! - (v < 10 ? 45 : 54)}" y="8" width="9" height="9" fill="${fill}"/>
              <text x="${end[j]}" y="17" text-anchor="end">${fmt(v, chart.format)}</text>
              <rect x="${start}" y="25" width="${x - start}" height="16" fill="${fill}"/>`
          })}</g>`
      })
      return frame(width, 28 + rows.length * 56, chart.title, svg`<g font-size="${width === 'narrow' ? 14 : 16}" fill="var(--ink)">
        ${labels.map((label, i) => svg`<text x="${end[i]}" y="17" font-weight="600" text-anchor="end">${label}</text>`)}
        <path d="M0 24H${w}" stroke="var(--rule)"/>${rows}</g>`)
    },
  },
  '126': {
    question: 'How did Nagaland’s registrations compare with estimates of births and deaths?',
    decision: 'Label India and Nagaland directly. Nagaland registered 61,219 births against 30,031 estimated (203.9% before the cap); Statement 27 gives 57,670 registrations over a year late. A gap bar would treat the cap as exact.',
    lookup: 'Arunachal Pradesh registered 43.7% of estimated deaths, more than Nagaland but less than half.',
    title: 'Nagaland registered 26.8% of estimated deaths but more births than estimated',
    subtitle: 'Registered births and deaths as a share of each estimated total, 2024.',
    note: 'ORGI caps states and UTs at 100%, not India. Registrations count births and deaths where they happened. Estimates count them where people lived. In Nagaland, 94.2% of birth registrations came more than a year after birth (CRS Statement 27), so this is not coverage of babies born in 2024.',
    focus: ['india', 'nagaland'],
  },
  '127': {
    question: 'How did India’s life expectancy change around 2021 compared with other countries?',
    decision: 'Draw all eight annual series on common axes. Put India in heavier ink on top, mark its 2021 dip and separate close labels without moving the endpoints.',
    lookup: 'India ended above Indonesia (71.1 years) and Nepal (70.4), but below the world average of 73.3 in 2023.',
    title: 'In 2023, India’s estimated life expectancy was 1.3 years below the world average',
    subtitle: 'Life expectancy at birth, in years. UN country estimates and World Bank global average.',
    alternative: '1990 vs 2023',
    plot: countryLines,
  },
  '139': {
    question: 'How did college enrolment ratios in Tamil Nadu and Bihar compare for each sex?',
    decision: 'Compare two large states rather than territories where incoming students can inflate ratios. The ratios differ by a factor of 2.8 for women and 3.1 for men.',
    lookup: 'Kerala’s enrolment ratio was 49.1 for women and 33.7 for men.',
    title: 'For both women and men, Tamil Nadu’s college enrolment ratio was about triple Bihar’s',
    subtitle: 'Students of any age per 100 residents aged 18 to 23 of the same sex, 2023–24.',
    note: 'Students count where they study, even if they come from another state.',
    focus: ['tamil-nadu', 'bihar'],
  },
  '142': {
    question: 'How far apart were the 2025 literacy estimates for Kerala and Bihar?',
    decision: 'Compare 95.6% with 73.1% within the survey, a gap of 22.5 percentage points. Keep the Census rings but remove the connecting lines: the methods and some boundaries differ.',
    lookup: 'Telangana: 74.6% in the 2025 survey and no separate 2011 Census rate.',
    title: 'The 2025 survey put literacy at 95.6% in Kerala and 73.1% in Bihar',
    subtitle: 'Share of people aged 7 and over who could read and write.',
    note: 'The survey and Census used different methods. In 2011 Andhra Pradesh included Telangana and Jammu and Kashmir included Ladakh.',
    focus: ['kerala', 'bihar', 'telangana', 'ladakh'],
    plot(chart, width, social) {
      if (chart.kind !== 'dots') throw new Error(chart.slug)
      const order = social ? ['india', 'kerala', 'bihar'] : undefined
      return renderDots(social ? { ...chart, order, focus: order } : chart, width)
    },
  },
  '153': {
    question: 'When did China overtake India in the share of GDP spent on research?',
    decision: 'Keep India in ink over China in teal and the dashed world average. Show the small signed gaps around the crossing. Indonesia and Sri Lanka keep each survey observation without lines over missing years.',
    lookup: 'India’s share reached 0.86% in 2008. Indonesia spent 0.28% in 2020.',
    title: 'China overtook India in R&D spending as a share of GDP in 1999',
    subtitle: 'Domestic research and development spending, as a percentage of each economy’s GDP.',
    note: 'Bangladesh, Nepal and Pakistan lack 2020 figures. Gaps mark missing years.',
    alternative: '2000 vs 2020',
    plot: researchHistory,
  },
  '154': {
    question: 'Did India close the gap in researchers per million people?',
    decision: 'Keep all five series on one scale, with black dots for India and grey squares for the world. Separate observations preserve irregular survey intervals. Compare both the shortfall and the ratio for all six matched years.',
    lookup: 'India reached 16.4% of the world rate in 2018, then slipped to 15.7% in 2020. China remained below the world average in 2020.',
    title: 'From 2000 to 2020, India’s researchers per million more than doubled, but the gap with the world average widened',
    subtitle: 'Full-time equivalents per million people. Each dot marks a survey year.',
    alternative: '2000 vs 2020',
    plot: researchHistory,
  },
  '163': {
    question: 'Where did one party win more than half the elected seats?',
    decision: 'Reserve orange for the BJP, even where it fell short. Label the other parties in grey so a repeated colour does not link unrelated parties across assemblies.',
    lookup: 'In Bihar the BJP finished just ahead of JD(U), well short of a majority. Its 208 of 294 in West Bengal were 70.7%. TVK won 108 of 234 in Tamil Nadu (46.2%).',
    title: 'The BJP won majorities in Delhi, Assam and West Bengal',
    subtitle: 'Share of elected assembly seats won by each party in seven elections, 2025 and 2026.',
    focus: ['BJP'],
    colors: { BJP: 's8' },
  },
  '180': {
    question: 'How many registered human rights cases concerned deaths in custody or encounter killings?',
    decision: 'Mark the two categories and give their sum. Unlike a dot per case, the bars also show the zero for illegal detention.',
    lookup: 'NCRB recorded one extortion case and none for illegal detention in this category.',
    title: '10 of 13 cases concerned deaths in custody or encounter killings',
    subtitle: 'Human rights cases registered against state police personnel in India, 2024.',
    note: 'NCRB counts cases, not deaths or convictions. It gives no state breakdown for this category.',
    focus: ['deaths-in-custody', 'encounter-killing'],
  },
  '196': {
    question: 'How many drivers and passengers died without each safety device?',
    decision: 'Give each count a baseline and label. The passenger count nearly matches the driver count for seat belts, a split that did not fit inside the shorter stack on phones.',
    lookup: 'No seat belt: 7,489 drivers and 6,977 passengers, 14,466 in all.',
    plot(chart, width) {
      if (chart.kind !== 'bars' || !chart.order) throw new Error(chart.slug)
      const series = drawn(chart)
      const labels = Object.fromEntries(chart.order.map(k => {
        const total = series.reduce((sum, s) => sum + s.points.find(p => p.x === k)!.y!, 0)
        return [k, `${chart.labels![k]}: ${fmt(total, chart.format)} total`]
      }))
      return renderBars({ ...chart, labels, stacked: false }, width)
    },
  },
  '197': {
    question: 'How common was walking to work in rural and urban India?',
    decision: 'Mark the pair with the largest rural and urban difference, 23.1 percentage points. A dot for each gap would hide the shares themselves.',
    lookup: 'Two-wheelers accounted for over half of urban commuters but less than half of rural commuters.',
    title: '36.6% of rural commuters walked to work, compared with 13.5% of urban commuters',
    subtitle: 'Main travel mode for workers aged 15 and over going at least 1 km to work in India, 2025–26.',
    focus: ['walk'],
  },
  '199': {
    question: 'How did walking compare with taking a bus to school or college?',
    decision: 'Mark both modes. The paired bars show each share, while a winner-only dot plot would overstate the small and uncertain urban lead for buses.',
    lookup: 'A larger share of rural students cycled than took a two-wheeler.',
    title: 'In rural India, 40.5% of students walked to class and 27.5% took a bus',
    subtitle: 'Main travel mode for students aged 6 and over going at least 1 km to school or college, 2025–26.',
    note: 'The urban gap between bus use and walking is smaller than either estimate’s standard error. The main mode covered the longest distance. Water and air are omitted.',
    focus: ['walk', 'bus'],
  },
  '200': {
    question: 'Which modes covered the longest distance on overnight trips?',
    decision: 'Keep household shares side by side rather than stacking overlapping groups. Table 7 counts one primary mode per trip. Rural walking sets the omitted maximum at 0.4%.',
    lookup: 'Inter-city rail was a main mode for 14.0% of rural and 22.7% of urban households making overnight trips.',
    title: 'Buses were the most common main transport for rural and urban households on overnight trips',
    subtitle: 'Main modes used by households that completed a domestic overnight trip in the previous 28 travel days.',
    note: 'The National Household Travel Survey counts only the mode covering the longest distance on each trip. Households can count under several modes across trips. Trips covered at least 50 km and lasted over 24 hours. Each omitted mode accounted for at most 0.4%.',
    focus: ['bus'],
  },
  '203': {
    question: 'How much more did an overnight health trip cost for urban households?',
    decision: 'Compare health trips within the 365-day group. Round the gap because the published spending errors cover all four purposes together.',
    lookup: 'Shopping trips also cost more on average for urban households than for rural households.',
    title: 'Overnight health trips cost about ₹12,000 more for urban than rural households',
    subtitle: 'Average spending in rupees per overnight trip in India, by main purpose, 2025–26.',
    note: 'Spending covers the whole trip, whoever paid. The survey covered 365 days for holidays, pilgrimages, health and shopping, and 30 days for other purposes.',
    focus: ['health-medical-365-days'],
  },
  '207': {
    question: 'Did every rainfall shortfall count as deficient?',
    decision: 'Keep the 30 September Special Daily Weather Report intact. Highlight Telangana (−18%) and Tamil Nadu, Puducherry & Karaikal (−20%) around the threshold. The Pune monthly archive disagrees for Odisha.',
    lookup: 'Odisha was the only subdivision with excess rain (+29%). India was 13% below normal.',
    title: '28 of 36 subdivisions got less rain than usual, but IMD classed only 17 as deficient',
    subtitle: 'Monsoon rainfall as a percentage above or below normal, June to September 2026.',
    note: 'IMD’s Special Daily Weather Report of 30 September 2026 rounds India’s shortfall from 12.6% to 13%. Subdivisions differ from states.',
    focus: ['Telangana', 'Tamil Nadu, Puducherry & Karaikal'],
    plot(chart, width) {
      if (chart.kind !== 'dots') throw new Error(chart.slug)
      const series = drawn(chart)
      const deficient = series.find(s => s.key === 'deficient')!.points.length
      const normal = series.find(s => s.key === 'normal')!.points.filter(p => p.y! < 0).length
      const refs = [{ value: -20, label: '−20% threshold' }, ...chart.refs!]
      const labels: Record<string, string> = { excess: 'Excess: Odisha only', deficient: 'Deficient: 20–59% below normal' }
      const legend = chart.series.map(s => ({ ...s, label: labels[s.key] ?? s.label }))
      const dots = embed(renderDots({ ...chart, series: legend, refs }, width).html, 0, 30, WIDTH[width])
      return frame(width, 30 + dots.height, chart.title, svg`<text y="16" font-size="${width === 'wide' ? 16 : 14}" font-weight="600" fill="var(--ink)">Below normal: ${deficient} deficient + ${normal} in normal range</text>${dots.el}`)
    },
  },
  '217': {
    question: 'Where did the number of places of worship per lakh people change most?',
    decision: 'Keep the paired dots and signed differences for all 33 paired areas. India’s 2001 numerator includes Manipur but its denominator omits three subdivisions. Keep Manipur’s 2011 dot without inventing a 2001 rate.',
    lookup: 'Himachal Pradesh gained 120.03 places of worship per lakh people. Manipur has only a 2011 rate.',
    title: 'Places of worship per lakh people rose most in Assam and fell most in Tripura',
    subtitle: 'Change is the 2011 rate minus the 2001 rate for places used only for worship.',
  },
  '218': {
    question: 'How common were religious trips compared with holidays in rural and urban India?',
    decision: 'Mark the two purposes on one scale. A dot for the difference alone would hide how much more common holidays were in urban areas.',
    lookup: 'Health trips outnumbered holidays in rural areas but not in urban areas.',
    title: 'In rural India, estimated overnight trips for religion outnumbered holidays nearly four to one',
    subtitle: 'Overnight trips ending in the 365 days before each interview, per 100 households by main purpose, 2025–26.',
    focus: ['pilgrimage-religious', 'holidaying-leisure-recreation'],
  },
  '222': {
    question: 'Which Census language groups account for the most people by reported mother tongue?',
    decision: 'Keep all 15 ranked bars. The Hindi group includes Bhojpuri and other responses, so the group share is not the share who answered Hindi.',
    lookup: 'Bengali ranks second at 8.03%, ahead of Marathi at 6.86%.',
  },
  '223': {
    question: 'How close were the Hindu and Christian shares of Manipur’s population?',
    decision: 'Keep all eight groups in key order with Manipur’s 41.39% and 41.29% labelled. Name both groups above the narrower Arunachal Pradesh stack so the comparison survives without colour.',
    lookup: 'In Arunachal Pradesh the Christian share (30.26%) was slightly larger than the Hindu share (29.04%).',
    title: 'Hindus and Christians each made up about 41% of Manipur’s population',
    subtitle: 'Population shares by reported religion, 2011 Census, ranked by Hindu share.',
    focus: ['manipur'],
    plot(chart, width) {
      if (chart.kind !== 'bars') throw new Error(chart.slug)
      return renderBars(width === 'wide' ? chart : { ...chart, labels: {
        ...chart.labels, 'arunachal-pradesh': 'Arunachal Pradesh · Hindu 29.04% · Christian 30.26%',
      } }, width)
    },
  },
}
