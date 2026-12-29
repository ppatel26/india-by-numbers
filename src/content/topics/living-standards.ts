import type { Breakpoint, Color, Series, Source, Topic } from '../types'

// Sources: research/data/living-standards/README.md, "Sources".

// Released with the press note of 30 Jan 2025; the PDF was created the same day.
const hces2023_24: Source = {
  publisher: 'NSO, MoSPI',
  release: 'NSS Report No. 592, Survey on Household Consumption Expenditure: 2023-24',
  released: '2025-01-30',
  url: 'https://www.mospi.gov.in/sites/default/files/publication_reports/Final_Report_HCES_2023-24L.pdf',
}

const hcesPress2023_24: Source = {
  publisher: 'NSO, MoSPI',
  release: 'Press note, Household Consumption Expenditure Survey: 2023-24 (detailed report)',
  released: '2025-01-30',
  url: 'https://www.mospi.gov.in/sites/default/files/press_release/HCES_Report202324_Press_Note_30012025.pdf',
}

// The press note of 30 Jan 2025 dates the report to June 2024; the PDF was created on 7 Jun 2024.
const hces2022_23: Source = {
  publisher: 'NSO, MoSPI',
  release: 'NSS Report No. 591, Survey on Household Consumption Expenditure: 2022-23',
  released: '2024-06',
  url: 'https://www.mospi.gov.in/sites/default/files/publication_reports/Report_591_HCES_2022-23New.pdf',
}

// The API gives no release date. Its values match the reports (README).
const hcesApi = (indicator: number): Source => ({
  publisher: 'NSO, MoSPI',
  release: `eSankhyiki API, Household Consumption Expenditure Survey (HCES), indicator ${indicator}`,
  released: 'not stated',
  url: `https://api.mospi.gov.in/api/hces/getHcesRecords?indicator_code=${indicator}&Format=JSON`,
})

// NSS round 79, July 2022 to June 2023. The PDF is dated 9 Oct 2024.
export const cams2022_23: Source = {
  publisher: 'NSO, MoSPI',
  release: 'NSS Report No. 590, CAMS 2022-23 (NSS round 79)',
  released: '2024-10-09',
  url: 'https://www.mospi.gov.in/sites/default/files/publication_reports/CAMS%20Report_October_N.pdf',
}

export const camsApi = (indicators: string, code: number): Source => ({
  publisher: 'NSO, MoSPI',
  release: `eSankhyiki API, NSS round 79, CAMS 2022-23 (survey code 1), ${indicators}`,
  released: 'not stated',
  url: `https://api.mospi.gov.in/api/nss-79/getNss79Records?indicator_code=${code}&survey_code=1&Format=JSON`,
})

// NSS round 76, July to December 2018. The PDF is dated 22 Nov 2019.
const nss76: Source = {
  publisher: 'NSO, MoSPI',
  release: 'NSS Report No. 584, Drinking Water, Sanitation, Hygiene and Housing Condition in India (NSS round 76)',
  released: '2019-11-22',
  url: 'https://www.mospi.gov.in/sites/default/files/publication_reports/Report_584_final_0.pdf',
}

const nss76Api: Source = {
  publisher: 'NSO, MoSPI',
  release: 'eSankhyiki API, NSS round 76 (survey code 2), indicator 16',
  released: 'not stated',
  url: 'https://api.mospi.gov.in/api/nss-76/getNss76Records?indicator_code=16&survey_code=2&Format=JSON',
}

const MPCE_STATE = 'living-standards/mpce-by-state.csv'
const MPCE_ROUNDS = 'living-standards/mpce-india-rounds.csv'
const ITEM_SHARES = 'living-standards/mpce-item-shares-india-rounds.csv'

