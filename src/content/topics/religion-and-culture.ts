import type { Series, Source, Topic } from '../types'

// Data: research/data/religion-culture/README.md.

/** Each religion keeps one colour across the page (chart 1.1 and the by-state chart). */
const RELIGION_COLORS = {
  Hindu: 's1',
  Muslim: 's2',
  Christian: 's3',
  Sikh: 's8',
  Buddhist: 's5',
  Jain: 'other',
  'Other religions and persuasions': 'ink',
  'Religion not stated': 'rule',
} as const

const C01_URL =
  'https://censusindia.gov.in/nada/index.php/catalog/11361/download/14474/DDW00C-01%20MDDS.XLS'
const C16_URL =
  'https://censusindia.gov.in/nada/index.php/catalog/10191/download/13303/DDW-C16-STMT-MDDS-0000.XLSX'

const c01: Source = {
  publisher: 'ORGI',
  release: 'Census of India 2011, Table C-01, Population by religious community',
  released: '2021-01-21',
  url: C01_URL,
}

const c01States: Source = {
  ...c01,
  release: 'Census of India 2011, Table C-01, Population by religious community, India and States',
}

const c01Appendix: Source = {
  publisher: 'ORGI',
  release: 'Census of India 2011, Table C-01 Appendix, communities under "Other religions and persuasions"',
  released: '2021-01-21',
  url: 'https://censusindia.gov.in/nada/index.php/catalog/11398/download/14511/DDW00C-01%20Appendix%20MDDS.xlsx',
}

const c01Census2001: Source = {
  publisher: 'ORGI',
  release: 'Census of India 2001, Table C-01, Population by religious community, India and States',
  released: '2021-02-13',
  url: 'https://censusindia.gov.in/nada/index.php/catalog/21462/download/24594/PC01_C01_00.xls',
}

const historicalReligion: Source[] = [
  {
    publisher: 'ORGI',
    release: 'Census 1961, Paper 1 of 1963, religion, India totals for 1951',
    released: '1963',
    url: 'https://censusindia.gov.in/nada/index.php/catalog/31326/download/34507/53027_1961_REL.pdf',
  },
  {
    publisher: 'ORGI',
    release: 'Census 1971, Religion, Statement I, India totals for 1961 and 1971',
    released: '1972',
    url: 'https://censusindia.gov.in/nada/index.php/catalog/31626/download/34807/24477_1971_REI.pdf',
  },
  {
    publisher: 'ORGI',
    release: 'Census 1981, Paper 3 of 1984, Table HH-15, Household population by religion of head of household',
    released: '1984',
    url: 'https://censusindia.gov.in/nada/index.php/catalog/30879/download/34060/26795_1981_HH.pdf',
  },
  {
    publisher: 'ORGI',
    release: 'Census 1991, Table C-9, Religion, India',
    released: '2021-11-17',
    url: 'https://censusindia.gov.in/nada/index.php/catalog/35737/download/39400/1991-C09T-0100.xlsx',
  },
  {
    publisher: 'ORGI',
    release: 'Census 1991, Religion, Paper 1 of 1995, coverage notes for Table C-9',
    released: '1995',
    url: 'https://censusindia.gov.in/nada/index.php/catalog/32995/download/36813/48848_1991_REL.pdf',
  },
]

const h01: Source = {
  publisher: 'ORGI',
  release: 'Census of India 2011, Table H-01, Census houses and the uses to which they are put, India and States',
  released: '2021-01-19',
  url: 'https://censusindia.gov.in/nada/index.php/catalog/9939/download/13051/DDW-HL0101-0000.xls',
}

const h01Census2001: Source = {
  publisher: 'ORGI',
  release: 'Census of India 2001, Table H-01, Census houses and the uses to which they are put, 35 state files',
  released: '2021-02-13',
  url: 'https://censusindia.gov.in/nada/index.php/catalog/?sk=PC01_H01',
}

const a02States: Source = {
  publisher: 'ORGI',
  release: 'Census of India 2011, Table A-02, Decadal variation in population 1901-2011, India and States',
  released: '2022-06-01',
  url: 'https://censusindia.gov.in/nada/index.php/catalog/43333/download/47001/00%20A%202-India.xls',
}

const CHECKED = '2026-11-30'

const nss597: Source = {
  publisher: 'NSO, MoSPI',
  release: 'NSS Report 597, Domestic Tourism in India (NSS round 80, July 2025 to June 2026), Statement 3.2',
  released: '2026-09-23',
  url: 'https://www.mospi.gov.in/uploads/publications_reports/publications_reports1790160086463_10b96a4e-35b0-416b-83b7-9cb3b364ca8c_DomesticTourism_report_597_(1).pdf',
}

const smvdsbReport: Source = {
  publisher: 'Shri Mata Vaishno Devi Shrine Board',
  release: 'Administrative Report 2023-24, section 6.1, number of pilgrims by year',
  released: 'not stated',
  url: 'https://www.maavaishnodevi.org/sites/default/files/2023-08/Administrative_Report_2023-24.pdf',
}

