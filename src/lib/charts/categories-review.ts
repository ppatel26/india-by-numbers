import { renderBars } from './bars'
import { countryLines, wheatHarvests } from './chronology'
import type { Decision } from './decision'
import { fitRow, renderDots } from './dots'
import { renderPanels } from './panels'
import { destinations } from './population-review'

export const categories: Record<string, Decision> = {
  '002': {
    question: 'How does the largest projected age group compare with children under five?',
    decision: 'Add both sexes for the headline. The pyramid shows that the same age group is largest on both sides, which a single bar would hide.',
    lookup: 'Ages 20–24 form the next largest group.',
    title: 'In India’s projection, 8.9% of people are aged 25–29 and 7.6% are under five',
    subtitle: 'Share of the total population by age and sex on 1 March 2026.',
    focus: ['25-29', '0-4'],
  },
  '003': {
    question: 'Which age group was largest in the 2011 census?',
    decision: 'Mark the peak and the base on both sides of the pyramid. Count only people who gave their age when adding the two shares.',
    lookup: 'At ages 80 and over, women outnumbered men.',
    title: 'Of those who gave their age, 11% were aged 10–14 and 9.4% were under five',
    subtitle: 'Population shares by age and sex in India’s 2011 census.',
    unit: '% of people with stated age',
    focus: ['10-14', '0-4'],
  },
  '005': {
    question: 'How did India’s youngest two age groups compare in July 1951?',
    decision: 'Keep the pyramid and identify the UN estimate so readers can distinguish it from a census count.',
    lookup: 'The UN estimated 27,801,785 boys under five and 21,149,986 aged five to nine.',
    title: 'UN estimates of India’s population by age and sex, 1951',
  },
  '007': {
    question: 'How does Bihar’s assumed fertility rate compare with India’s?',
    decision: 'Compare the two assumptions on opposite sides of the replacement line. Madhya Pradesh is only 0.02 above that benchmark.',
    lookup: 'Madhya Pradesh’s assumed rate is 2.12 births per woman.',
    title: 'Projections assume 2.64 births per woman in Bihar and 1.81 across India',
    subtitle: 'Fertility assumptions made in 2020 for 2026–30.',
    note: 'The report groups seven north-eastern states other than Assam. Only the 22 states and UTs with separate rates appear here.',
    focus: ['bihar', 'india', 'madhya-pradesh'],
  },
  '010': {
    question: 'How far apart are projected birth and death rates?',
    decision: 'Mark the widest and narrowest spans. A bar for births minus deaths would hide Tamil Nadu’s relatively high death rate.',
    lookup: 'Kerala’s projected birth rate is also above its death rate.',
    title: 'Projected births exceed deaths by 16 per 1,000 in Bihar and 1.5 in Tamil Nadu',
    subtitle: 'Average annual live births and deaths per 1,000 people in 2026–30, projected in 2020.',
    note: 'The report gives 22 states and UTs separate rates and groups the north-eastern states except Assam.',
    focus: ['bihar', 'tamil-nadu'],
  },
  '011': {
    question: 'How far apart were birth rates in Bihar and Kerala?',
    decision: 'Compare 26.8 and 11.1 births per 1,000 in two large states. Matching states on a rounded death rate would suggest unwarranted precision.',
    lookup: 'Tamil Nadu’s estimated birth rate was also less than half Bihar’s.',
    title: 'Bihar’s estimated birth rate was more than twice Kerala’s',
    subtitle: 'The 2024 SRS survey estimated live births and deaths per 1,000 people in all 36 states and UTs.',
    note: '95% confidence intervals for births per 1,000: Bihar 25.6–28.0, Kerala 10.5–11.8. Smaller states and UTs have smaller samples and less precise estimates.',
    focus: ['bihar', 'kerala', 'tamil-nadu'],
  },
  '013': {
    question: 'How far apart are the assumed sex ratios at birth?',
    decision: 'Mark both states at the upper end and Haryana at the lower end. Keep the 1,000 line for equal numbers of girls and boys.',
    lookup: 'India’s assumption of 905 girls per 1,000 boys is below equal counts, as are all 22 state and territory values.',
    title: 'Projections assume 949 girls per 1,000 boys in Kerala and Chhattisgarh, 882 in Haryana',
    subtitle: 'Sex ratios at birth for 2026 in 22 states and union territories, projected in 2020.',
    note: '',
    focus: ['india', 'kerala', 'chhattisgarh', 'haryana'],
  },
  '015': {
    question: 'Where did registered births include more girls than boys?',
    decision: 'Mark the one dot above 1,000. Limit the comparison to reporting areas and to registrations, not all births.',
    lookup: 'The Andaman and Nicobar Islands were just below 1,000.',
    title: 'Among reporting areas in 2024, only Arunachal Pradesh registered more girls than boys',
    subtitle: 'Girls per 1,000 boys among registered births in 35 states and UTs.',
    note: 'India excludes Sikkim. All ratios exclude births registered more than a year late.',
    focus: ['india', 'arunachal-pradesh', 'andaman-nicobar', 'nagaland'],
    plot(chart, width) {
      if (chart.kind !== 'dots') throw new Error(chart.slug)
      return renderDots({ ...chart, labels: { sikkim: 'Sikkim: no data' }, refs: [{ value: 1000, label: 'Equal counts: 1,000' }] }, width)
    },
  },
  '024': {
    question: 'How much did the US population born in India grow?',
    decision: 'Separate citizenship from birthplace. Align the ten histories at one scale so the US rise, Pakistan’s decline and Qatar’s intervening peak remain visible without ten crossing lines.',
    lookup: 'Pakistan fell from 2,818,248 in 1990 to 1,597,134 in 2024. Qatar peaked in 2015.',
    title: 'The US population born in India grew about sevenfold from 1990 to 2024',
    subtitle: 'Ten largest destinations in 2024. Dots show mid-year estimates every five years to 2020, then 2024.',
    note: '* UN DESA adds refugees to these estimates. All lines use the same scale and count residents, not departures.',
    period: '1990 and 2024 totals, 1990–2024 trends',
    alternative: '1990 and 2024',
    plot: destinations,
  },
  '025': {
    question: 'When did fertility in India fall below the world average?',
    decision: 'Keep all countries on the same scale. Print the signed gap either side of the crossing because it is smaller than a line width. Stop before the 2024 projection.',
    lookup: 'India, Nepal and Sri Lanka ended within 0.01 births per woman of one another. Pakistan remained above 2.1.',
    title: 'India’s fertility rate fell below the world average in 2011',
    subtitle: 'Births per woman. UN country estimates and World Bank global average.',
    alternative: '1990 vs 2023',
    plot: countryLines,
  },
  '053': {
    question: 'How close was India’s GDP per person to the world average?',
    decision: 'Keep all eight annual paths. Show the gap in dollars as well as the ratio. The gap widened overall but narrowed after its 2022 peak.',
    lookup: 'China was below the world average in 1990 and above it in 2025.',
    title: 'India’s GDP per person rose from 19% of the world average in 1990 to 46% in 2025',
    subtitle: 'International dollars at 2021 prices, adjusted for differences in purchasing power.',
    alternative: '1990 vs 2025',
    plot: countryLines,
  },
  '066': {
    question: 'Which activity saw the largest rise in participation for both women and men?',
    decision: 'Mark unpaid care, the largest increase in both panels. Stacking the activities would double-count people who did more than one.',
    lookup: 'Over 90% of women did unpaid housework in both surveys.',
    title: 'From 2019 to 2024, participation rose most for unpaid care among both women and men',
    subtitle: 'Share of people aged 15–59 in India who did each activity on their survey day.',
    focus: ['unpaid caregiving'],
    plot(chart, width) {
      if (chart.kind !== 'dots' || !chart.panels) throw new Error(chart.slug)
      const panels = chart.panels.map(p => ({ ...p, label: p.label.split(' ')[0]!, note: `Unpaid care: +${p.series.includes('female-2024') ? '8.2' : '5.2'} percentage points` }))
      return renderPanels({ ...chart, panels }, width, renderDots)
    },
  },
  '070': {
    question: 'How did agriculture’s share of jobs for women compare with its share of all jobs?',
    decision: 'Show the two 2025 series alone. The all-worker benchmark includes women and cannot stand in for men. The history stays in the reference view; the frozen table has no men-only series.',
    lookup: 'Construction accounted for 4.6% of women workers and 12% of all workers in 2025.',
    title: 'Agriculture employed 59.8% of women workers and 43% of all workers in 2025',
    subtitle: 'Share of each group of workers in India by industry, all ages, usual status.',
    note: 'All workers include women. The 2025 survey used a new sample design.',
    period: '2025',
    alternative: 'Earlier years',
    focus: ['agriculture'],
    plot(chart, width) {
      if (chart.kind !== 'bars') throw new Error(chart.slug)
      const series = chart.series.filter(s => s.key.endsWith('-2025')).map(s => s.key === 'all-2025'
        ? { ...s, key: 'benchmark', label: 'All workers', color: 'ink' as const } : { ...s, label: 'Women' })
      return renderBars({ ...chart, series }, width)
    },
  },
  '073': {
    question: 'Where was the youth unemployment estimate higher than the rate for everyone aged 15 and over?',
    decision: 'Compare all 36 pairs, excluding India from the count. Mark small samples on their rows. The age groups overlap, so individual standard errors do not establish the precision of their differences.',
    lookup: 'Gujarat was below India for both age groups.',
    title: 'Youth unemployment estimates exceeded the rate for ages 15+ in all 36 states and UTs',
    subtitle: 'Unemployed share of each age group’s labour force in 2025, by usual status over the past year.',
    note: 'Ages 15+ include ages 15–29. * Small samples make these estimates less precise. Chandigarh covers urban areas only.',
    focus: ['india', 'gujarat'],
    plot(chart, width) {
      if (chart.kind !== 'dots') throw new Error(chart.slug)
      const small = ['andaman-nicobar', 'chandigarh', 'dnh-dd', 'ladakh', 'lakshadweep']
      const labels = Object.fromEntries(small.map(k => [k, `${fitRow(k, width === 'wide' ? 30 : 15)}*`]))
      return renderDots({ ...chart, labels }, width)
    },
  },
  '074': {
    question: 'How far has women’s labour force participation in India recovered relative to its past and its peers?',
    decision: 'Plot levels on shared axes so the reader can see when countries trade places. Draw India in heavier ink above the other lines and mark its 2005 peak and 2020 low.',
    lookup: 'Sri Lanka started above India in 1990 but finished below it in 2024, at 31.0% against 32.4%.',
    title: 'ILO estimates put women’s labour force participation in India at 26% in 2020 and 32.4% in 2024',
    subtitle: 'Share of women aged 15 and over working or looking for work. ILO modelled estimates.',
    alternative: '1990 vs 2024',
    plot: countryLines,
  },
  '075': {
    question: 'How much higher was spending per person in urban India than in rural India?',
    decision: 'Compare the national means using rural spending as the base. In Lakshadweep, either estimate’s standard error exceeds the gap.',
    lookup: 'Both spending estimates for Sikkim exceeded the corresponding India estimates.',
    title: 'Spending per person was about 70% higher in urban India than in rural India',
    subtitle: 'Estimated monthly consumption spending per person at current prices, 2023–24.',
    note: 'Spending includes what households grow for themselves but excludes the estimated value of free items from welfare schemes.',
    focus: ['india'],
  },
  '079': {
    question: 'How much of rural spending went to food in Bihar and Kerala?',
    decision: 'Compare two large states with a gap of over 12 percentage points in both survey rounds. Do not rank near-ties among small samples.',
    lookup: 'Across rural India, food accounted for about 47% of spending.',
    title: 'Food’s share of rural spending was 12 percentage points higher in Bihar than in Kerala',
    subtitle: 'Across rural India, food took 47% of monthly consumption spending per person in 2023–24.',
    note: 'Spending excludes the value of free welfare items. Margins of error are wide in small states and territories.',
    focus: ['bihar', 'kerala'],
  },
  '083': {
    question: 'How did Kerala compare with India on the use of improved drinking water sources?',
    decision: 'Compare Kerala with India within one round. The large gap also appears in 2018, despite the different survey months.',
    lookup: 'In 2018 the estimates were 56.7% for Kerala and 95.5% for India.',
    title: 'Improved drinking water sources in 2022–23: 54% of households in Kerala, 96% in India',
    subtitle: 'Share using an improved main source, July–December 2018 and July 2022–June 2023.',
    note: 'Surveys classify sources, not water quality. Some samples are small. In 2018, Ladakh was part of J&K and DNH & DD were separate territories.',
    focus: ['kerala', 'india'],
  },
  '084': {
    question: 'How did internet use differ between women and men across India?',
    decision: 'The national gap was 16.2 points in CAMS. Date the 36 local comparisons: NSS 593 Table 3 asks about the same age and recall window in a shorter survey. Its Goa estimates reverse order, but RSE Table 3 gives relative errors of 6.61% for men and 12.47% for women, not for the gap.',
    lookup: 'Kerala’s estimates exceeded India’s for both women and men.',
    title: 'A higher share of men than women used the internet in all 36 states and UTs in 2022–23',
    subtitle: 'Share of people aged 15 and over who used the internet in the previous three months.',
    note: 'The survey covered just 80 households in Chandigarh, all urban. Small differences may reflect sampling error. State margins are not shown.',
    focus: ['india'],
  },
  '085': {
    question: 'How common was copying and pasting among young men and women?',
    decision: 'Separate reported ability from three-month activity. NSS 593 Statements 3, 6, 7 and 11 repeat the distinction for ages 15–24, but the January–March 2025 survey is outside this CAMS table.',
    lookup: 'More young people of each sex sent a message with a file than used copy and paste.',
    title: '76.9% of young men and 64.9% of young women used copy and paste',
    subtitle: 'Share of people aged 15–24 in India reporting digital activities or email skills in 2022–23.',
    note: 'The survey asked about internet use, attachments and copying in the past three months. For email it asked about ability, not use.',
    focus: ['used copy and paste in last 3 months'],
  },
  '087': {
    question: 'How common was debt among rural and urban households in India?',
    decision: 'Use the national gap of 12.6 percentage points. The standard error for rural Telangana alone is about 11 points.',
    lookup: 'In Arunachal Pradesh the urban share exceeded the rural share.',
    title: 'In 2018, 35% of rural households and 22.4% of urban households owed money',
    subtitle: 'The 2019 survey asked all types of households about cash loans outstanding on 30 June 2018.',
    note: 'These estimates are not comparable with the separate survey of rural farm households. Jammu and Kashmir includes Ladakh. Some state samples are small.',
    focus: ['india'],
  },
  '088': {
    question: 'How does the urban to rural debt ratio change when only borrowers count?',
    decision: 'Compare the urban/rural ratio for all households (120,336/59,748 = 2.01) and borrowers (536,861/170,533 = 3.15). Label both bases on one debt scale; give assets a separate scale.',
    lookup: 'Rural cultivators had higher average assets than rural non-cultivators.',
    title: 'Urban households owed twice as much on average as rural households. Among borrowers, the ratio exceeded three to one.',
    subtitle: 'Average cash debt and assets per household in India on 30 June 2018.',
    note: 'All households include those with no debt. Borrowers owed cash loans, including interest due. Asset bars use a separate scale.',
    focus: ['urban all', 'rural all'],
    plot(chart, width) {
      if (chart.kind !== 'bars' || !chart.panels) throw new Error(chart.slug)
      const series = chart.series.map(s => ({ ...s, label: s.key === 'debt' ? 'All' : s.key === 'debt-indebted' ? 'Borrowers' : s.label }))
      const panels = chart.panels.toReversed().map(p => ({ ...p, label: p.label === 'Debt' ? 'Debt per household' : 'Assets per household · all households' }))
      return renderPanels({ ...chart, series, panels }, width, renderBars)
    },
  },
  '090': {
    question: 'What share of rural debt fell in the survey’s 20–25% annual interest band?',
    decision: 'Mark the band in both panels: 44.0% for non-institutional debt versus 2.3% for institutions. Statement 3.15 prints 20–25 and 25–30 without specifying where the shared boundary falls. Do not invent a convention.',
    lookup: 'For urban households, 31.4% of debt to non-institutional lenders carried no interest.',
    title: 'In rural India, 44% of debt to non-institutional lenders fell in the 20–25% interest band',
    subtitle: 'Share of rupees owed by households on 30 June 2018, grouped by annual interest rate.',
    focus: ['20 to 25'],
  },
  '093': {
    question: 'Which states and UTs harvested more wheat per hectare than India as a whole?',
    decision: 'Rank all 28 places by the latest yield alongside the national figure. A single colour scale shows 20 harvests without joining missing estimates or crossing boundary changes.',
    lookup: 'Uttar Pradesh was above the India yield in 2024–25 and Madhya Pradesh was below it.',
    title: 'Three states and two UTs exceeded India’s wheat yield in 2024–25',
    subtitle: 'Wheat harvested per hectare sown, in kilograms.',
    alternative: 'Endpoints',
    plot: wheatHarvests,
  },
  '099': {
    question: 'How much did farm households owe to commercial banks and moneylenders?',
    decision: 'Use one hue for the two moneylenders, whose shares add to 20.5%, and another for scheduled commercial banks. Leave the other lenders neutral.',
    lookup: 'Regional rural banks accounted for 8.1% of the amount owed.',
    title: 'Scheduled commercial banks held 44.5% of farm household debt and moneylenders 20.5%',
    subtitle: 'Share of the amount rural farm households in India owed, including interest, at their first interview in January–August 2019.',
    note: 'Rounded shares may not total 100%.',
    focus: ['scheduled commercial bank', 'professional moneylender', 'agricultural moneylender'],
    colors: { 'scheduled commercial bank': 'div-1', 'professional moneylender': 's7', 'agricultural moneylender': 's7' },
  },
  '101': {
    question: 'What share of households had up to 0.40 hectares of land?',
    decision: 'Sum the first two classes within each group. Use paired bars because all rural households include agricultural households.',
    lookup: 'In the 0.41 to 1.00 hectare class the agricultural share was higher, at 35.6% against 20.6%.',
    title: '62.9% of rural households had up to 0.40 hectares, against 34.8% of farm households',
    subtitle: 'Share of households by area of land possessed in rural India, July to December 2018.',
    note: 'The rural total includes farm households. Land leased in counts, but land leased out does not.',
    focus: ['less than 0.01 ha', '0.01 to 0.40 ha'],
  },
  '190': {
    question: 'When did India’s armed forces overtake China’s as a share of the labour force?',
    decision: 'Retain the full panel, including Sri Lanka. Give the change of sign in percentage points because the lines nearly coincide in 1995 and 1996.',
    lookup: 'In 2020 India was below the world average of 0.79% and above China’s 0.33%.',
    title: 'The military’s share of the labour force in India overtook China’s in 1996',
    subtitle: 'Active personnel include paramilitary units available for military operations.',
    alternative: '1990 vs 2020',
    plot: countryLines,
  },
  '213': {
    question: 'How close did India’s CO₂ emissions per person come to the world average?',
    decision: 'Compare annual levels from 1970 on one scale. State the ratio at the original 1990 baseline as well so the result does not rely on the earlier start.',
    lookup: 'In 2024 Indonesia emitted 2.87 tonnes per person, above India’s 2.17 and below the world average of 4.69.',
    title: 'India’s CO₂ emissions per person stayed below half the world average from 1970 to 2024',
    subtitle: 'Tonnes per person, excluding land use and forestry.',
    alternative: '1990 vs 2024',
    plot: countryLines,
  },
}