/** Item groups of Table 3.11, as the CSV names them: 13 food groups, then 14 non-food groups. */
const FOOD_ITEMS = ['cereal', 'cereal substitutes', 'gram', 'pulses and pulse products', 'sugar and salt', 'milk and milk products', 'vegetables', 'fruits (fresh)', 'fruits (dry)', 'egg, fish and meat', 'edible oil', 'spices', 'beverages, processed food, etc.']
const NON_FOOD_ITEMS = ['pan, tobacco and intoxicants', 'fuel and light', 'toilet articles and other household consumables', 'education', 'medical (hospitalisation)', 'medical (non-hospitalisation)', 'conveyance', 'consumer services excluding conveyance', 'entertainment', 'rent', 'other taxes and cesses', 'clothing and bedding', 'footwear', 'durable goods']
const ITEM_LABELS: Readonly<Record<string, string>> = {
  cereal: 'Cereals',
  'cereal substitutes': 'Cereal substitutes',
  gram: 'Gram',
  'pulses and pulse products': 'Pulses',
  'sugar and salt': 'Sugar and salt',
  'milk and milk products': 'Milk',
  vegetables: 'Vegetables',
  'fruits (fresh)': 'Fresh fruit',
  'fruits (dry)': 'Dry fruit',
  'egg, fish and meat': 'Egg, fish and meat',
  'edible oil': 'Edible oil',
  spices: 'Spices',
  'beverages, processed food, etc.': 'Beverages and processed food',
  'pan, tobacco and intoxicants': 'Paan and tobacco',
  'fuel and light': 'Fuel and light',
  'toilet articles and other household consumables': 'Toiletries and consumables',
  education: 'Education',
  'medical (hospitalisation)': 'Hospital care',
  'medical (non-hospitalisation)': 'Other medical',
  conveyance: 'Conveyance',
  'consumer services excluding conveyance': 'Consumer services',
  entertainment: 'Entertainment',
  rent: 'Rent',
  'other taxes and cesses': 'Taxes and cesses',
  'clothing and bedding': 'Clothing and bedding',
  footwear: 'Footwear',
  'durable goods': 'Durable goods',
}
const FOOD_STATE = 'living-standards/food-share-by-state.csv'
const GINI = 'living-standards/gini-mpce.csv'
const AMENITIES = 'living-standards/household-amenities-by-state.csv'
const INTERNET = 'living-standards/internet-and-ict-skills-by-state.csv'
const CHECKED = '2026-11-25'

/** HCES values without imputation: the set that compares with surveys before 2022-23. */
const HCES = { period: '2023-24', imputation: 'without' } as const

/** Survey rounds with one method: MRP to 2004-05, MMRP to 2011-12, HCES from 2022-23. */
const ROUNDS = [
  ['mrp', ['1999-00', '2004-05']],
  ['mmrp', ['2009-10', '2011-12']],
  ['hces', ['2022-23', '2023-24']],
] as const

/** Both breaks on the spending and food lines. */
const ROUND_BREAKS: readonly Breakpoint[] = [
  { x: '2009-10', before: 'Mixed recall', label: 'New recall' },
  { x: '2022-23', before: 'NSS', label: 'HCES' },
]
const ROUND_NOTE = 'The survey used mixed recall through 2004–05 and modified mixed recall from 2009–10. HCES introduced three visits in 2022–23. Spending excludes the imputed value of free welfare items.'

export const SECTORS = [
  ['rural', 'Rural', 's4'],
  ['urban', 'Urban', 's5'],
] as const satisfies readonly (readonly [string, string, Color])[]

/** One line per sector and method, so no line joins values across a method break. */
const roundSeries = (file: string, where: Record<string, string>): Series[] =>
  SECTORS.flatMap(([sector, label, color]) =>
    ROUNDS.map(([method, periods]) => ({ key: `${sector}-${method}`, label, color, file, where: { ...where, sector, period: periods } })),
  )

const HCES_BREAK_KNOW =
  'MoSPI lists four changes from HCES 2022-23: about 405 items instead of about 347, three questionnaires instead of one, three monthly visits instead of one, and computer-assisted interviews. It says to note these when comparing with 2011-12 and earlier.'

export const SMALL_SAMPLE_KNOW =
  'MoSPI warns that small states and UTs have small samples. CAMS surveyed 80 urban households in Chandigarh, 159 in Lakshadweep and 160 in Ladakh.'

/** Women and men, everyone in the age group, rural and urban together. */
export const sexSeries = (file: string, where: Record<string, string>): Series[] => [
  { key: 'female', label: 'Women', color: 's3', file, where: { ...where, sex: 'female', sector: 'rural+urban' }, x: 'geography' },
  { key: 'male', label: 'Men', color: 's2', file, where: { ...where, sex: 'male', sector: 'rural+urban' }, x: 'geography' },
  // The Map tab, the sort and the headline figure; not drawn.
  { key: 'person', label: 'Everyone', color: 'ink', hidden: true, file, where: { ...where, sex: 'person', sector: 'rural+urban' }, x: 'geography' },
]