const smvdsbWeb: Source = {
  publisher: smvdsbReport.publisher,
  release: 'Yatra Statistics, monthly totals for 2024 and 2025 (web page, updated October 2026)',
  released: 'not stated',
  url: 'https://www.maavaishnodevi.org/yatrastatistics',
}

const jkDigest: Source = {
  publisher: 'Directorate of Economics and Statistics, Jammu and Kashmir',
  release: 'Digest of Statistics 2024-25, Table 27.03, yatris to the Vaishno Devi and Amarnath holy caves',
  released: 'not stated',
  url: 'https://ecostatjk.nic.in/pdf/publications/digeststat/Digest%20of%20Statistics%202024-25.pdf',
}

const hajRecord: Source = {
  publisher: 'Haj Committee of India',
  release: 'Previous record: Haj quota and pilgrims proceeded, 1990 to 2026 (web page, read 30 Nov 2026)',
  released: 'not stated',
  url: 'https://hajcommittee.gov.in/previous-record/',
}

const PILGRIM_PURPOSES = [
  ['pilgrimage-religious', 'Pilgrimage and religious'],
  ['health-medical', 'Health and medical'],
  ['holidaying-leisure-recreation', 'Holiday, leisure and recreation'],
  ['shopping', 'Shopping'],
] as const

const tripSeries = (sector: string, label: string, color: Series['color']): Series => ({
  key: sector,
  label,
  color,
  file: 'transport/tourism-india-2025-26.csv',
  where: { measure: 'overnight-trips-per-100-households', reference_period: '365-days', sector, purpose: PILGRIM_PURPOSES.map(([k]) => k) },
  x: 'purpose',
})

const AMARNATH_YEARS = Array.from({ length: 30 }, (_, i) => String(1995 + i))

const c16: Source = {
  publisher: 'ORGI',
  release: 'Census of India 2011, Table C-16, Population by mother tongue (language statement)',
  released: '2022-07-04',
  url: C16_URL,
}

const c16States: Source = {
  ...c16,
  release: 'Census of India 2011, Table C-16, Population by mother tongue, India and States',
}

const gazette4505: Source = {
  publisher: 'ORGI',
  release: 'Gazette S.O. 4505(E), questions for Census 2027 phase II',
  released: '2026-08-14',
  url: 'https://censusindia.gov.in/nada/index.php/catalog/47163/download/51410/GAZ_NOTIFICATION_15.pdf',
}

const gazette5913: Source = {
  publisher: 'ORGI',
  release: 'Gazette S.O. 5913(E), Census 2027 count in most states',
  released: '2026-10-30',
  url: 'https://censusindia.gov.in/nada/index.php/catalog/47179/download/51426/GAZ_NOTIFICATION_20.pdf',
}

const RELIGIONS = [
  'Hindu',
  'Muslim',
  'Christian',
  'Sikh',
  'Buddhist',
  'Jain',
  'Other religions and persuasions',
  'Religion not stated',
] as const

const RELIGION_TREND = 'religion-culture/religion-india-1951-2011.csv'

const trendLabel = (religion: (typeof RELIGIONS)[number]) => {
  if (religion === 'Other religions and persuasions') return 'Other religions'
  if (religion === 'Religion not stated') return 'Not stated'
  return religion
}

const religionTrend: Series[] = RELIGIONS.flatMap((religion, i) =>
  ([
    ['early', ['1951', '1961', '1971']],
    ['household', ['1981']],
    ['later', ['1991', '2001', '2011']],
  ] as const).map(([key, years]) => ({
    key: `religion-${i}-${key}`,
    label: trendLabel(religion),
    color: 'ink' as const,
    file: RELIGION_TREND,
    where: { religion, period: years },
    y: 'share_pct',
  })),
)

const religionOthers1951: Series = {
  key: 'others-1951',
  label: '1951 Others',
  hidden: true,
  color: 'slate',
  file: RELIGION_TREND,
  where: { religion: 'Others' },
  y: 'share_pct',
}

const religionTrendKeys = (label: string) => religionTrend.filter((s) => s.label === label).map((s) => s.key)

const RELIGION_BY_STATE = 'religion-culture/religion-by-state-2011.csv'

const PLACES_OF_WORSHIP = 'religion-culture/places-of-worship-by-state-2001-2011.csv'

const CENSUS_UNITS = 'DNH & DD combines Dadra and Nagar Haveli with Daman and Diu. Andhra Pradesh includes Telangana and Jammu and Kashmir includes Ladakh.'

const religionSeries = (religion: (typeof RELIGIONS)[number], key: string): Series => ({
  key,
  label: religion,
  color: RELIGION_COLORS[religion],
  file: RELIGION_BY_STATE,
  where: { religion },
  x: 'geography',
  y: 'share_pct',
})

