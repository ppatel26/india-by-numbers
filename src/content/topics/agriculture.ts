import type { Color, Series, Source, Topic } from '../types'

// Data: research/data/agriculture (README: "Proposed charts", "Gaps and cautions").
// tests/unit/prose.test.ts checks every number in the prose.
//
// Licence: Agricultural Statistics at a Glance 2024-25 (the crop and Agriculture Census CSVs) is
// reproduced with the permission of DA&FW of 16 Dec 2026 (research/data/agriculture/README.md).
// Its conditions: exact figures, credit with title, edition and link (ASG_CREDIT on each chart),
// no misleading use, non-commercial use, and later corrections applied.

// ---------------------------------------------------------------- Sources

// The cover page says September 2021. The PDF was created on 10 Mar 2023; MoSPI does not say what changed.
const report587: Source = {
  publisher: 'NSO, MoSPI',
  release:
    'NSS Report No. 587, Situation Assessment of Agricultural Households and Land and Livestock Holdings of Households in Rural India, 2019 (NSS round 77)',
  released: '2021-09',
  url: 'https://www.mospi.gov.in/sites/default/files/publication_reports/Report_587m_0.pdf',
}

// The API gives no release date. The API takes no survey code for round 77.
const nss77Api = (indicator: number): Source => ({
  publisher: 'NSO, MoSPI',
  release: `eSankhyiki API, NSS round 77, indicator ${indicator}`,
  released: 'not stated',
  url: `https://api.mospi.gov.in/api/nss-77/getNss77Records?indicator_code=${indicator}&Format=JSON`,
})

// The edition gives no release date: the Preface is dated 8 Jul 2025 and the PDF was last changed on 18 Feb 2026.
const asg2425: Source = {
  publisher: 'Department of Agriculture and Farmers Welfare (DA&FW), Government of India',
  release: 'Agricultural Statistics at a Glance 2024-25',
  released: 'not stated',
  url: 'https://desagri.gov.in/document-report/agricultural-statistics-at-a-glance-2024/',
}

// ---------------------------------------------------------------- Data

const INCOME = 'agriculture/agri-household-income-by-source.csv'
const DEBT = 'agriculture/agri-household-debt.csv'
const LOANS = 'agriculture/agri-household-loans-by-source.csv'
const LAND = 'agriculture/land-possessed-by-size-class.csv'
const HOLDINGS = 'agriculture/operational-holdings-nss.csv'
const CROPS = 'agriculture/crop-area-production-yield-india.csv'
const CROP_YIELD = 'agriculture/crop-yield-by-state.csv'
const CENSUS = 'agriculture/operational-holdings-agriculture-census.csv'

const CHECKED = '2026-11-25'
const CHECKED_ASG = '2026-12-16'

/** The three crops, in one colour each on every crop chart. */
const CROP_LIST = [
  ['rice', 'Rice', 's4'],
  ['wheat', 'Wheat', 's6'],
  ['total pulses', 'Pulses', 's3'],
] as const satisfies readonly (readonly [string, string, Color])[]

const cropSeries = (measure: string): Series[] =>
  CROP_LIST.map(([crop, label, color]) => ({ key: crop === 'total pulses' ? 'pulses' : crop, label, color, file: CROPS, where: { geography: 'india', crop, measure } }))

/** States and UTs with a wheat yield for 2005-06 or 2024-25. The others have no value in either year. */
const WHEAT_STATES = [
  'punjab', 'chandigarh', 'haryana', 'delhi', 'uttar-pradesh', 'rajasthan', 'uttarakhand', 'madhya-pradesh', 'bihar',
  'west-bengal', 'gujarat', 'manipur', 'jharkhand', 'tripura', 'himachal-pradesh', 'jammu-kashmir', 'arunachal-pradesh',
  'telangana', 'maharashtra', 'nagaland', 'ladakh', 'odisha', 'meghalaya', 'chhattisgarh', 'assam', 'karnataka', 'sikkim',
  'andhra-pradesh',
]

const ASG_CREDIT =
  'Source: Agricultural Statistics at a Glance 2024-25, Department of Agriculture and Farmers Welfare, Government of India (desagri.gov.in). Reproduced with its permission.'

const ASG_KNOW =
  'Agricultural Statistics at a Glance is the yearly compendium of the Economics, Statistics and Evaluation Division of DA&FW. The 2024-25 edition gives no status, advance or final, for its 2024-25 crop values, which can change in the next edition.'

/** Size classes of land possessed, smallest first, as the CSVs name them. */
const LAND_CLASSES = [
  'less than 0.01 ha',
  '0.01 to 0.40 ha',
  '0.41 to 1.00 ha',
  '1.01 to 2.00 ha',
  '2.01 to 4.00 ha',
  '4.01 to 10.00 ha',
  'more than 10.00 ha',
] as const

const LAND_LABELS: Readonly<Record<string, string>> = {
  'all sizes': 'All agricultural households',
  ...Object.fromEntries(LAND_CLASSES.map((c) => [c, c.replace(/^less/, 'Less').replace(/^more/, 'More')])),
}

