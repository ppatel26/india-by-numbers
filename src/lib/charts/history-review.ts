import type { Decision } from './decision'
import { renderColumns } from './columns'
import { renderLine } from './line'

const cropNote = 'The 2024–25 figures may change. Source: Agricultural Statistics at a Glance 2024-25, Department of Agriculture and Farmers Welfare, Government of India (desagri.gov.in). Reproduced with its permission.'
const surveyYears = 'Dashes and 2025 dots show calendar years, not July–June rounds. The sample design changed in 2025.'

export const history: Record<string, Decision> = {
  '006': {
    question: 'How long have survey estimates of fertility been below replacement level?',
    decision: 'Mark the first of five consecutive SRS estimates below 2.1. Do not count the dashed UN projections as survey years.',
    lookup: 'The UN projects 1.93 children per woman in 2026.',
    title: 'India’s estimated fertility rate stayed below replacement level from 2020 to 2024',
    subtitle: 'Children per woman at each year’s birth rates, with replacement at 2.1.',
    note: 'The SRS survey covers 1971–2024. The UN estimates earlier rates and projects 2025–26.',
    callouts: [{ series: 'fertility_rate-srs', x: '2020', label: '2.0 in 2020' }],
  },
  '009': {
    question: 'By how much did births outnumber deaths at either end of the survey?',
    decision: 'Label the difference on the birth line at both survey dates. A line for the gap alone would hide the fall in the death rate and the spike in 2021.',
    lookup: 'The UN projects 15.6 births and 6.7 deaths per 1,000 people in 2026.',
    title: 'Births exceeded deaths by 22 per 1,000 in 1971 and 11.9 in 2024',
    subtitle: 'Annual live births and deaths per 1,000 people in India.',
    note: 'The SRS survey covers 1971–2024. The UN estimates earlier rates and projects 2025–26.',
    callouts: [
      { series: 'birth_rate-srs', x: '1971', label: '1971 gap: 22' },
      { series: 'birth_rate-srs', x: '2024', label: '2024 gap: 11.9' },
    ],
  },
  '012': {
    question: 'How did the sex ratio at birth change after the 2014 survey redesign?',
    decision: 'Compare non-overlapping periods entirely after the last sample change. The earlier low of 880 straddles the 2004 redesign.',
    lookup: 'The survey estimated 907 girls per 1,000 boys in 2018–20.',
    title: 'India’s estimated sex ratio at birth rose from 896 in 2015–17 to 918 in 2022–24',
    subtitle: 'Girls born per 1,000 boys, from annual UN estimates and three-year SRS averages.',
    note: 'SRS periods overlap by two years and sit at their middle year. The survey sample changed in 2004 and 2014.',
    callouts: [{ series: 'srs', x: '2016' }, { series: 'srs', x: '2019' }],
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
    question: 'How much larger is the 2036 projection than the last census count?',
    decision: 'Keep headcounts rather than average annual gains over unequal intervals. The dashed projection distinguishes estimates from the census and preserves the yearly lookup.',
    lookup: 'The next census marker is at 2027, within the projection period.',
    title: 'India’s population is projected to grow by about a quarter from 2011 to 2036',
    subtitle: 'Census counts through 2011 and projections made in 2020 for 1 March each year.',
  },
  '026': {
    question: 'How did inflation move after the January 2026 change of basket?',
    decision: 'Mark January on the new base and keep the RBI band. The ten increases are within one basket, not a comparison with December 2025.',
    lookup: 'November’s 6.17% was above the RBI’s 6% upper limit.',
    title: 'India’s inflation rate rose from 2.74% in January to 6.17% in November 2026',
    subtitle: 'Year-on-year change in consumer prices for industrial workers through 2011, then for all India.',
    note: 'Rates for June to December 2013 use the 2010 base. The CPI basket changed in January 2026. November’s rate is provisional.',
    callouts: [{ series: 'base-2024', x: '2026-01' }],
    plot(chart, width) {
      if (chart.kind !== 'line' || !chart.band) throw new Error(chart.slug)
      // Reserve shading for the RBI target. The short change of base is dated in the note.
      const series = { ...chart, spans: undefined }
      // The phone band itself marks the start of targeting. Date it in the key so
      // the adjacent change from industrial workers to all India keeps its name.
      return renderLine(width === 'wide' ? series : {
        ...series, markers: [], band: { ...chart.band, label: 'RBI target from Aug 2016: 4% (2% to 6%)' },
        breaks: chart.breaks?.map(b => b.label === 'CPI Combined' ? { ...b, label: 'All India' } : b),
      }, width)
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
    decision: 'Pair January with the October label on the division line. All nine monthly changes were increases. The food-only index uses different weights.',
    lookup: 'Transport prices rose 5.84% over the year to October.',
    title: 'Food and beverage inflation rose from 2.1% in January to 8.5% in October 2026',
    subtitle: 'Year-on-year price changes in India’s four largest CPI divisions by weight, base 2024=100.',
    note: 'The Consumer Food Price Index (CFPI) covers food only and uses different weights. October uses the provisional release.',
    callouts: [{ series: 'food', x: '2026-01' }],
  },
  '033': {
    question: 'When were rural and urban inflation furthest apart?',
    decision: 'Mark the widest gap within a six-month stretch when the urban rate exceeded the rural rate by more than two percentage points. Both indices use the 2012 base.',
    lookup: 'In November 2026 rural inflation was 6.74%, against 5.46% in urban India.',
    title: 'Urban inflation exceeded rural inflation by over two percentage points for six months in 2019',
    subtitle: 'Year-on-year price changes in India’s separate rural and urban consumer baskets, 2012 to 2026.',
    note: 'In January–May 2013, the rural index used a 2010 base and the urban index a 2012 base. Both used 2010 for the rest of 2013. April and May 2020 are missing.',
    callouts: [
      { series: 'urban-2012', x: '2019-05', label: 'May 2019: Urban 4.51%' },
      { series: 'rural-2012', x: '2019-05', label: 'Rural +1.86%' },
    ],
    plot(chart, width) {
      if (chart.kind !== 'line') throw new Error(chart.slug)
      return renderLine({ ...chart, spans: undefined }, width)
    },
  },
  '034': {
    question: 'How did the RBI’s lending rate change across policy regimes?',
    decision: 'Keep the rate history and identify the 2004 switch even when the auction label does not fit.',
    lookup: 'The fixed rate stood at 4% in May 2020.',
    note: 'The RBI replaced auctions with a fixed rate in March 2004. It became the sole policy rate in May 2011.',
  },
  '035': {
    question: 'Did the rebound in April to June 2021 restore output to its 2019 level?',
    decision: 'The two labelled columns share a GDP base. Compound the rates rather than adding them: 100 falls to 76.9, then rises to 94.3.',
    lookup: 'The new GDP base starts in Q1 of 2023–24.',
    title: 'India’s GDP in April–June 2021 was still about 6% below the same quarter in 2019',
    subtitle: 'Real GDP growth from the same quarter a year earlier. Q1 runs from April to June.',
    note: 'For every ₹100 of output in April–June 2019, India produced ₹76.90 a year later and about ₹94 in 2021.',
  },
  '036': {
    question: 'How long did India’s economy grow without a contraction?',
    decision: 'The labelled declines bracket 40 positive columns on the same GDP base. A line would make the sign of small annual changes harder to see.',
    lookup: 'Real GDP fell 5.24% in 1979–80 and 5.78% in 2020–21.',
    title: 'India’s economy shrank in 2020–21 after 40 straight years of growth',
    subtitle: 'Percentage change in real GDP from the previous financial year.',
    note: 'We derive growth through 2022–23 from GDP levels. MoSPI revised 2024–25 growth to 7.2%. The 2025–26 estimate is provisional.',
  },
  '045': {
    question: 'Did workers and establishments grow at the same pace?',
    decision: 'Compare growth across the October to September rounds: 23.2% for workers and 22.9% for establishments. Keep 2025 separate because both timing and sample design changed.',
    lookup: 'The 2025 survey estimated about 128 million workers.',
    title: 'Counts of establishments and workers both rose about 23% from 2021–22 to 2023–24',
    subtitle: 'India’s unincorporated non-farm establishments and their paid and unpaid workers, excluding construction.',
    note: 'In 2025 the survey changed its sample design and switched from October–September to calendar years.',
    callouts: [
      { series: 'workers', x: '2023-10/2024-09', label: 'Workers +23%' },
      { series: 'establishments', x: '2023-10/2024-09', label: 'Units +23%' },
    ],
  },
  '047': {
    question: 'How much did the rupee recover from its weakest day in 2026?',
    decision: 'Compare the labelled May peak with the last working-day rate. The October rise rules out a steady recovery.',
    lookup: 'A dollar cost ₹89.98 on 1 January.',
    title: 'A dollar cost ₹4.01 less on 24 December than at its peak on 20 May',
    subtitle: 'FBIL reference rate in rupees per US dollar on working days, 1 January to 24 December 2026.',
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
    title: 'Credit card payments overtook debit card payments in value in 2021 and in number in 2023',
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
    subtitle: 'Current account balance as a share of GDP at current market prices, financial years 1987–88 to 2025–26.',
    note: 'The GDP base changed in 2004–05, 2011–12 and 2022–23.',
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
    decision: 'Compare the last two values on each customs series. The deficit alone hides the US$53.8 billion rise in imports and US$4.0 billion rise in exports.',
    lookup: 'India exported US$441.7 billion of goods in 2025–26.',
    title: 'India’s goods trade deficit widened by nearly US$50 billion in 2025–26',
    subtitle: 'Customs figures for goods imports and exports in US$ billion per financial year.',
    note: 'Customs and balance of payments figures count different items. RBI marks 2024–25 as revised and 2025–26 as provisional.',
    callouts: [{ series: 'imports', x: '2024-25' }, { series: 'exports', x: '2024-25' }],
  },
  '061': {
    question: 'How much of India’s reserves did gold account for in March 2026?',
    decision: 'Compare the gold band with the full stack at one date. Its lower edge moves with foreign currency assets, so its height above zero does not measure the change in gold.',
    lookup: 'Foreign currency assets were worth US$552.3 billion in March 2026.',
    title: 'Gold made up about one-sixth of India’s foreign exchange reserves in March 2026',
    subtitle: 'Reserve Bank of India holdings on 31 March each year, in US$ billion.',
    note: 'RBI marks some early values for special drawing rights (SDRs) and the IMF reserve tranche as negligible.',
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
  '064': {
    question: 'Did equal unemployment rates mean equal labour force participation?',
    decision: 'Label the coincident 2025 unemployment dots once. Participation uses the whole age group, while unemployment uses only those in the labour force.',
    lookup: 'In 2025, the share of men working was also nearly twice the share of women working.',
    title: 'In 2025, 40% of women and 79.1% of men were in India’s labour force',
    subtitle: 'Rates for people aged 15 and over, based on work and job search in the past year (usual status).',
    note: `Only unemployment uses the labour force rather than the whole age group. ${surveyYears}`,
    callouts: [
      { series: 'lfpr-female', x: '2025', label: '40.0%' },
      { series: 'lfpr-male', x: '2025', label: '79.1%' },
      { series: 'ur-male', x: '2025', label: 'Both 3.1%' },
    ],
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
  '077': {
    question: 'How did food’s share of spending differ between rural and urban India?',
    decision: 'The rural share exceeded the urban share by about seven points in both HCES rounds. Neither sub-point annual change establishes a trend.',
    lookup: 'In 2023–24 the rural share was 47.04% and the urban share 39.68%.',
    title: 'Food took 47% of household spending in rural India and 40% in urban India in 2023–24',
    subtitle: 'Food as a percentage of monthly household consumption spending per person.',
    note: 'The recall period changed in 2009–10 and the survey design in 2022–23. Spending excludes the value of free items.',
    callouts: [{ series: 'rural-hces', x: '2022-23' }, { series: 'urban-hces', x: '2022-23' }],
  },
  '091': {
    question: 'Was the difference between the rice and wheat harvests bigger than the pulse harvest?',
    decision: 'Keep the three labelled harvests. Rice exceeded wheat by 32.24 million tonnes, more than the 25.68 million tonnes of pulses. A combined line would hide the smaller crop.',
    lookup: 'India harvested 117.94 million tonnes of wheat in 2024–25.',
    title: 'India harvested more rice than wheat and pulses combined in 2024–25',
    subtitle: 'Production in million tonnes per agricultural year, July to June.',
    note: cropNote,
  },
  '092': {
    question: 'When did wheat start yielding more per hectare than rice?',
    decision: 'Mark the first year wheat led. The full series shows that the lead persisted even when it narrowed to 21 kg per hectare in 1973–74.',
    lookup: 'In 2024–25 wheat yielded 3,595 kg per hectare, 666 more than rice.',
    title: 'Wheat has yielded more per hectare than rice every year since 1966–67',
    subtitle: 'India’s crop yields in kilograms per hectare sown, through 2024–25.',
    note: cropNote,
    callouts: [{ series: 'wheat', x: '1966-67', label: '1966–67: wheat leads by 24 kg' }],
  },
}