// The 15 largest languages by mother-tongue speakers, as on the board ("Others" is not a language).
const TOP_LANGUAGES = [
  'Hindi',
  'Bengali',
  'Marathi',
  'Telugu',
  'Tamil',
  'Gujarati',
  'Urdu',
  'Kannada',
  'Odia',
  'Malayalam',
  'Punjabi',
  'Assamese',
  'Maithili',
  'Bhili/Bhilodi',
  'Santali',
] as const

const topic: Topic = {
  slug: 'religion-and-culture',
  name: 'Religion and culture',
  hindi: 'धर्म और संस्कृति',
  question: 'Which religions and mother tongues do people in India report?',
  standfirst: 'The 2011 census is India’s most recent count of religion and mother tongue.',
  figures: [
    { chart: 'religion-in-india', series: 'share', x: 'Hindu', label: 'Reported their religion as Hindu' },
    { chart: 'religion-in-india', series: 'share', x: 'Muslim', label: 'Reported their religion as Muslim' },
    // 121 is a derived count of the C-16 language rows (languages-count-2011.csv).
    {
      chart: 'mother-tongues',
      series: 'count',
      x: 'Languages with 10,000 or more speakers',
      format: { decimals: 0, unit: '' },
      label: 'Languages with 10,000+ speakers',
      period: '2011 · 22 scheduled, 99 other',
    },
  ],
  nextRelease: 'Census 2027 religion and language tables, not announced',
  parts: [
    {
      title: 'How did each religion’s share of the population change from 1951 to 2011?',
      lede: 'In 2011, 0.66% of people reported a faith the Census grouped under “Other religions and persuasions”. A separate 0.24% did not state a religion.',
      blocks: [
        {
          // LATER: the board adds a 100% strip of the eight shares and prints the number of people (column 'value') beside each bar.
          chart: {
            slug: 'religion-in-india',
            kind: 'bars',
            title: 'Religion in India, 2011',
            subtitle: 'Share of the population by religion reported in the census.',
            punches: { office: 'ORGI', unit: '% of people', period: '2011' },
            // The board gives Sarna's count (from the C-01 Appendix). No CSV holds it, so the note names
            // the group without the number.
            note: '"Other religions and persuasions" groups many smaller faiths. Sarna is the largest.',
            sources: [c01, c01Appendix],
            format: { unit: '%', decimals: 2 },
            by: 'religion',
            order: RELIGIONS,
            colors: RELIGION_COLORS,
            series: [
              {
                key: 'share',
                label: 'Share of people',
                color: 'ink',
                file: 'religion-culture/religion-india-2011.csv',
                where: { residence: 'total' },
                x: 'religion',
                y: 'share_pct',
              },
            ],
            know: [
              'Religion is what each person reported to the census. The categories are the Census names, as published.',
              '"Other religions and persuasions" groups many smaller faiths. The C-01 Appendix lists them, and Sarna is the largest.',
              'ORGI publishes counts. Each share is the count divided by all people, times 100, to two decimals. Rounded, they add to 100.02%.',
              'Table C-01 also splits each religion by rural and urban residence.',
              'No official count of religion exists after Census 2011. Census 2027 asks the question again.',
            ],
            processing: [
              'Read the India rows of Table C-01 (Excel): people by religious community, total, rural and urban.',
              'Divide each count by all people and round to two decimals.',
              'Read the C-01 Appendix for the communities inside "Other religions and persuasions".',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'The Census counted {{827578868 crore 2}} Hindus in 2001 and {{966257353 crore 2}} in 2011, even as their share of the population fell from 80.46% to 79.80%.',
        },
        {
          chart: {
            slug: 'religion-change',
            kind: 'line',
            title: 'Population share by religion in India, 1951 to 2011',
            subtitle: 'Each panel shows a trend on its own scale. Compare levels using the 2011 shares above the plots. In 1981 the Census used the household head’s religion.',
            tableCopy: { subtitle: 'Shares use the population covered by each census’s religion figures. In 1951, “Others” combined other religions and unstated religion.', note: '' },
            punches: { office: 'ORGI', unit: '% of people', period: '1951 to 2011' },
            status: ['Method break'],
            note: 'The 1951 figures exclude Jammu and Kashmir, Pondicherry, the North East Frontier Agency and part of Punjab. The 1961 and 1971 figures exclude Sikkim, and 1961 also excludes Arunachal Pradesh. The 1981 count omits Assam, 1991 omits Jammu and Kashmir and 33 Maharashtra villages, and 2001 omits three subdivisions of Manipur.',
            sources: [...historicalReligion, c01Census2001, c01],
            format: { unit: '%', decimals: 2 },
            series: [...religionTrend, religionOthers1951],
            panels: RELIGIONS.map(trendLabel).map((label) => ({ label, series: religionTrendKeys(label), own: label !== 'Hindu' })),
            y: { min: 75, max: 90, step: 5 },
            breaks: [{ x: '1981', label: '1981: Mostly household head’s religion' }],
            know: [
              '1951 shares exclude Jammu and Kashmir, Pondicherry, the North East Frontier Agency and 268,602 people in Punjab. ORGI gives one combined Others category.',
              'The 1961 and 1971 totals exclude Sikkim. The 1961 religion breakdown also excludes Arunachal Pradesh, where the Census used an abridged schedule.',
              'In 1981 the Census used the head’s religion for normal and houseless households, and individual returns for institutional households. Assam had no count (disturbed conditions).',
              'In 1991 the Census could not count Jammu and Kashmir or 33 villages of Akrani and Akkalkuwa tehsils, Dhule district, Maharashtra.',
              'ORGI added the village population to the total from secondary sources. The villages have no religion breakdown.',
              'The 2001 C-01 table excludes the Mao-Maram, Paomata and Purul sub-divisions of Senapati district, Manipur.',
            ],
            processing: [
              'Read the published India counts in the ORGI reports and workbooks.',
              'Divide each count by the population covered by the religion breakdown. Round to two decimals.',
              'Plot 1981 as separate points. Keep the combined 1951 Others category in the table only.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How does the Census group mother tongues?',
      lede: 'In 2011, 43.63% of people reported Hindi or a mother tongue the Census grouped under Hindi, such as Bhojpuri. Knowing Hindi as a second language did not put someone in this group.',
      blocks: [
        {
          chart: {
            slug: 'mother-tongues',
            kind: 'bars',
            title: 'India’s 15 largest Census language groups by mother tongue, 2011',
            subtitle: 'These language groups accounted for 95.87% of the population.',
            punches: { office: 'ORGI', unit: '% of people', period: '2011' },
            // The board gives Bhojpuri's count. No CSV holds it, so the note names it without the number.
            note: 'The Census groups several mother tongues under one language. Hindi includes Bhojpuri. * Bhili/Bhilodi is outside the Constitution’s 22 scheduled languages.',
            sources: [c16],
            format: { unit: '%', decimals: 2 },
            by: 'language',
            order: TOP_LANGUAGES,
            labels: { 'Bhili/Bhilodi': 'Bhili/Bhilodi *' },
            series: [
              {
                key: 'share',
                label: 'Share of people',
                color: 'ink',
                file: 'religion-culture/languages-india-2011.csv',
                where: { language: TOP_LANGUAGES },
                x: 'language',
                y: 'share_pct',
              },
              // Read for the third headline figure (121 languages); not drawn.
              {
                key: 'count',
                label: 'Number of languages',
                format: { decimals: 0 },
                color: 'ink',
                hidden: true,
                file: 'religion-culture/languages-count-2011.csv',
                where: { language: 'Languages with 10,000 or more speakers' },
                x: 'language',
              },
            ],
            know: [
              'Mother tongue is the language a person reported as their mother tongue. It is not every language a person speaks.',
              'The Census groups mother tongues under a language. "Hindi" includes Bhojpuri and many other mother tongues.',
              'Table C-16 lists 22 scheduled languages and 99 others, each with 10,000 or more speakers. Bhili/Bhilodi is the largest language outside the Eighth Schedule.',
              'ORGI publishes counts. Each share is the count divided by all people, times 100, to two decimals.',
              'ORGI publishes second and third languages in Table C-17.',
            ],
            processing: [
              'Read the India language statement of Table C-16 (Excel): people by language, with each mother tongue grouped under its language.',
              'Mark each language as in or outside the Eighth Schedule, as the statement does.',
              'Divide each count by all people and round to two decimals.',
              'Rank the languages by people and show the 15 largest. The data file keeps all 121 and the "Others" group.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How many places of worship are there per lakh people?',
      lede: 'In 2011, the Census counted {{3013315 lakh 2}} buildings or parts of buildings used only for worship. That works out to 249 per lakh people.',
      blocks: [
        {
          chart: {
            kind: 'states',
            slug: 'places-of-worship-by-state',
            checked: CHECKED,
            title: 'Places of worship per lakh people by state and UT, 2011',
            subtitle: 'Census houses used only as a temple, mosque, church, gurudwara or other place of worship, per lakh people.',
            punches: { office: 'ORGI', unit: 'per lakh people', period: '2011' },
            note: 'A census house is a building or part of one with its own entrance. In 2011, Telangana was part of Andhra Pradesh and Ladakh part of Jammu and Kashmir.',
            sources: [h01, a02States],
            format: { decimals: 0 },
            data: { file: PLACES_OF_WORSHIP, where: { period: '2011', residence: 'total' }, x: 'geography', y: 'per_lakh_people' },
            open: 'map',
            scale: 'seq',
            short: 'Places of worship',
            missing: { telangana: 'In Andhra Pradesh in 2011', ladakh: 'In Jammu and Kashmir in 2011' },
            know: [
              'The Census counts census houses: a building, or part of one, with its own main entrance. A temple complex with several entrances can count more than once.',
              'A census house counts as a place of worship only when its sole use is worship. A building used as both a home and a temple counts as residence-cum-other use.',
              'The count comes from the houselisting, the first phase of Census 2011. The table does not split places of worship by religion.',
              'Small UTs swing the rate. Lakshadweep, with 466 places of worship, has the highest rate.',
              'ORGI publishes counts. The rate per lakh people is our calculation, marked Derived.',
            ],
            processing: [
              'Read the India and state rows of Table H-01 (Excel): occupied census houses by use, total, rural and urban.',
              'Check that every row adds up, and that the state counts sum to the India count.',
              'Map each Census 2011 unit to a present-day state or UT. Leave Telangana and Ladakh empty.',
              'Add the counts of Dadra and Nagar Haveli and of Daman and Diu.',
              'Divide each count by the Census 2011 population of the unit (Table A-02), times one lakh, to two decimals.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'From 2001 to 2011, the rate fell in 12 of the 33 states and union territories with figures for both years. Only Tripura saw the count fall too, from 12,872 places of worship to 10,366. In the other eleven, the population grew faster than the count.',
        },
        {
          chart: {
            kind: 'slope',
            slug: 'places-of-worship-change-by-state',
            checked: CHECKED,
            title: 'Places of worship per lakh people by state and UT, 2001 and 2011',
            subtitle: 'The change is the 2011 rate minus the 2001 rate, in places used only for worship per lakh people.',
            punches: { office: 'ORGI', unit: 'per lakh people', period: '2001 and 2011' },
            note: `India’s 2001 count includes Manipur’s 5,251 places of worship. The population count omitted three Manipur subdivisions. We cannot tell whether the house count also omitted them, so we show no 2001 rate for Manipur. ${CENSUS_UNITS}`,
            sources: [h01Census2001, c01Census2001, h01, a02States],
            format: { decimals: 0 },
            series: [
              { key: '2001', label: '2001', color: 'slate', file: PLACES_OF_WORSHIP, where: { period: '2001', residence: 'total' }, x: 'geography', y: 'per_lakh_people' },
              { key: '2011', label: '2011', color: 'ink', file: PLACES_OF_WORSHIP, where: { period: '2011', residence: 'total' }, x: 'geography', y: 'per_lakh_people' },
            ],
            labels: ['himachal-pradesh', 'kerala'],
            missing: {
              telangana: 'In Andhra Pradesh in 2001 and 2011',
              ladakh: 'In Jammu and Kashmir in 2001 and 2011',
              manipur: 'No 2001 rate: the 2001 population count leaves out three sub-divisions of Senapati district',
            },
            know: [
              'Census 2001 and Census 2011 had the same 35 states and UTs, and the same rule: a census house used only for worship.',
              'ORGI published the 2001 table one state at a time, with no India row. The national rate uses all 35 house counts, including Manipur, and the published C-01 population. Their coverage may differ slightly.',
              'A rate can fall while the count rises, when the population grows faster. Tripura is the only state where the count fell.',
              'Census 2001 population tables leave out the Mao-Maram, Paomata and Purul sub-divisions of Senapati district, Manipur. The 2001 house table does not say whether it leaves them out too, so Manipur has no 2001 rate.',
              'The rates are our calculation from published counts, marked Derived.',
            ],
            processing: [
              'Read the state rows (Total) of the 35 Census 2001 H-01 files, and the India and state rows of the 2011 file.',
              'Check that each row adds up: houses equal vacant plus occupied, and occupied equals the nine uses.',
              'Add the 35 state counts for the 2001 India value. In both years, add the counts of Dadra and Nagar Haveli and of Daman and Diu.',
              'Divide each 2001 count by the Census 2001 population in Table C-01, and each 2011 count by the Census 2011 population in Table A-02, times one lakh.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How often do households travel for religious reasons?',
      lede: 'The 2025-26 domestic tourism survey estimated 16.1 overnight trips for religious reasons per 100 households in the 365 days before each interview. Household members travelling together counted as one trip.',
      blocks: [
        {
          chart: {
            kind: 'bars',
            slug: 'pilgrimage-trips',
            checked: CHECKED,
            title: 'Overnight trips for pilgrimage and other purposes in India, 2025-26',
            subtitle: 'Overnight trips ending in the 365 days before each interview, per 100 households by main purpose in rural and urban India.',
            punches: { office: 'MoSPI', unit: 'trips per 100 households', period: '2025-26' },
            status: ['Survey estimate'],
            note: 'The survey covered 246,113 households, including those that made no trips. Household members travelling together count as one trip, not separate pilgrims.',
            sources: [nss597],
            format: { decimals: 1 },
            by: 'purpose',
            rowHead: 'Leading purpose',
            order: PILGRIM_PURPOSES.map(([k]) => k),
            labels: Object.fromEntries(PILGRIM_PURPOSES),
            series: [tripSeries('rural+urban', 'Rural and urban', 'ink'), tripSeries('rural', 'Rural', 's4'), tripSeries('urban', 'Urban', 's5')],
            related: ['overnight-trips-by-purpose'],
            know: [
              'The Domestic Tourism Expenditure Survey asked households about overnight trips that ended in the last 365 days. Each trip has one leading purpose.',
              'A trip counts once, however many household members travel together on it.',
              'The survey covers trips of every faith. It is the only national measure of pilgrimage.',
              'Business, social, education and other trips use a 30-day period, so they are not in this chart. The Transport topic shows them.',
            ],
            processing: [
              'Read Statement 3.2 of NSS Report 597: overnight trips per 100 households, by leading purpose, rural, urban and all areas.',
              'Keep the four purposes with a 365-day reference period.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'The Vaishno Devi Shrine Board counts individual registrations, not household trips.',
        },
        {
          chart: {
            kind: 'line',
            slug: 'vaishno-devi-pilgrims',
            checked: CHECKED,
            title: 'Pilgrims to the Vaishno Devi shrine, 1986 to 2023',
            subtitle: 'Pilgrims who registered for the yatra to the Vaishno Devi shrine, Jammu and Kashmir, each calendar year.',
            punches: { office: 'SMVDSB', unit: 'pilgrims', period: '1986 to 2023' },
            note: 'COVID-19 closed the shrine from 18 March to 16 August 2020. The Shrine Board’s 2023–24 report ends in 2023. Its separate web figures were 9.48 million registrations in 2024 and 6.98 million in 2025.',
            sources: [smvdsbReport],
            series: [{ key: 'pilgrims', label: 'Vaishno Devi', color: 'ink', file: 'religion-culture/vaishno-devi-pilgrims-1986-2023.csv' }],
            callouts: [{ series: 'pilgrims', x: '2020', label: '2020: COVID-19 closure' }],
            know: [
              'The Shri Mata Vaishno Devi Shrine Board is a statutory board under a 1988 Act of Jammu and Kashmir. It counts pilgrims as they register for the yatra.',
              'Each yearly report repeats the whole series from 1986. Every report from 2016-17 to 2023-24 prints the same figures.',
              'The J&K Digest of Statistics, from the Tourism Department, prints different values for some years. For 2021 it gives 58.33 lakh.',
              'The line stops at the last calendar year in the 2023-24 Administrative Report. The Board’s separate Yatra Statistics web page gives later totals for 2024 and 2025.',
            ],
            processing: [
              'Read section 6.1 of Administrative Report 2023-24 (PDF): number of pilgrims by calendar year, 1986 to 2023.',
              'Check that the report numbers the rows 1 to 38, one for each year.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'Jammu and Kashmir’s Tourism Department recorded about {{512000 lakh 2}} visits to the Amarnath cave in 2024.',
        },
        {
          chart: {
            kind: 'line',
            slug: 'amarnath-yatris',
            checked: CHECKED,
            title: 'Yatris to the Amarnath cave, 1995 to 2024',
            subtitle: 'Yatris who visited the Amarnath holy cave, Jammu and Kashmir, each year.',
            punches: { office: 'DES J&K', unit: 'yatris', period: '1995 to 2024' },
            note: 'The yatra was not held in 2020 or 2021 (COVID-19). The gap shows those years.',
            tableCopy: { note: 'The Digest reports counts to the nearest thousand.' },
            spans: [{ from: '2020', to: '2021', label: '' }],
            markers: [{ x: '2020', label: 'Not held 2020–21' }],
            sources: [jkDigest],
            format: { multiply: 1e5, scale: 'lakh', decimals: 2 },
            series: [{ key: 'yatris', label: 'Amarnath', color: 'ink', file: 'religion-culture/amarnath-yatris-1963-2024.csv', where: { period: AMARNATH_YEARS } }],
            know: [
              'The Directorate of Economics and Statistics, Jammu and Kashmir, takes the count from the Tourism Department and prints it in lakh, to two decimals.',
              'The table prints 0 for 2020 and 2021 and notes that the yatra was not allowed. The chart shows no value for those years.',
              'The table also gives some years from 1963 to 1990. They are in the data file, not on the chart.',
              'A Rajya Sabha summary of 2012 gives different counts for 2009 to 2012. The Shri Amarnathji Shrine Board site did not load when we checked.',
            ],
            processing: [
              'Read the Amarnath column of Table 27.03 in the Digest of Statistics 2024-25 (PDF).',
              'Leave 2020 and 2021 empty, as the yatra was not held.',
              'Show the yearly series from 1995.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'In 2026, {{122464 lakh 2}} pilgrims travelled through the Haj Committee of India. Pilgrims who booked with private operators are outside that count.',
        },
        {
          chart: {
            kind: 'columns',
            slug: 'haj-pilgrims',
            checked: CHECKED,
            title: 'Haj pilgrims through the Haj Committee of India, 1990 to 2026',
            subtitle: 'The committee’s quota and the number of pilgrims who travelled through it for each Haj. There were two Hajs in 2006.',
            punches: { office: 'HCoI', unit: 'pilgrims', period: '1990 to 2026' },
            status: ['Snapshot'],
            note: 'Read from the Haj Committee web page at 22:34 IST on 30 Nov 2026. It leaves out pilgrims who go with private tour operators.',
            sources: [hajRecord],
            markers: [{ x: '2006 – I', label: 'Two Hajs in 2006' }, { x: '2020', label: 'No trips 2020–21' }],
            series: [
              { key: 'pilgrims', label: 'Pilgrims', color: 'ink', file: 'religion-culture/haj-pilgrims-1990-2026.csv', x: 'haj' },
              { key: 'quota', label: 'Quota', color: 'slate', hidden: true, file: 'religion-culture/haj-pilgrims-1990-2026.csv', x: 'haj', y: 'quota' },
            ],
            know: [
              'The Haj Committee of India is a statutory body under the Haj Committee Act, 2002. India\'s Haj quota is shared between the committee and private Haj group organisers.',
              'The chart counts only pilgrims through the committee. No dated release gives the pilgrims who went with private organisers.',
              'The page gives no date. We saved it and give the time we read it, so we mark the figures "Snapshot".',
              'Ministry of Minority Affairs reports and PIB releases print the quota, not the pilgrims who went. The table shows both.',
              'The committee cancelled trips in 2020 and 2021 because of COVID-19. In 2006 the Haj fell twice in one calendar year.',
            ],
            processing: [
              'Save the \"Previous record\" page of the Haj Committee and record its sha256 and the time we read it.',
              'Read the first table: quota and pilgrims proceeded, by Haj.',
              'Check that each printed sum, such as 139871+116, adds up to the printed total.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How do religion and language differ between states?',
      lede: 'In 2011, Hindus were the largest religious group in 27 of the 34 states and union territories shown here. Christians were the largest group in four, Muslims in two and Sikhs in Punjab.',
      blocks: [
        {
          // LATER: the board opens this frame on its Table view and has a Map tab, one religion at a time; 'bars' has neither.
          chart: {
            slug: 'religion-by-state',
            kind: 'bars',
            title: 'Religion by state and UT, 2011',
            subtitle: 'States and UTs ranked by Hindu share. The last three groups appear in grey, in the order of the key. The table gives each share.',
            tableCopy: { subtitle: 'Share of people in each state and UT by the religion they reported in the 2011 Census.' },
            punches: { office: 'ORGI', unit: '% of people', period: '2011' },
            note: CENSUS_UNITS,
            sources: [c01States],
            format: { unit: '%', decimals: 2 },
            by: 'geography',
            rowHead: 'State or UT',
            highlight: 'india',
            stacked: true,
            labels: {
              telangana: 'Telangana (in Andhra Pradesh in 2011)',
              ladakh: 'Ladakh (in Jammu and Kashmir in 2011)',
            },
            series: [
              religionSeries('Hindu', 'hindu'),
              religionSeries('Muslim', 'muslim'),
              religionSeries('Christian', 'christian'),
              religionSeries('Sikh', 'sikh'),
              religionSeries('Buddhist', 'buddhist'),
              religionSeries('Jain', 'jain'),
              religionSeries('Other religions and persuasions', 'other'),
              religionSeries('Religion not stated', 'not-stated'),
            ],
            know: [
              'Religion is what each person reported to the census. The categories are the Census names, as published.',
              'Census 2011 had 35 units. Andhra Pradesh includes present-day Telangana, and Jammu and Kashmir includes present-day Ladakh.',
              'Dadra and Nagar Haveli and Daman and Diu were two UTs in 2011. Their row adds the two counts, marked Derived.',
              'Each share is the count divided by all people in the state or UT, times 100, to two decimals.',
            ],
            processing: [
              'Read the state rows of Table C-01 (Excel): people by religious community, total of rural and urban.',
              'Map each Census 2011 unit to a present-day state or UT. Leave Telangana and Ladakh empty.',
              'Add the counts of Dadra and Nagar Haveli and of Daman and Diu.',
              'Divide each count by all people in the unit and round to two decimals.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'In Kerala, Hindus were the largest religious group at 54.73% of the population. The Census grouped 97.03% of residents under Malayalam by mother tongue.',
        },
        {
          // LATER: the board has Map and Chart tabs (tiles coloured by the largest language), and rows for
          // Telangana ("In Andhra Pradesh") and Ladakh ("In Jammu and Kashmir"); 'table' has neither.
          chart: {
            slug: 'mother-tongues-by-state',
            kind: 'table',
            title: 'Three largest Census language groups by mother tongue in each state and UT, 2011',
            subtitle: 'Share of residents by language group, based on reported mother tongue.',
            punches: { office: 'ORGI', unit: '% of people', period: '2011' },
            note: 'The ranking leaves out the "Others" group. "Hindi" includes mother tongues such as Bhojpuri.',
            sources: [c16States],
            data: { file: 'religion-culture/languages-top3-by-state-2011.csv', x: 'geography' },
            by: 'geography',
            columns: [
              { key: 'first', label: 'Largest', where: { rank: '1' }, y: 'language' },
              { key: 'first-share', label: 'Largest, %', where: { rank: '1' }, y: 'share_pct', format: { decimals: 2 } },
              { key: 'second', label: 'Second', where: { rank: '2' }, y: 'language' },
              { key: 'second-share', label: 'Second, %', where: { rank: '2' }, y: 'share_pct', format: { decimals: 2 } },
              { key: 'third', label: 'Third', where: { rank: '3' }, y: 'language' },
              { key: 'third-share', label: 'Third, %', where: { rank: '3' }, y: 'share_pct', format: { decimals: 2 } },
            ],
            know: [
              'Mother tongue is the language a person reported as their mother tongue, grouped into languages as the Census groups them.',
              'The "Others" group is left out when ranking.',
              'Census 2011 had 35 units. Andhra Pradesh includes present-day Telangana, and Jammu and Kashmir includes present-day Ladakh.',
              'Dadra and Nagar Haveli and Daman and Diu were two UTs in 2011. Their row adds the two counts, marked Derived.',
            ],
            processing: [
              'Read the state language statements of Table C-16 (Excel): people by language in each state and UT.',
              'Leave out the "Others" group and rank the languages by people in each unit.',
              'Keep the three largest, and divide each count by all people in the unit, to two decimals.',
              'For the combined share, add the three counts before dividing by the 2011 Census population in Table A-02. Round only the result.',
              'Map each Census 2011 unit to a present-day state or UT. Add the two 2011 UTs of Dadra and Nagar Haveli and Daman and Diu.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
  ],
  // LATER: the About band's side line ("How the religion and language counts are made, and what they leave out.") has no field.
  about: {
    intro:
      'Religion and mother tongue are what each person told the census. We use the Census category names. Shares are derived from the published counts.',
    publisher: [
      ['ORGI', 'The Office of the Registrar General and Census Commissioner, India, Ministry of Home Affairs. Runs the Census. Religion comes from Table C-01, mother tongue from Table C-16, and places of worship from Table H-01.'],
      ['NSO, MoSPI', 'The National Statistics Office. Pilgrimage trips come from the Domestic Tourism Expenditure Survey (NSS Report 597).'],
      ['SMVDSB', 'The Shri Mata Vaishno Devi Shrine Board, a statutory board in Jammu and Kashmir. Counts pilgrims to the shrine.'],
      ['DES J&K', 'The Directorate of Economics and Statistics, Jammu and Kashmir. Prints Amarnath yatris in its Digest of Statistics.'],
      ['HCoI', 'The Haj Committee of India, a statutory body under the Ministry of Minority Affairs. Lists Haj pilgrims by year.'],
    ],
    frequency: [
      ['Census', 'Each census. Census 2011 is the latest.'],
      ['Census 2027', 'Asks about religion and mother tongue again. In most states its count runs from 25 January to 28 February 2027.'],
      ['Shrine boards and the Haj Committee', 'Yearly. The Vaishno Devi report runs about a year behind.'],
    ],
    revisions: [
      'Census 2011 tables are final.',
      'Census 2027 tables will replace the Census 2011 tables. ORGI has announced no date.',
    ],
    breaks: [
      'The 1981 Census used the household head’s religion for most people.',
      'Every other census records each person’s own religion.',
      'The population covered also changes between censuses.',
    ],
    coverage: [
      'Census 2011 had 35 units: Andhra Pradesh includes Telangana, and Jammu and Kashmir includes Ladakh.',
      'We sum Dadra and Nagar Haveli and Daman and Diu, so the data has 34 units.',
    ],
    missing: [
      'No official count of religion or language exists after 2011.',
      'NFHS-5 (2019-21) reports household heads’ religion, but it is a sample survey.',
      'No official table counts religious organisations, such as trusts, societies or waqfs, by state.',
      'No national count of pilgrims to temples, mosques, churches or gurdwaras exists. Most shrine boards publish no figures.',
      'ORGI states no open licence.',
    ],
  },
  // The board lists Table C-01 and its Appendix on one line; they are two files with two URLs.
  sources: [c01States, c01Appendix, c01Census2001, ...historicalReligion, h01, h01Census2001, a02States, c16, nss597, smvdsbReport, smvdsbWeb, jkDigest, hajRecord, gazette4505, gazette5913],
  rail: [
    {
      title: 'Census 2027',
      rows: [
        ['Asks', 'Religion and mother tongue'],
        ['Jan-Feb 2027', 'Count in most states and UTs'],
        ['1-5 Mar 2027', 'Revision round'],
        ['Tables', 'Not announced'],
      ],
      source: 'ORGI gazette notifications',
    },
  ],
  related: [
    { label: 'Population: Population growth by state and UT, 2001 to 2011', href: '/charts/population-growth-by-state/' },
    { label: 'Education: Literacy by state', href: '/charts/literacy-by-state/' },
    { label: 'States: Tamil Nadu profile', href: '/states/tamil-nadu/' },
    { label: 'How we check: derived shares', href: '/how-we-check/' },
  ],
}

export default topic