/** Sources of income in Statement 5.1A. The first three get a panel each; the small two are in the table only. */
const INCOME_SOURCES = [
  ['crop production', 'Crop production'],
  ['wages', 'Wages and salaries'],
  ['farming of animals', 'Farming of animals'],
  ['non-farm business', 'Non-farm business'],
  ['leasing out of land', 'Rent from land leased out'],
] as const
const INCOME_PANELS = 3

/** Sources of loans in Statement 5.8.1, institutional first. */
const LENDERS = [
  ['scheduled commercial bank', 'Scheduled commercial bank'],
  ['regional rural bank', 'Regional rural bank'],
  ['co-operative society', 'Co-operative society'],
  ['co-operative bank', 'Co-operative bank'],
  ['self-help group (bank linked or not)', 'Self-help group'],
  ['other institutional agencies', 'Other institutional agencies'],
  ['agricultural moneylender', 'Agricultural moneylender'],
  ['professional moneylender', 'Professional moneylender'],
  ['relatives and friends', 'Relatives and friends'],
  ['other non-institutional agencies', 'Other non-institutional agencies'],
] as const

/** Size categories of operational holdings in Statement 2.9. Landless holdings are left out: 0.0% or no value. */
const HOLDING_SIZES = [
  ['marginal', 'Marginal, up to 1 ha'],
  ['small', 'Small, 1 to 2 ha'],
  ['semi-medium', 'Semi-medium, 2 to 4 ha'],
  ['medium', 'Medium, 4 to 10 ha'],
  ['large', 'Large, more than 10 ha'],
] as const

/** The rounds of Statement 2.9, one series each: 2002-03 has a kharif and a rabi value. */
const HOLDING_ROUNDS = [
  ['2002-03', 'kharif', '2002-03, kharif season', 'year1'],
  ['2002-03', 'rabi', '2002-03, rabi season', 'year2'],
  ['2012-13', '', '2012-13', 'year3'],
  ['2018-19', '', '2018-19', 'year4'],
] as const satisfies readonly (readonly [string, string, string, Color])[]

const holdingSeries = (measure: string, prefix: string): Series[] =>
  HOLDING_ROUNDS.map(([period, season, label, color]) => ({
    key: `${prefix}-${period}${season ? `-${season}` : ''}`,
    label,
    color,
    file: HOLDINGS,
    x: 'size_category',
    where: { geography: 'india', period, season, measure, size_category: HOLDING_SIZES.map(([k]) => k) },
  }))

/** Places with no value of their own in NSS round 77. */
const GROUPED = 'Grouped with other UTs'
const MISSING: Readonly<Record<string, string>> = {
  goa: 'No estimate in NSS round 77',
  delhi: 'No estimate in NSS round 77',
  ladakh: 'Counted with Jammu and Kashmir in 2019',
  'andaman-nicobar': GROUPED,
  chandigarh: GROUPED,
  'dnh-dd': GROUPED,
  lakshadweep: GROUPED,
  puducherry: GROUPED,
}

// Know lines that several charts share.
const HOUSEHOLD_KNOW =
  'NSS round 77 counts an agricultural household if it received more than ₹4,000 from agricultural activities, such as crops, animals, fishery or bee-keeping, and had at least one member self-employed in agriculture in the last 365 days. A household that lives only on farm labour is not an agricultural household.'

const RURAL_KNOW =
  'The survey covered rural India only, from January to December 2019. Agricultural households were 54.0% of rural households.'

const SAMPLE_KNOW =
  'MoSPI gives a value for a state only if it has at least 300 sample rural households. Some values in small states still rest on few households.'

const STATES_KNOW =
  'The report gives 28 states one by one. Jammu and Kashmir includes Ladakh. Six small UTs are joined in one group, which has no place on the map, and Goa and Delhi have no value.'

const DEBT_KNOW =
  'Debt is the loan outstanding, with interest, on the day of the first interview, between January and August 2019. MoSPI says these figures are not comparable with the All India Debt and Investment Survey of the same round.'