const SKILLS = [
  ['used internet in last 3 months', 'Used the internet'],
  ['sent messages with attached files in last 3 months', 'Sent a message with a file'],
  ['used copy and paste in last 3 months', 'Used copy and paste'],
  ['can send or receive email', 'Can send or receive email'],
] as const

const topic: Topic = {
  slug: 'living-standards',
  name: 'Living standards',
  hindi: 'जीवन स्तर',
  question: 'How do living standards differ between rural and urban India?',
  standfirst:
    'In 2023-24, monthly spending averaged ₹4,122 per person in rural India and ₹6,996 in urban India. Food took a larger share of the smaller rural budget.',
  figures: [
    { chart: 'household-spending-by-state', series: 'rural', x: 'india', label: 'Rural spending per person, a month' },
    { chart: 'clean-cooking-fuel-by-state', label: 'Households that cook with clean fuel' },
    { chart: 'internet-use-women-and-men', series: 'person', x: 'india', label: 'Used the internet in the last 3 months, ages 15+' },
  ],
  nextRelease: 'not announced',
  parts: [
    {
      title: 'How much do households spend per person?',
      lede: 'In 2023-24, estimated spending per person was higher in towns than in villages in every state and union territory.',
      blocks: [
        {
          chart: {
            kind: 'dots',
            slug: 'household-spending-by-state',
            checked: CHECKED,
            title: 'Household spending per person by state, rural and urban, 2023-24',
            subtitle: 'Monthly per capita consumption expenditure (MPCE), rupees at current prices, by state and UT.',
            punches: { office: 'MoSPI', unit: '₹ a month', period: '2023-24' },
            status: ['Survey estimate'],
            note: 'Values without imputation for free items. Small states and UTs have wide margins of error.',
            sources: [hces2023_24, hcesApi(1)],
            format: { unit: '₹', decimals: 0 },
            by: 'geography',
            pin: ['india'],
            sortBy: 'rural',
            map: { series: 'rural', scale: 'seq' },
            series: [
              { key: 'rural', label: 'Rural', color: 's4', file: MPCE_STATE, where: { ...HCES, sector: 'rural' }, x: 'geography' },
              { key: 'urban', label: 'Urban', color: 's5', file: MPCE_STATE, where: { ...HCES, sector: 'urban' }, x: 'geography' },
            ],
            know: [
              'MPCE is the consumption of a household in a month divided by the number of people in it. It counts what a household buys, grows or receives, not what it earns.',
              'HCES 2023-24 ran from August 2023 to July 2024 and covered 2,61,953 households.',
              'MoSPI also publishes values with imputation, which add a value for free items from welfare schemes, such as PDS grain and free laptops. With imputation, rural MPCE was ₹4,247 in 2023-24. This chart uses the values without imputation, which compare with earlier surveys.',
              'The relative standard error is under 5% for most states, but 16.87% for urban Telangana, 13.42% for rural Dadra and Nagar Haveli and Daman and Diu and 11.52% for urban Chandigarh.',
              'Values are in current prices. MoSPI deflates only the India values, not the state values.',
            ],
            processing: [
              'Read indicator 1 of the HCES dataset from the MoSPI eSankhyiki API.',
              'Check all 148 cells of Statement 1 in NSS Report No. 592 and NSS Report No. 591. All agree.',
              'Read the relative standard errors from Table C1 of each report.',
              'Match state names to the site geography table.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'The state figures use prices at the time of each survey. For India as a whole, the survey also reports spending at 2011-12 prices so that a rise in prices does not count as a rise in consumption.',
        },
        {
          chart: {
            kind: 'line',
            slug: 'household-spending-over-time',
            checked: CHECKED,
            title: 'Household spending per person in India, 1999-00 to 2023-24',
            subtitle: 'Monthly spending per person in rural and urban India, adjusted to 2011–12 prices.',
            punches: { office: 'MoSPI', unit: '₹ at 2011-12 prices', period: '2023-24' },
            status: ['Survey estimate', 'Method break'],
            note: ROUND_NOTE,
            sources: [hces2023_24],
            format: { unit: '₹', decimals: 0 },
            y: { min: 0 },
            joined: true,
            breaks: ROUND_BREAKS,
            series: roundSeries(MPCE_ROUNDS, { geography: 'india', prices: '2011-12 prices' }),
            know: [
              'MoSPI converts each round to 2011-12 prices with its own price indices: CPI for agricultural and industrial workers before 2011-12, and CPI rural and urban after it.',
              'At current prices, rural MPCE was ₹1,430 in 2011-12 and ₹4,122 in 2023-24. Urban MPCE was ₹2,630 and ₹6,996.',
              HCES_BREAK_KNOW,
              'The 1999-00 and 2004-05 rounds use the mixed recall period (MRP). From 2009-10, MoSPI uses the modified mixed recall period (MMRP).',
              'The estimates exclude the imputed value of free welfare items.',
            ],
            processing: [
              'Read Table 3.3 of NSS Report No. 592: India, rural and urban, current prices and 2011-12 prices.',
              'Check the 2022-23 and 2023-24 values at current prices against indicator 1 of the HCES API.',
              'Keep each method on its own line.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'What share of spending goes on food?',
      lede: 'In 2023-24, food took a larger share of a smaller budget in rural India. It accounted for 47.04% of monthly spending of ₹4,122 per person in villages and 39.68% of ₹6,996 in towns.',
      blocks: [
        {
          chart: {
            kind: 'line',
            slug: 'food-share-of-spending',
            checked: CHECKED,
            title: 'Share of household spending on food in India, 1999-00 to 2023-24',
            subtitle: 'Food as a share of monthly per capita consumption expenditure, rural and urban, India.',
            punches: { office: 'MoSPI', unit: '% of MPCE', period: '2023-24' },
            status: ['Survey estimate', 'Method break'],
            note: ROUND_NOTE,
            sources: [hces2023_24, hcesApi(4)],
            format: { unit: '%', decimals: 2 },
            y: { min: 0, max: 70, step: 10 },
            joined: true,
            breaks: ROUND_BREAKS,
            series: roundSeries(ITEM_SHARES, { geography: 'india', item_group: 'food: total' }),
            know: [
              'Food covers cereals, pulses, milk, sugar and salt, edible oil, egg, fish and meat, vegetables, fruit, spices, beverages and processed food.',
              HCES_BREAK_KNOW,
              'The estimates exclude the imputed value of free welfare items.',
            ],
            processing: [
              'Read Tables 3.11R and 3.11U of NSS Report No. 592, row "food: total".',
              'Check the 2022-23 and 2023-24 values against indicator 4 of the HCES API.',
              'Keep each method on its own line.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'The largest rural food category includes beverages, processed food and purchased meals. Outside food, transport took the largest share.',
        },
        {
          chart: {
            kind: 'treemap',
            slug: 'rural-spending-by-item',
            checked: CHECKED,
            title: 'What rural households spend on, India, 2023-24',
            subtitle: 'Share of monthly per capita consumption expenditure in villages, by item group, food and non-food.',
            punches: { office: 'MoSPI', unit: '% of MPCE', period: '2023-24' },
            status: ['Survey estimate'],
            note: 'Beverages and processed food include purchased meals. The paan and tobacco group includes intoxicants. Spending excludes the imputed value of free welfare items.',
            sources: [hces2023_24],
            format: { unit: '%', decimals: 2 },
            by: 'item_group',
            rowHead: 'Item group',
            parent: { column: 'item_group', groups: { ...Object.fromEntries(FOOD_ITEMS.map((k) => [k, 'Food'])), ...Object.fromEntries(NON_FOOD_ITEMS.map((k) => [k, 'Non-food'])) } },
            labels: ITEM_LABELS,
            colors: { Food: 's6', 'Non-food': 's7' },
            series: [
              { key: 'share', label: 'Share of spending', color: 'other', file: ITEM_SHARES, x: 'item_group', where: { geography: 'india', period: '2023-24', sector: 'rural', item_group: [...FOOD_ITEMS, ...NON_FOOD_ITEMS] } },
              { key: 'total', label: 'Total expenditure, as published', color: 'ink', hidden: true, file: ITEM_SHARES, x: 'item_group', where: { geography: 'india', period: '2023-24', sector: 'rural', item_group: 'total expenditure' } },
            ],
            know: [
              'Each tile is one item group of Table 3.11R, sized by its share of monthly per capita consumption expenditure.',
              'The 13 food groups add up to the food total, 47.04%, and the 14 non-food groups to 52.96%. The chart draws the groups only, so no total is counted twice.',
              'Table 3.11 joins sugar and salt, and toilet articles and other household consumables, as published.',
              'Values are without imputation for free items, such as grain from the public distribution system.',
            ],
            processing: [
              'Read Table 3.11R of NSS Report No. 592: India, rural, 2023-24.',
              'Check that the food groups add up to "food: total" and the non-food groups to "non-food: total". Both agree.',
              'Group the tiles by food and non-food. The shares of the two groups in the strips are derived: the sum of their parts.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'In 2023-24, food took more than half of rural spending in eight states and UTs, including Bihar.',
        },
        {
          chart: {
            kind: 'dots',
            slug: 'food-share-by-state',
            checked: CHECKED,
            title: 'Share of rural household spending on food by state, 2023-24',
            subtitle: 'Food as a share of monthly per capita consumption expenditure in villages, by state and UT.',
            punches: { office: 'MoSPI', unit: '% of MPCE', period: '2023-24' },
            status: ['Survey estimate'],
            note: 'Rural households, values without imputation. Small states and UTs have wide margins of error.',
            sources: [hces2023_24, hcesApi(4)],
            format: { unit: '%', decimals: 2 },
            series: [{ key: 'rural', label: 'Food share, rural', color: 'ink', file: FOOD_STATE, where: { ...HCES, sector: 'rural', item_group: 'food' } }],
            pin: ['india'],
            axis: { min: 40, max: 60, step: 5 },
            map: { series: 'rural', scale: 'seq' },
            know: [
              'The share is food spending divided by all consumption spending, for rural households.',
              'In towns, the India share was 39.68%. It was highest in Lakshadweep (54.10%) and Ladakh (52.63%).',
            ],
            processing: [
              'Read the "Food Total" category of indicator 4 of the HCES API.',
              'Check the values against rows 15 and 31 of Statements 4R, 4U, 11R and 11U of NSS Reports No. 592 and 591. All 1,184 cells agree.',
              'Match state names to the site geography table.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'A large gap between states need not mean much changed within them. Between the two surveys, the rural food share rose by at least two percentage points in five states and UTs. Only Tripura recorded a fall that large.',
        },
        {
          chart: {
            kind: 'slope',
            slug: 'food-share-change-by-state',
            checked: CHECKED,
            title: 'Share of rural household spending on food by state, 2022-23 and 2023-24',
            subtitle: 'Food as a share of monthly per capita consumption expenditure in villages, by state and UT, two HCES rounds.',
            punches: { office: 'MoSPI', unit: '% of MPCE', period: '2022-23 and 2023-24' },
            status: ['Survey estimate'],
            note: 'Rural households, values without imputation. States and UTs are ranked by change in percentage points (pp). Small states and UTs have wide margins of error.',
            tableCopy: { note: 'Rural households, values without imputation. Change is the 2023-24 share minus the 2022-23 share, in percentage points (pp). Small states and UTs have wide margins of error.' },
            sources: [hces2023_24, hces2022_23, hcesApi(4)],
            format: { unit: '%', decimals: 2 },
            series: [
              { key: '2022-23', label: '2022-23', color: 'slate', file: FOOD_STATE, where: { period: '2022-23', imputation: 'without', sector: 'rural', item_group: 'food' } },
              { key: '2023-24', label: '2023-24', color: 'ink', file: FOOD_STATE, where: { period: '2023-24', imputation: 'without', sector: 'rural', item_group: 'food' } },
            ],
            know: [
              'The share is food spending divided by all consumption spending, for rural households.',
              'HCES 2022-23 and HCES 2023-24 used the same design: the same item list, three questionnaires over three visits, and computer-assisted interviews. So the two rounds are comparable. Rounds before 2022-23 are not.',
              'A one-year change of a point or two can come from sampling. Small states and UTs have wide margins of error.',
              'The change is derived: the 2023-24 value minus the 2022-23 value, in percentage points.',
            ],
            processing: [
              'Read the "Food Total" category of indicator 4 of the HCES API, rural, without imputation, for both rounds.',
              'Check the values against Statement 4R of NSS Reports No. 592 and 591, as for the food share map.',
              'Derived: subtract the 2022-23 value from the 2023-24 value for the change.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How evenly is spending distributed?',
      lede: 'From 2022-23 to 2023-24, spending per person became more equal within both rural and urban India. It remained more unequal in towns than in villages.',
      blocks: [
        {
          chart: {
            kind: 'line',
            slug: 'consumption-inequality',
            checked: CHECKED,
            title: 'Inequality of household spending in India, 2011-12 to 2023-24',
            subtitle: 'Gini coefficient of monthly spending per person in rural and urban areas.',
            punches: { office: 'MoSPI', unit: 'Gini, 0 to 1', period: '2023-24' },
            status: ['Survey estimate', 'Method break'],
            note: 'Zero means everyone spent the same amount. Higher values mean more inequality. The survey method changed after 2011–12.',
            sources: [hces2023_24, hcesApi(9)],
            format: { decimals: 3 },
            y: { min: 0, max: 0.4, step: 0.1 },
            breaks: [{ x: '2022-23', label: 'HCES starts in 2022-23' }],
            // Separate the single NSS round from the two comparable HCES rounds.
            series: ([['rural', 'Rural', 's4'], ['urban', 'Urban', 's5']] as const).flatMap(([sector, label, color]) =>
              [['2011-12'], ['2022-23', '2023-24']].map((period, i) => ({
                key: i ? sector : `${sector}-nss`,
                label,
                color,
                file: GINI,
                where: { geography: 'india', sector, imputation: 'without', period },
              })),
            ),
            callouts: [
              { series: 'urban-nss', x: '2011-12' }, { series: 'rural-nss', x: '2011-12' },
              { series: 'urban', x: '2022-23' }, { series: 'rural', x: '2022-23' },
            ],
            know: [
              'The Gini coefficient measures inequality of consumption spending, not of income or wealth.',
              HCES_BREAK_KNOW,
              'Values are without imputation for free items. With imputation, the 2023-24 values were 0.230 for rural and 0.279 for urban India.',
            ],
            processing: [
              'Read the 2011-12 values from Table 3.15 of NSS Report No. 592. Table 3.15 of NSS Report No. 591 gives the same values.',
              'Read 2022-23 and 2023-24 from indicator 9 of the HCES API, and check them against Statements 9 and 15 of each report.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How common are clean cooking fuels and improved water sources?',
      lede: 'Among households with cooking facilities in 2022-23, 92.9% in towns and 49.3% in villages cooked mainly with clean fuel.',
      blocks: [
        {
          chart: {
            kind: 'states',
            slug: 'clean-cooking-fuel-by-state',
            checked: CHECKED,
            title: 'Households that cook with clean fuel by state, 2022-23',
            subtitle: 'Share of households whose main cooking fuel is LPG, natural gas, biogas, electricity or solar, by state and UT.',
            punches: { office: 'MoSPI', unit: '% households', period: '2022-23' },
            status: ['Survey estimate'],
            note: 'The share counts households with a cooking arrangement. Small states and UTs have small samples.',
            sources: [cams2022_23, camsApi('indicator 27', 27)],
            format: { unit: '%', decimals: 1 },
            data: { file: AMENITIES, where: { measure: 'clean fuel for cooking', sector: 'rural+urban' }, x: 'geography' },
            open: 'map',
            scale: 'seq',
            better: 'high',
            short: 'Clean cooking fuel',
            know: [
              'Clean fuel means that the main source of energy for cooking is LPG or other natural gas, gobar gas or other biogas, electricity (solar and wind included) or a solar cooker.',
              'In rural Jharkhand, 18.1% of households cooked with clean fuel.',
              'CAMS 2022-23 (NSS round 79) ran from July 2022 to June 2023.',
              SMALL_SAMPLE_KNOW,
            ],
            processing: [
              'Read indicator 27 of NSS round 79, survey code 1, from the eSankhyiki API.',
              'Check every value in Table 25 of NSS Report No. 590. All agree.',
              'Match state names to the site geography table.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'The rural and urban figures were closer for drinking water. In 2022-23, 94.9% of rural households and 97.5% of urban households relied mainly on an improved source, such as a tap or a protected well.',
        },
        {
          chart: {
            kind: 'dots',
            slug: 'improved-drinking-water-by-state',
            checked: CHECKED,
            title: 'Households with an improved source of drinking water by state, 2018 and 2022-23',
            subtitle: 'Share of households whose main source of drinking water is an improved source, by state and UT.',
            punches: { office: 'MoSPI', unit: '% households', period: '2022-23' },
            status: ['Survey estimate'],
            note: 'Filled dots: CAMS 2022-23. Rings: NSS round 76, July to December 2018. In 2018, Jammu and Kashmir included Ladakh.',
            tableCopy: { note: 'The 2022-23 estimates are from CAMS and the 2018 estimates from NSS round 76 (July to December). In 2018, Jammu and Kashmir included Ladakh.' },
            sources: [cams2022_23, camsApi('indicator 28', 28), nss76, nss76Api],
            format: { unit: '%', decimals: 1 },
            by: 'geography',
            pin: ['india'],
            hollow: ['nss-2018'],
            sortBy: 'cams-2022-23',
            map: { series: 'cams-2022-23', scale: 'seq', better: 'high' },
            series: [
              {
                key: 'cams-2022-23',
                label: '2022-23',
                color: 'ink',
                file: AMENITIES,
                where: { measure: 'improved principal source of drinking water', period: '2022-23', sector: 'rural+urban' },
                x: 'geography',
              },
              {
                key: 'nss-2018',
                label: '2018',
                color: 'slate',
                file: AMENITIES,
                where: { measure: 'improved principal source of drinking water', period: '2018', sector: 'rural+urban' },
                x: 'geography',
                note: 'note',
              },
            ],
            know: [
              'Improved sources are 12 of 17 source types: bottled water, piped water into the dwelling, yard or plot, piped water from a neighbour, a public tap, a tube well, a hand pump, a protected well, a public or private tanker truck, a protected spring and rainwater collection.',
              'Both surveys use the same 17 source types and the same 12 improved types. The 2018 round ran for six months and CAMS for twelve.',
              'The 2018 values have no row for Ladakh, then part of Jammu and Kashmir, or for Dadra and Nagar Haveli and Daman and Diu, then two UTs.',
              'The API swaps the 2018 values of Tripura and Uttarakhand. We use the values in the report.',
              SMALL_SAMPLE_KNOW,
            ],
            processing: [
              'Read indicator 28 of NSS round 79 and indicator 16 of NSS round 76 from the eSankhyiki API.',
              'Check 2022-23 against Table 26 of NSS Report No. 590 and 2018 against Statement 6.1 of NSS Report No. 584.',
              'Use the report values for Tripura and Uttarakhand in 2018.',
              'Match state names to the site geography table.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How does internet use differ between women and men?',
      lede: 'In 2022-23, an estimated 49.3% of women aged 15 and over and 65.5% of men the same age reported using the internet in the previous three months.',
      blocks: [
        {
          chart: {
            kind: 'dots',
            slug: 'internet-use-women-and-men',
            checked: CHECKED,
            title: 'Internet use by state, women and men, 2022-23',
            subtitle: 'Share of people aged 15 and over who used the internet in the last 3 months, by state and UT.',
            punches: { office: 'MoSPI', unit: '% aged 15+', period: '2022-23' },
            status: ['Survey estimate'],
            note: 'Rural and urban together. Small states and UTs have small samples.',
            sources: [cams2022_23, camsApi('indicator 19', 19)],
            format: { unit: '%', decimals: 1 },
            by: 'geography',
            pin: ['india'],
            sortBy: 'person',
            axis: { min: 0, max: 100 },
            map: { series: 'person', scale: 'seq', better: 'high' },
            series: sexSeries(INTERNET, { measure: 'used internet in last 3 months', age_group: '15+' }),
            know: [
              'The measure counts people who used the internet in the last 3 months.',
              'Women used the internet least in Bihar (40.1%) and Odisha (40.8%), and most in Mizoram (91.5%).',
              SMALL_SAMPLE_KNOW,
            ],
            processing: [
              'Read indicator 19 of NSS round 79, survey code 1, from the eSankhyiki API.',
              'Check every value in Table 17 of NSS Report No. 590, for all three age groups. All agree.',
              'Match state names to the site geography table.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'Among women aged 15 to 24, 78.3% had used the internet in the past three months, but only 43.9% said they could send or receive email.',
        },
        {
          chart: {
            kind: 'bars',
            slug: 'digital-skills',
            checked: CHECKED,
            title: 'Digital skills of young people in India, women and men, 2022-23',
            subtitle: 'Digital activities in the past three months and self-reported email ability among people aged 15 to 24 in India.',
            punches: { office: 'MoSPI', unit: '% aged 15-24', period: '2022-23' },
            status: ['Survey estimate'],
            note: 'Email is a skill the person says they have. The other tasks were done in the last 3 months.',
            sources: [cams2022_23, camsApi('indicators 19, 21, 22 and 23', 19)],
            format: { unit: '%', decimals: 1 },
            by: 'measure',
            rowHead: 'Task',
            order: SKILLS.map(([m]) => m),
            labels: Object.fromEntries(SKILLS),
            series: [
              { key: 'female', label: 'Women', color: 's3', file: INTERNET, where: { geography: 'india', age_group: '15-24', sex: 'female', sector: 'rural+urban', measure: SKILLS.map(([m]) => m) } },
              { key: 'male', label: 'Men', color: 's2', file: INTERNET, where: { geography: 'india', age_group: '15-24', sex: 'male', sector: 'rural+urban', measure: SKILLS.map(([m]) => m) } },
            ],
            know: [
              'CAMS gives each task for ages 15 to 24, 15 to 29 and 15 and over. This chart shows ages 15 to 24.',
              'For email, the survey asked whether the person can send or receive email. For the other tasks, it asked whether they did them in the last 3 months.',
              'Among everyone aged 15 and over, 43.4% could send or receive email.',
            ],
            processing: [
              'Read indicators 19, 21, 22 and 23 of NSS round 79, survey code 1, from the eSankhyiki API.',
              'Check the values against Tables 17, 19, 20 and 21 of NSS Report No. 590. All agree.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
  ],
  about: {
    intro:
      'These surveys measure household spending, amenities and access to services. Spending includes the value of food households grow for themselves. It does not measure income.',
    publisher: [
      ['NSO, MoSPI', 'Publishes the Household Consumption Expenditure Survey (HCES), CAMS 2022-23 (NSS round 79) and NSS round 76 on drinking water and housing.'],
    ],
    frequency: [
      ['HCES', '2022-23 and 2023-24. The round before was in 2011-12. The 2023-24 report came out on 30 Jan 2025.'],
      ['CAMS', '2022-23. Report on 9 Oct 2024.'],
      ['NSS round 76', 'Report on 22 Nov 2019.'],
      ['Next rounds', 'No release date published.'],
    ],
    revisions: ['This page uses the first published edition of each report.'],
    breaks: [
      'HCES 2022-23 changed the method from the 2011-12 round: about 405 items instead of about 347, three questionnaires instead of one, three monthly visits instead of one, and computer-assisted interviews instead of pen and paper.',
      'Spending has a second break between 2004-05 and 2009-10, when the recall period changed.',
      'Drinking water uses one definition in 2018 and 2022-23, but the 2018 round ran for six months.',
    ],
    coverage: [
      'India and all 36 states and UTs, rural and urban.',
      'Spending is in rupees per person per month, at current prices. Only India has values at 2011-12 prices.',
      'Internet use covers ages 15 and over. Digital skills cover ages 15 to 24.',
      'State series start in 2022-23, except drinking water (2018).',
    ],
    missing: [
      'No income, poverty line or housing stock.',
      'No ownership of durable goods such as fridges or vehicles: HCES publishes no table on it.',
      'Small states and UTs have small samples and wide errors.',
      'No publisher states a reuse licence.',
    ],
  },
  sources: [hces2023_24, hcesPress2023_24, hces2022_23, hcesApi(1), hcesApi(4), hcesApi(9), cams2022_23, camsApi('indicators 19, 21 to 23, 27 and 28', 19), nss76, nss76Api],
  related: [
    { label: 'Household finance: accounts and debt', href: '/household-finance/' },
    { label: 'Prices: Consumer price inflation by state', href: '/charts/cpi-inflation-by-state/' },
    { label: 'Economy: Income per person by state', href: '/charts/income-per-person-by-state/' },
    { label: 'Education: Mean years of schooling by state', href: '/charts/mean-years-of-schooling-by-state/' },
    { label: 'Jobs: Women in the labour force by state', href: '/charts/women-labour-force-by-state/' },
    { label: 'How we check: method breaks', href: '/how-we-check/#part-3' },
  ],
}

export default topic