const topic: Topic = {
  slug: 'agriculture',
  name: 'Agriculture',
  hindi: 'कृषि',
  question: 'How much does India harvest, and how do farm households earn and borrow?',
  standfirst:
    'India harvested more rice than wheat in 2024-25, even though wheat yielded more per hectare. In 2018-19, rural farm households earned more from wages than from crops on average.',
  figures: [
    { chart: 'rice-wheat-pulses-production', series: 'rice', label: 'Rice production' },
    { chart: 'farm-income-by-state', label: 'Income of an agricultural household, a month' },
    { chart: 'farm-households-in-debt-by-state', label: 'Agricultural households in debt' },
  ],
  nextRelease: 'not announced',
  parts: [
    {
      title: 'How have harvests of rice, wheat and pulses changed?',
      lede: 'In 1950-51, India harvested less wheat than pulses. By 2024-25, it harvested more than four times as much wheat as pulses.',
      blocks: [
        {
          chart: {
            kind: 'line',
            slug: 'rice-wheat-pulses-production',
            checked: CHECKED_ASG,
            title: 'Production of rice, wheat and pulses in India, 1950-51 to 2024-25',
            subtitle: 'Production in each agricultural year (July to June), million tonnes, India.',
            punches: { office: 'DA&FW', unit: 'million tonnes', period: '1950-51 to 2024-25' },
            note: `Pulses are all pulses together, such as gram, tur and lentil. ${ASG_CREDIT}`,
            sources: [asg2425],
            format: { decimals: 2 },
            y: { min: 0 },
            series: cropSeries('production'),
            callouts: CROP_LIST.map(([crop]) => ({ series: crop === 'total pulses' ? 'pulses' : crop, x: '2024-25' })),
            know: [
              ASG_KNOW,
              'Production is for the agricultural year, July to June. Rice is grown in more than one season, and the values add all seasons.',
            ],
            processing: [
              'Read Tables 2.4(a), 2.5(a) and 2.10(a) of Agricultural Statistics at a Glance 2024-25: area, production and yield of rice, wheat and total pulses, India, 1950-51 to 2024-25.',
              'Check for every year that production divided by area gives the yield, within the rounding of the published values.',
              'Check rice 150.18 million tonnes in 2024-25 (Table 2.4(a)) and pulses 8.41 million tonnes in 1950-51 (Table 2.10(a)) by eye.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'The size of a harvest depends on both the area sown and the yield per hectare. In 2024-25, farmers sowed 51.27 million hectares of rice and 32.80 million hectares of wheat.',
        },
        {
          chart: {
            kind: 'line',
            slug: 'crop-yields-over-time',
            checked: CHECKED_ASG,
            title: 'Yield of rice, wheat and pulses in India, 1950-51 to 2024-25',
            subtitle: 'Production per hectare of area sown, kilograms per hectare, India.',
            punches: { office: 'DA&FW', unit: 'kg per hectare', period: '1950-51 to 2024-25' },
            note: `Yield is production divided by area. ${ASG_CREDIT}`,
            sources: [asg2425],
            format: { decimals: 0 },
            y: { min: 0 },
            series: cropSeries('yield'),
            callouts: CROP_LIST.map(([crop]) => ({ series: crop === 'total pulses' ? 'pulses' : crop, x: '2024-25' })),
            know: [
              ASG_KNOW,
              'Pulses are mostly grown without irrigation. In 2023-24, 34.87% of the area under pulses was irrigated.',
            ],
            processing: [
              'Read the yields from Tables 2.4(a), 2.5(a) and 2.10(a), as for production.',
              'Check that the India yields for 2005-06 to 2024-25 in Tables 2.31, 2.32 and 2.35 equal these tables. All do.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'Wheat yields did not rise everywhere. Between 2005-06 and 2024-25, the yield nearly doubled in Bihar but fell in Sikkim.',
        },
        {
          chart: {
            kind: 'dots',
            slug: 'wheat-yield-by-state',
            checked: CHECKED_ASG,
            title: 'Wheat yield by state and UT',
            subtitle: 'Kilograms of wheat per hectare sown, by state and UT.',
            punches: { office: 'DA&FW', unit: 'kg per hectare', period: '2024-25' },
            note: `The 2024–25 figures may change. Jammu and Kashmir included Ladakh until 2019–20. ${ASG_CREDIT}`,
            tableCopy: {
              subtitle: 'Kilograms of wheat per hectare sown in India and the states and UTs with a figure for 2005–06 or 2024–25.',
            },
            sources: [asg2425],
            format: { decimals: 0 },
            by: 'geography',
            rowHead: 'India, state or UT',
            sortBy: '2024-25',
            hollow: ['2005-06'],
            refs: [{ value: 3595, label: 'India 3,595' }],
            map: { series: '2024-25', scale: 'seq', better: 'high' },
            missing: {
              goa: 'No wheat yield in Table 2.32',
              mizoram: 'No wheat yield in Table 2.32',
              puducherry: 'No wheat yield in Table 2.32',
              lakshadweep: 'No wheat yield in Table 2.32',
              kerala: 'No wheat yield for 2005-06 or 2024-25 in Table 2.32',
              'tamil-nadu': 'No wheat yield for 2005-06 or 2024-25 in Table 2.32',
              'andhra-pradesh': 'No wheat yield for 2024-25 in Table 2.32',
              'andaman-nicobar': 'No row of its own in Table 2.32',
              'dnh-dd': 'Table 2.32 gives Dadra and Nagar Haveli and Daman and Diu apart',
            },
            series: Array.from({ length: 20 }, (_, i): Series[] => {
              const period = `${2024 - i}-${String(2025 - i).slice(-2)}`
              return [
                { key: period, label: period, color: 's6', file: CROP_YIELD, hidden: period !== '2005-06' && period !== '2024-25', where: { crop: 'wheat', period, geography: WHEAT_STATES } },
                { key: `india-${period}`, label: period, color: 'ink', file: CROPS, hidden: true, where: { crop: 'wheat', period, geography: 'india', measure: 'yield' } },
              ]
            }).flat(),
            know: [
              ASG_KNOW,
              'India harvested 3,595 kg of wheat per hectare in 2024-25 (Table 2.5(a)).',
              'Telangana has values from 2010-11, before it became a state in 2014. Andhra Pradesh has a value for 2005-06 but none for 2024-25.',
              'Jammu and Kashmir includes Ladakh in 2005-06. Ladakh has its own value from 2020-21.',
              'Tripura and Sikkim harvested less per hectare in 2024-25 than in 2005-06.',
            ],
            processing: [
              'Read Table 2.32 of Agricultural Statistics at a Glance 2024-25: wheat yield by state, 2005-06 to 2024-25. "NA" is no value.',
              'Keep all 20 harvests for places with a yield at either endpoint. Take India’s yields from Table 2.5(a), not an average of states.',
              'Check the major states against Table 2.5(b). All agree. Check Punjab 5,123 in 2024-25 by eye.',
              'Leave out Dadra and Nagar Haveli, Daman and Diu, and "Others", which have no place on the site map.',
              'Match state names to the site geography table.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'Where does farm household income come from?',
      lede: 'In 2018-19, rural farm households earned an average of ₹10,218 a month. Besides wages and crops, the survey counted income from livestock, non-farm businesses and land leased out.',
      blocks: [
        {
          chart: {
            kind: 'bars',
            slug: 'farm-income-by-source',
            checked: CHECKED,
            title: 'Income of agricultural households by source and land size, 2018-19',
            subtitle: 'Average monthly income per agricultural household, by source and size class of land possessed, rupees at current prices, India.',
            punches: { office: 'MoSPI', unit: '₹ a month', period: '2018-19' },
            status: ['Survey estimate'],
            note: 'All panels share one scale. Non-farm business (₹641 a month on average) and rent from land leased out (₹134) are in the table. Net receipts after paid out expenses. Rural agricultural households only.',
            tableCopy: { note: 'Net receipts after paid out expenses. Rural agricultural households only.' },
            sources: [report587, nss77Api(24)],
            format: { unit: '₹', decimals: 0 },
            by: 'land_possessed',
            rowHead: 'Land possessed',
            order: ['all sizes', ...LAND_CLASSES],
            labels: LAND_LABELS,
            panels: [
              ...INCOME_SOURCES.slice(0, INCOME_PANELS).map(([source, label]) => ({ label, series: [source] })),
              { label: 'All sources', note: 'with non-farm business and rent', series: ['total'] },
            ],
            series: [
              ...INCOME_SOURCES.map(([source, label], i): Series => ({
                key: source,
                label,
                color: 'ink',
                hidden: i >= INCOME_PANELS,
                file: INCOME,
                x: 'land_possessed',
                where: { geography: 'india', expenses: 'paid out expenses', source },
              })),
              { key: 'total', label: 'Total', color: 'ink', file: INCOME, x: 'land_possessed', where: { geography: 'india', expenses: 'paid out expenses', source: 'total' } },
            ],
            know: [
              HOUSEHOLD_KNOW,
              'Income is wages and salaries, rent from land leased out, and the net receipt from crops, from farming of animals and from a non-farm business, for July 2018 to June 2019. Pensions and money sent home are left out.',
              'MoSPI gives two sets of net receipts. This chart deducts the expenses paid out. The second set also deducts imputed expenses, such as farm-saved seed and unpaid family labour: it gives ₹8,337 a month for India.',
              'Land possessed is land owned, plus land leased in, minus land leased out, plus land otherwise possessed.',
              'Incomes are at the current prices of 2018-19. Compare them with later years only after allowing for inflation.',
              RURAL_KNOW,
            ],
            processing: [
              'Read Statement 5.1A of NSS Report No. 587: India, by size class of land possessed, paid out expenses.',
              'Check every value against indicator 24 of NSS round 77 on the eSankhyiki API (social group "All"). All agree.',
              'Keep the total as published. The five sources add up to it within a rupee.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'Across all land sizes, estimated monthly income in Meghalaya, Punjab and Haryana was more than twice the national average.',
        },
        {
          chart: {
            kind: 'states',
            slug: 'farm-income-by-state',
            checked: CHECKED,
            title: 'Income of agricultural households by state, 2018-19',
            subtitle: 'Average monthly income per rural farm household from wages, crops, livestock, non-farm businesses and rent from leasing out land, 2018–19.',
            punches: { office: 'MoSPI', unit: '₹ a month', period: '2018-19' },
            status: ['Survey estimate'],
            note: 'The survey excludes pensions and remittances and deducts only expenses households paid. Some state samples are small. Jammu and Kashmir includes Ladakh.',
            tableCopy: { note: 'The survey excludes pensions and remittances and deducts only expenses households paid. Some state samples are small.' },
            sources: [report587, nss77Api(24)],
            format: { unit: '₹', decimals: 0 },
            data: { file: INCOME, where: { land_possessed: 'all sizes', source: 'total', expenses: 'paid out expenses' }, x: 'geography' },
            open: 'map',
            scale: 'seq',
            better: 'high',
            short: 'Farm household income',
            missing: MISSING,
            know: [
              HOUSEHOLD_KNOW,
              'Income is the total of wages, rent from land leased out, and the net receipt from crops, animals and a non-farm business, for July 2018 to June 2019.',
              'MoSPI also gives each state a second set, after paid out and imputed expenses, such as farm-saved seed and unpaid family labour. For India it is ₹8,337 a month. This chart uses paid out expenses only.',
              STATES_KNOW,
              SAMPLE_KNOW,
            ],
            processing: [
              'Read Statement 5.1A.1 of NSS Report No. 587: the total income of each state, all sizes of land, paid out expenses.',
              'Check every value against indicator 24 of NSS round 77 on the eSankhyiki API. All agree.',
              'Leave out the group of north-eastern states and the group of UTs: they have no place in the site geography table.',
              'Match state names to the site geography table.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How common is debt among farm households?',
      lede: 'In 2019, about half of India’s farm households owed money. In Andhra Pradesh and Telangana, more than nine in ten did.',
      blocks: [
        {
          chart: {
            kind: 'states',
            slug: 'farm-households-in-debt-by-state',
            checked: CHECKED,
            title: 'Rural farm households in debt by state, 2019',
            subtitle: 'Share with an outstanding loan at the first interview, January–August 2019. Jammu and Kashmir includes Ladakh. Some state samples are small.',
            note: 'Do not compare these estimates with the 2018 All India Debt and Investment Survey, which covered all households, not just rural farm households.',
            tableCopy: { subtitle: 'Share with an outstanding loan at the first interview, January–August 2019. Some state samples are small.' },
            punches: { office: 'MoSPI', unit: '% of households', period: '2019' },
            status: ['Survey estimate'],
            sources: [report587],
            format: { unit: '%', decimals: 1 },
            data: { file: DEBT, where: { land_possessed: 'all sizes', measure: 'indebted agricultural households' }, x: 'geography' },
            open: 'map',
            scale: 'seq',
            short: 'Farm households in debt',
            missing: MISSING,
            know: [
              'A household is in debt if it has a loan outstanding from any source.',
              DEBT_KNOW,
              'Neither end of the scale is better. A loan can pay for seed and machines as well as cover a loss.',
              STATES_KNOW,
              SAMPLE_KNOW,
            ],
            processing: [
              'Read Statement 5.7.1 of NSS Report No. 587: the share of indebted agricultural households in each state.',
              'Check every value against column 23 of Table 29 of Appendix A, one page for each state. All agree.',
              'Do not use indicator 33 of the eSankhyiki API: it repeats the values of Andhra Pradesh under every state.',
              'Match state names to the site geography table.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'Despite high average incomes in both states, debt was much less common in Meghalaya than in Punjab. The shares of farm households in debt were 9.1% and 54.4%, respectively.',
        },
        {
          chart: {
            kind: 'scatter',
            slug: 'farm-income-and-debt-by-state',
            editorial: { form: 'farmDebt', reason: 'Compare debt at similar incomes without losing the identity of any state.' },
            checked: CHECKED,
            title: 'Income and debt of agricultural households by state, 2018-19 and 2019',
            subtitle: 'Monthly income per rural farm household after paid expenses only, 2018–19, and the share in debt at the first interview in 2019.',
            punches: { office: 'MoSPI', unit: '₹ a month · % of households', period: '2018-19 and 2019' },
            status: ['Survey estimate'],
            note: 'The lines mark India. State averages cannot tell us why a household borrowed.',
            sources: [report587, nss77Api(24)],
            x: {
              key: 'income',
              label: 'Income a month, ₹',
              color: 'slate',
              format: { unit: '₹', decimals: 0 },
              file: INCOME,
              where: { land_possessed: 'all sizes', source: 'total', expenses: 'paid out expenses' },
            },
            y: {
              key: 'debt',
              label: 'Households in debt, %',
              color: 'slate',
              format: { unit: '%', decimals: 1 },
              file: DEBT,
              where: { land_possessed: 'all sizes', measure: 'indebted agricultural households' },
            },
            labels: ['meghalaya', 'punjab', 'andhra-pradesh', 'telangana', 'nagaland', 'jharkhand'],
            missing: MISSING,
            know: [
              'This chart shows how the two measures sit together in each state. It does not show that one causes the other.',
              'Income is for July 2018 to June 2019, net of paid out expenses. Debt is the loan outstanding on the day of the first interview, between January and August 2019. Both come from NSS round 77, from the same households.',
              HOUSEHOLD_KNOW,
              STATES_KNOW,
              SAMPLE_KNOW,
            ],
            processing: [
              'Read the income of each state from Statement 5.1A.1 of NSS Report No. 587, all sizes of land, paid out expenses, as for the farm income chart.',
              'Read the share in debt of each state from Statement 5.7.1 of the same report, as for the farm debt chart.',
              'Pair the two values by state. Leave out a state that has only one of them.',
              'Do not draw a trend line.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'Across India, both the share of households in debt and the average amount owed rose with the area of land possessed. Households with more than 10 hectares owed {{₹791132 plain 0}} on average.',
        },
        {
          chart: {
            kind: 'bars',
            slug: 'farm-debt-by-land-size',
            checked: CHECKED,
            title: 'Farm debt by area of land possessed, 2019',
            subtitle: 'Rural agricultural households in India at the first interview, January to August 2019.',
            punches: { office: 'MoSPI', unit: '% and ₹', period: '2019' },
            status: ['Survey estimate'],
            note: 'The average includes households with no debt.',
            sources: [report587],
            by: 'land_possessed',
            rowHead: 'Land possessed',
            order: ['all sizes', ...LAND_CLASSES],
            labels: LAND_LABELS,
            panels: [
              { label: 'Households in debt, %', series: ['indebted'], own: true },
              { label: 'Average loan outstanding, ₹', series: ['loan'], own: true },
            ],
            series: [
              {
                key: 'indebted',
                label: 'Households in debt',
                color: 'ink',
                format: { unit: '%', decimals: 1 },
                file: DEBT,
                x: 'land_possessed',
                where: { geography: 'india', measure: 'indebted agricultural households' },
              },
              {
                key: 'loan',
                label: 'Average loan outstanding',
                color: 'ink',
                format: { unit: '₹', decimals: 0 },
                file: DEBT,
                x: 'land_possessed',
                where: { geography: 'india', measure: 'average outstanding loan' },
              },
            ],
            know: [
              DEBT_KNOW,
              'The average loan is the amount outstanding divided by all agricultural households in the class, in debt or not.',
              'Loans are at the current prices of 2019.',
            ],
            processing: [
              'Read Statement 5.7 of NSS Report No. 587: India, by size class of land possessed.',
              'Check every value against columns 23 and 24 of the India page of Table 29 of Appendix A. All agree.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'Who lends to farm households?',
      lede: 'In 2019, banks, co-operatives and other institutions held 69.6% of farm household debt. That share is based on the amount owed, not the number of borrowers.',
      blocks: [
        {
          chart: {
            kind: 'bars',
            slug: 'farm-loans-by-source',
            checked: CHECKED,
            title: 'Loans of agricultural households by source, 2019',
            subtitle: 'Share of the amount of loans outstanding, by source of the loan, India.',
            punches: { office: 'MoSPI', unit: '% of amount owed', period: '2019' },
            status: ['Survey estimate'],
            note: 'The first six sources are institutional, the last four non-institutional. Rural agricultural households only.',
            tableCopy: { note: 'Banks, co-operatives and self-help groups are institutional sources. Moneylenders, relatives and friends are non-institutional. Rural agricultural households only.' },
            sources: [report587],
            format: { unit: '%', decimals: 1 },
            by: 'source',
            rowHead: 'Source of loan',
            order: LENDERS.map(([k]) => k),
            labels: Object.fromEntries(LENDERS),
            series: [{ key: 'share', label: 'India', color: 'ink', file: LOANS, x: 'source', where: { geography: 'india', source: LENDERS.map(([k]) => k) } }],
            know: [
              'Each share is a part of the amount owed, not of the number of loans or households.',
              'A self-help group counts whether or not it is linked to a bank.',
              DEBT_KNOW,
            ],
            processing: [
              'Read the India row of Statement 5.8.1 of NSS Report No. 587. Statement 5.8 gives the same values.',
              'Check each source against the "all sizes" row of the India page of Table 29 of Appendix A, with the values per 1,000 divided by 10. All agree within the rounding of the parts.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'The survey put the share owed to non-institutional lenders above half in Manipur, Telangana and Jharkhand, and at about half in Andhra Pradesh.',
        },
        {
          chart: {
            kind: 'bars',
            slug: 'farm-loans-banks-and-moneylenders',
            checked: CHECKED,
            title: 'Loans of agricultural households from institutions and moneylenders by state, 2019',
            subtitle: 'Share of the amount of loans outstanding from non-institutional and from institutional sources, by state.',
            punches: { office: 'MoSPI', unit: '% of amount owed', period: '2019' },
            status: ['Survey estimate'],
            note: 'The survey rounded each lender’s share before we added them. Andhra Pradesh’s 50.1% is about half, not a clear majority. Some state samples are small.',
            sources: [report587],
            format: { unit: '%', decimals: 1 },
            missing: MISSING,
            by: 'geography',
            rowHead: 'State',
            highlight: 'india',
            stacked: true,
            axis: { min: 0, max: 100 },
            series: [
              { key: 'non-institutional', label: 'Non-institutional sources, including moneylenders', color: 's1', file: LOANS, where: { source: 'all non-institutional sources' }, x: 'geography' },
              { key: 'institutional', label: 'Banks, co-operatives and other institutions', color: 's5', file: LOANS, where: { source: 'all institutional sources' }, x: 'geography' },
            ],
            know: [
              'Institutional sources are scheduled commercial banks, regional rural banks, co-operative societies and banks, self-help groups and other institutional agencies. Non-institutional sources are agricultural and professional moneylenders, relatives and friends, and others.',
              'MoSPI prints each source, not the two totals, by state. We add them up. For India, the report gives the totals in Figure 5.9: 69.6% and 30.7%.',
              'In Arunachal Pradesh, loans from relatives and friends (23.5% of the amount) rest on 34 sample households.',
              DEBT_KNOW,
              STATES_KNOW,
            ],
            processing: [
              'Read Statement 5.8.1 of NSS Report No. 587: the share of the amount owed to each of ten sources, India and each state.',
              'Check each source against the "all sizes" row of Table 29 of Appendix A for that state. All agree within the rounding of the parts.',
              'Derived: add the six institutional sources (columns 2 to 7) and the four non-institutional sources (columns 8 to 11) of Statement 5.8.1. Each total is marked derived in the CSV.',
              'Check the India totals against Figure 5.9 of the report (69.6 and 30.7). Both agree.',
              'Sort the states by the non-institutional share, highest first.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How much land do households possess, and how much do they farm?',
      lede: 'The income and debt survey grouped households by the land they possessed, whether they farmed it or not. In the second half of 2018, just 0.4% of farm households possessed more than 10 hectares.',
      blocks: [
        {
          chart: {
            kind: 'bars',
            slug: 'land-possessed-by-farm-households',
            checked: CHECKED,
            title: 'Land possessed by agricultural households and all rural households, 2018',
            subtitle: 'Share of households in each size class of land possessed, agricultural households and all rural households, India.',
            punches: { office: 'MoSPI', unit: '% of households', period: 'Jul to Dec 2018' },
            status: ['Survey estimate'],
            sources: [report587, nss77Api(16)],
            format: { unit: '%', decimals: 1 },
            by: 'land_possessed',
            rowHead: 'Land possessed',
            order: LAND_CLASSES,
            labels: LAND_LABELS,
            series: [
              { key: 'agricultural', label: 'Agricultural households', color: 's4', file: LAND, x: 'land_possessed', where: { geography: 'india', household_type: 'agricultural', land_possessed: [...LAND_CLASSES] } },
              { key: 'rural', label: 'All rural households', color: 'slate', file: LAND, x: 'land_possessed', where: { geography: 'india', household_type: 'rural', land_possessed: [...LAND_CLASSES] } },
            ],
            know: [
              'Land possessed is land owned, plus land leased in, minus land leased out, plus land otherwise possessed.',
              'Of rural households that are not agricultural, 69.0% had 0.01 to 0.40 ha and 26.8% had less than 0.01 ha.',
              HOUSEHOLD_KNOW,
            ],
            processing: [
              'Read Statement 1.3.1 of NSS Report No. 587: the India rows for agricultural and for all rural households.',
              'Check each share against indicator 16 of NSS round 77 on the eSankhyiki API, which gives the number of households in each class. Each share is within 0.05 percentage points of the count divided by the total. Publish the report shares and compute none.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'An operational holding covers the land a household uses for farming, whether it owns the land or not. The survey groups these holdings by size and measures how much land each group farms.',
        },
        {
          chart: {
            kind: 'bars',
            slug: 'operational-holdings-by-size',
            checked: CHECKED,
            title: 'Operational holdings in rural India by size, 2002-03 to 2018-19',
            subtitle: 'Share of operational holdings and of the area they operate, by size category, India, three NSS rounds.',
            tableCopy: { unit: '% of holdings · % of area' },
            punches: { office: 'MoSPI', unit: '% of holdings', period: '2018-19' },
            status: ['Survey estimate'],
            note: 'Each round is a separate survey. The 2002-03 round gives a kharif and a rabi value. Landless holdings are left out: 0.0% or no value.',
            sources: [report587],
            format: { unit: '%', decimals: 1 },
            by: 'size_category',
            rowHead: 'Size of holding',
            order: HOLDING_SIZES.map(([k]) => k),
            labels: Object.fromEntries(HOLDING_SIZES),
            axis: { min: 0, max: 80 },
            panels: [
              { label: 'Share of holdings', series: holdingSeries('share of holdings', 'holdings').map((s) => s.key) },
              { label: 'Share of area operated', series: holdingSeries('share of area operated', 'area').map((s) => s.key) },
            ],
            series: [...holdingSeries('share of holdings', 'holdings'), ...holdingSeries('share of area operated', 'area')],
            know: [
              'An operational holding is all the land that a household uses, wholly or partly, for agricultural production, owned or not.',
              'Report 587 reprints the 2012-13 and 2002-03 values from NSS Report No. 571. It gives one value for 2018-19 and for 2012-13, and a kharif and a rabi value for 2002-03. We show each value as published and do not join them.',
              'These are NSS survey estimates for rural India. The Agriculture Census counts holdings separately, and its figures differ.',
              RURAL_KNOW,
            ],
            processing: [
              'Read Statement 2.9 of NSS Report No. 587: the share of holdings and of area operated in each size category, India.',
              'Check that the categories of each round add up to 100 within rounding. All do.',
              'Leave out the landless category: 0.0% in 2018-19 and 2012-13, and no value in 2002-03.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'The Agriculture Census counts holdings separately from the household survey. Between the 2010-11 and 2015-16 censuses, the total area farmed fell slightly even as the number of holdings rose.',
        },
        {
          chart: {
            kind: 'line',
            slug: 'farm-holdings-getting-smaller',
            checked: CHECKED_ASG,
            title: 'Number and average size of operational holdings in India, 2005-06 to 2015-16',
            subtitle: 'Operational holdings of all sizes and their average size, Agriculture Census, India. Panels have different scales.',
            tableCopy: { subtitle: 'Number of operational holdings of all sizes and average size in hectares, Agriculture Census, India.', note: ASG_CREDIT },
            punches: { office: 'DA&FW', unit: 'holdings · hectares', period: '2005-06 to 2015-16' },
            status: ['Provisional'],
            note: `The 2005-06 census leaves out Jharkhand. The 2015-16 average sizes are provisional. ${ASG_CREDIT}`,
            sources: [asg2425],
            format: { decimals: 2 },
            y: { min: 0 },
            joined: true,
            series: [
              { key: 'holdings', label: 'Number of holdings', color: 'ink', file: CENSUS, where: { geography: 'india', size_group: 'all holdings', measure: 'number of holdings' }, multiply: 1000, note: 'note', format: { decimals: 0 } },
              { key: 'size', label: 'Average size, hectares', color: 'ink', file: CENSUS, where: { geography: 'india', size_group: 'all holdings', measure: 'average size' }, note: 'note' },
            ],
            panels: [
              { label: 'Number of holdings', series: ['holdings'], own: true },
              { label: 'Average size, hectares', series: ['size'], own: true },
            ],
            callouts: [
              // Each panel heads with its 2015-16 value, so callouts mark the two earlier censuses.
              ...['2005-06', '2010-11'].map((x) => ({ series: 'holdings', x })),
              ...['2005-06', '2010-11'].map((x) => ({ series: 'size', x })),
            ],
            know: [
              'An operational holding is all the land used wholly or partly for agricultural production and operated as one unit by one person or with others, whoever owns it.',
              'The Agriculture Ministry announced 2021-22 figures on 9 December 2026. This historical series covers only the three censuses in Agricultural Statistics at a Glance 2024-25.',
              'The 2005-06 census leaves out Jharkhand, so part of the rise to 2010-11 is Jharkhand coming in.',
              'NSS surveys also estimate holdings, from a sample of rural households. Their figures differ from the census.',
              ASG_KNOW,
            ],
            processing: [
              'Read Table 5.1 of Agricultural Statistics at a Glance 2024-25, which reprints the Agriculture Census 2005-06, 2010-11 and 2015-16.',
              'Check that the five size groups add up to all holdings within rounding. All do.',
              'Check 1,46,454 thousand holdings and 1.08 ha in 2015-16 against Table 5.1 and the Agriculture Census portal.',
              'Multiply the number of holdings, published in thousands, by 1,000.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
  ],
  about: {
    intro:
      'Crop production, yields and Agriculture Census figures come from Agricultural Statistics at a Glance 2024-25, reproduced with DA&FW’s permission. The 2019 rural household survey (NSS round 77) counted a household as agricultural if it received more than ₹4,000 from agriculture in the previous 365 days and had at least one member self-employed in agriculture. The income and debt estimates therefore exclude households that lived solely on farm wages.',
    publisher: [
      ['DA&FW', 'The Department of Agriculture and Farmers Welfare (DA&FW), Government of India. Its Economics, Statistics and Evaluation Division publishes Agricultural Statistics at a Glance, which also reprints the Agriculture Census. Reproduced with its permission of 16 Dec 2026.'],
      ['NSO, MoSPI', 'The National Statistics Office (NSO), MoSPI. It publishes NSS Report No. 587, Situation Assessment of Agricultural Households and Land and Livestock Holdings of Households in Rural India, 2019 (NSS round 77). Its eSankhyiki API gives part of the same data.'],
    ],
    frequency: [
      ['Crop statistics', 'Agricultural Statistics at a Glance comes once a year. The 2024-25 edition gives crops to 2024-25.'],
      ['Agriculture Census', 'Usually every five years. The edition used here covers 2005-06, 2010-11 and 2015-16.'],
      ['NSS round 77', 'One survey round, January to December 2019, with two visits to each household. Report cover dated September 2021.'],
      ['Earlier rounds', 'NSS round 70 (2013) and round 59 (2003).'],
      ['Next round', 'No date published.'],
    ],
    revisions: [
      'Each edition of Agricultural Statistics at a Glance can revise recent crop values. It gives no status, advance or final, for 2024-25.',
      'The 2015-16 average holding sizes are provisional.',
      'MoSPI has one edition of Report 587.',
      'The PDF was created on 10 Mar 2023, after the cover date. MoSPI does not say what changed.',
    ],
    breaks: [
      'The 2005-06 Agriculture Census leaves out Jharkhand.',
      'Telangana has crop values from 2010-11, before it became a state in 2014.',
      'Round 77 counts rent from land leased out. Round 70 did not collect it.',
      'Round 77 adds a set of incomes after imputed expenses.',
      'MoSPI asks for due care in any comparison with round 70, so this topic shows no income trend.',
      'The 2012-13 and 2002-03 holdings come from NSS Report No. 571, as Report 587 reprints them.',
    ],
    coverage: [
      ['Crops', 'Rice, wheat and all pulses, India from 1950-51 and states from 2005-06, to 2024-25.'],
      ['Holdings', 'All operational holdings, Agriculture Census 2005-06, 2010-11 and 2015-16.'],
      ['Area', 'Rural India only. India and 28 states one by one, with Jammu and Kashmir including Ladakh.'],
      ['Income', 'July 2018 to June 2019, in rupees at current prices.'],
      ['Debt', 'Loan outstanding on the day of the first visit, January to August 2019.'],
      ['Land possessed', 'July to December 2018.'],
    ],
    missing: [
      'No crops other than rice, wheat and pulses yet, and no state production series: ASG gives state production for 2023-24 and 2024-25 only.',
      'No value for Goa, Delhi or the UTs other than Jammu and Kashmir.',
      'No livestock, crop sales, crop insurance or MSP figures yet. The API has them, but we have not made these charts yet.',
      'MoSPI states no reuse licence. DA&FW allows reuse with its permission, which this site has.',
    ],
  },
  sources: [asg2425, report587, nss77Api(16), nss77Api(24)],
  related: [
    { label: 'Jobs: Workers by broad industry', href: '/charts/employment-by-industry-history/' },
    { label: 'Living standards: Household spending by state', href: '/charts/household-spending-by-state/' },
    { label: 'Economy: Share of output by sector', href: '/charts/gva-sector-shares/' },
    { label: 'How we check: method breaks', href: '/how-we-check/#part-3' },
  ],
}

export default topic
