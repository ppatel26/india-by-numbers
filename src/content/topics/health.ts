import type { Chart, Series, Source, Topic } from '../types'
import { WDI, WDI_ABOUT } from '../international'
import { annualComparison } from '~/lib/charts/chronology'


// The ORGI catalogue gives "Date published 2026-05-20".
const SRS_BULLETIN_2024: Source = {
  publisher: 'ORGI',
  release: 'SRS Bulletin 2024 (Vol. 59 No. 1)',
  released: '2026-05-20',
  url: 'https://censusindia.gov.in/nada/index.php/catalog/47150/download/51394',
}

// The ORGI catalogue gives "Date published 2026-05-20" (catalog/47151).
const SRS_MMR_2022_24: Source = {
  publisher: 'ORGI',
  release: 'SRS Special Bulletin on Maternal Mortality in India 2022-24',
  released: '2026-05-20',
  url: 'https://censusindia.gov.in/nada/index.php/catalog/47151/download/51395',
}

// The ORGI catalogue gives "Date published 2026-05-18" (catalog/47148).
const SRS_LIFE_TABLES: Source = {
  publisher: 'ORGI',
  release: 'SRS Based Abridged Life Tables 2020-24',
  released: '2026-05-18',
  url: 'https://censusindia.gov.in/nada/index.php/catalog/47148/download/51393',
}

// The file states no date. The ORGI catalogue gives "Date published 2014-01-01" (catalog/33218),
// a year-only entry, so the year is 2014.
const SRS_COMPENDIUM: Source = {
  publisher: 'ORGI',
  release: "SRS Compendium of India's Fertility and Mortality Indicators 1971-2013",
  released: '2014',
  url: 'https://censusindia.gov.in/nada/index.php/catalog/33218/download/37035',
}

// The ORGI catalogue gives "Date published 2026-05-20" (catalog/47147).
const SRS_COD_2022_24: Source = {
  publisher: 'ORGI',
  release: 'SRS Cause of Death in India 2022-2024',
  released: '2026-05-20',
  url: 'https://censusindia.gov.in/nada/index.php/catalog/47147/download/51392/SRS_COD-STATISTICS_2022-2024.pdf',
}

// The ORGI catalogue gives "Date published 2025-09-03" (catalog/46176).
const SRS_COD_2021_23: Source = {
  publisher: 'ORGI',
  release: 'SRS Cause of Death in India 2021-2023',
  released: '2025-09-03',
  url: 'https://censusindia.gov.in/nada/index.php/catalog/46176/download/50424',
}

// The ORGI catalogue gives "Date published 2026-07-01" (catalog/47155).
export const CRS_2024: Source = {
  publisher: 'ORGI',
  release: 'Vital Statistics of India based on the Civil Registration System 2024',
  released: '2026-07-01',
  url: 'https://censusindia.gov.in/nada/index.php/catalog/47155/download/51401/CRS_Report_2024.pdf',
}

const SRS_BIRTH_RATIO_REPORTS: readonly Source[] = [
  {
    publisher: 'ORGI',
    release: 'SRS Statistical Report 2017',
    released: '2020',
    url: 'https://censusindia.gov.in/nada/index.php/catalog/44373/download/48042/SRS_STAT_2017.pdf',
  },
  {
    publisher: 'ORGI',
    release: 'SRS Statistical Report 2019',
    released: '2022-03-01',
    url: 'https://censusindia.gov.in/nada/index.php/catalog/44375/download/48046/SRS_STAT_2019.pdf',
  },
  {
    publisher: 'ORGI',
    release: 'SRS Statistical Report 2020',
    released: '2022-09-22',
    url: 'https://censusindia.gov.in/nada/index.php/catalog/44376/download/48048/SRS_STAT_2020.pdf',
  },
  {
    publisher: 'ORGI',
    release: 'SRS Statistical Report 2024',
    released: '2026-05-20',
    url: 'https://censusindia.gov.in/nada/index.php/catalog/47152/download/51396',
  },
]

const NFHS_1: Source = {
  publisher: 'IIPS for MoHFW · DHS Program archive',
  release: 'NFHS-1 (1992-93) India report',
  released: '1995-08',
  url: 'https://dhsprogram.com/pubs/pdf/FRIND1/FRIND1.pdf',
}

const NFHS_2: Source = {
  publisher: 'IIPS and ORC Macro · DHS Program archive',
  release: 'NFHS-2 (1998-99) India report',
  released: '2000-10',
  url: 'https://dhsprogram.com/pubs/pdf/FRIND2/FRIND2.pdf',
}

const NFHS_3: Source = {
  publisher: 'IIPS and Macro International · DHS Program archive',
  release: 'NFHS-3 (2005-06) India report, Volume I',
  released: '2007-09',
  url: 'https://dhsprogram.com/pubs/pdf/FRIND3/FRIND3-Vol1AndVol2.pdf',
}

const NFHS_4: Source = {
  publisher: 'IIPS and ICF · DHS Program archive',
  release: 'NFHS-4 (2015-16) India report',
  released: '2017-12',
  url: 'https://dhsprogram.com/pubs/pdf/FR339/FR339.pdf',
}

const NFHS_5: Source = {
  publisher: 'IIPS and ICF · DHS Program archive',
  release: 'NFHS-5 (2019-21) India report, Volume I',
  released: '2022-03',
  url: 'https://dhsprogram.com/pubs/pdf/FR375/FR375.pdf',
}

const NFHS_6: Source = {
  publisher: 'IIPS and MoHFW',
  release: 'NFHS-6 (2023-24) India and State/UT Fact Sheets',
  released: '2026-05-29',
  url: 'https://www.nfhsiips.in/nfhsuser/assets/National%20Family%20Health%20Survey%20(NFHS-6)%202023-2024%20Fact%20Sheets.pdf',
}

const PIB_ANAEMIA: Source = {
  publisher: 'PIB, Ministry of Women and Child Development',
  release: 'Release 1782638, Annexure-I, citing NFHS-5',
  released: '2021-12-17',
  url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1782638',
}

// PIB release 2336478 confirms the report was public by 15 Nov 2026.
const NHA_2023_24: Source = {
  publisher: 'MoHFW and NHSRC',
  release: 'National Health Accounts Estimates for India 2023-24',
  released: '2026-11-15',
  url: 'https://nhsrcindia.org/sites/default/files/2026-11/NHA%20Report%202023-24.pdf',
}

const NHA_2013_14: Source = {
  publisher: 'MoHFW and NHSRC',
  release: 'National Health Accounts Estimates for India 2013-14',
  released: '2016-08',
  url: 'https://nhsrcindia.org/sites/default/files/2021-06/NATIONAL%20HEALTH%20ACCOUNTS-%20Estimates%20for%20India-2013-14.pdf',
}

const NHA_2004_05: Source = {
  publisher: 'MoHFW',
  release: 'National Health Accounts India 2004-05 (archived copy)',
  released: '2009',
  url: 'https://archive.org/download/PARI.national-health-accounts-2004-05/national-health-accounts-2004-05.pdf',
}

const NCMH: Source = {
  publisher: 'MoHFW',
  release: 'Report of the National Commission on Macroeconomics and Health (archived copy)',
  released: '2005',
  url: 'https://archive.org/download/PARI.report-of-the-national-commission-on-macroeconomics-and-health/report-of-the-national-commission-on-macroeconomics-and-health.pdf',
}

const WHO_GHED: Source = {
  publisher: 'WHO',
  release: 'Global Health Expenditure Database, India',
  released: '2025-12-12',
  url: 'https://apps.who.int/nha/database/Home/IndicatorsDownload/en',
}

const withTable = (s: Source, table: string): Source => ({ ...s, release: `${s.release}, ${table}` })

function healthSpendingSeries(
  key: string, label: string, color: Series['color'], where: NonNullable<Series['where']>, dash = false,
): Series {
  return {
    key, label, color, dash, file: 'health/out-of-pocket-health-spending.csv',
    x: 'year', xLabel: 'period', note: 'note', where: { geography: 'india', use: 'chart', ...where },
  }
}

// Bigger states and the one "other states" group that SRS gives a maternal mortality ratio for.
// The CSV also has three regional subtotals; the board does not plot them.
const MMR_STATES = [
  'india',
  'uttar-pradesh',
  'madhya-pradesh',
  'chhattisgarh',
  'odisha',
  'uttarakhand',
  'bihar',
  'haryana',
  'west-bengal',
  'rajasthan',
  'assam',
  'other-states',
  'jharkhand',
  'punjab',
  'karnataka',
  'gujarat',
  'telangana',
  'andhra-pradesh',
  'maharashtra',
  'tamil-nadu',
  'kerala',
] as const

const nfhsTrend = (key: string, label: string, color: Series['color'], indicator: string, basis: string): Series => ({
  key, label, color,
  file: 'health/nfhs-india-history.csv',
  x: 'mid_year',
  xLabel: 'period',
  where: { geography: 'india', indicator, basis },
  note: 'note',
})

const COD = 'health/srs-causes-of-death-india.csv'
const COD_SEX = { women: 'female', men: 'male', all: 'person' } as const
const COD_GROUPS = ['non-communicable', 'communicable-maternal-perinatal-nutritional', 'injuries', 'ill-defined'] as const

const codGroup = (sex: keyof typeof COD_SEX, period: string, color: Series['color'], hidden = false): Series => ({
  key: `${sex}-${period}`,
  label: sex === 'all' ? `Women and men, ${period}` : period,
  color,
  hidden,
  file: COD,
  where: { table: 'cause-group', period, sex: COD_SEX[sex], cause: COD_GROUPS },
})

// ORGI's top 10 for 2022-24, in its rank order. It ranks ill-defined deaths last.
const TOP_CAUSES = [
  'cardiovascular', 'neoplasms', 'respiratory-diseases', 'digestive', 'respiratory-infections',
  'fever-unknown-origin', 'unintentional-injuries-other', 'diabetes', 'genito-urinary', 'ill-defined',
] as const

const NFHS_ADULT = 'health/nfhs-adult-indicators-by-state.csv'

// NSS round 76, July to December 2018. The PDF is dated 22 Nov 2019.
const NSS_583: Source = {
  publisher: 'NSO, MoSPI',
  release: 'NSS Report No. 583, Persons with Disabilities in India (NSS round 76)',
  released: '2019-11-22',
  url: 'https://www.mospi.gov.in/sites/default/files/publication_reports/Report_583_Final_0.pdf',
}

const nss583Api = (code: number): Source => ({
  publisher: 'NSO, MoSPI',
  release: `eSankhyiki API, NSS round 76 (survey code 1), indicator ${code}`,
  released: 'not stated',
  url: `https://api.mospi.gov.in/api/nss-76/getNss76Records?indicator_code=${code}&survey_code=1&Format=JSON`,
})

const DISABILITY_STATE = 'health/disability-by-state-2018.csv'
const DISABILITY_TYPE = 'health/disability-by-type-2018.csv'
const DISABILITY_AID = 'health/disability-aid-received-2018.csv'
const DISABILITY_TYPES = ['locomotor', 'hearing', 'visual', 'speech-and-language', 'intellectual', 'mental-illness', 'other'] as const

// In 2018 Ladakh was part of Jammu and Kashmir, and Dadra and Nagar Haveli and Daman and Diu were two UTs.
const NSS76_MISSING = {
  ladakh: 'Part of Jammu and Kashmir in 2018',
  'dnh-dd': 'Two separate UTs in 2018: no value for the merged UT',
} as const

const NSS76_DEFINITION =
  'NSS round 76 uses the definition of the Rights of Persons with Disabilities Act, 2016: a long-term physical, mental, intellectual or sensory impairment that, with barriers, hinders full and equal participation in society. Long term means 12 months or more.'
const NSS76_NOT_CENSUS =
  'Census 2011 counted disability with its own question and categories, set before the 2016 Act. NSS round 76 asks about each type of disability separately. The two counts are not comparable. NSO also says its 2002 survey used a different definition, reference period, classification and method.'
const NSS76_SMALL_STATES =
  'NSO warns that samples in the smaller states and UTs may be too small for reliable estimates.'
const NSS76_GEOGRAPHY =
  'In 2018, Jammu and Kashmir included Ladakh. Dadra and Nagar Haveli and Daman and Diu were separate UTs, with no combined estimate.'

// Women and men, NFHS-5 (hollow) and NFHS-6 (filled), for one adult indicator.
const nfhsAdult = (measure: 'overweight' | 'tobacco', ages: string): Series[] =>
  (['women', 'men'] as const).flatMap((sex) =>
    (['NFHS-5', 'NFHS-6'] as const).map((round): Series => ({
      key: `${sex}-${round.toLowerCase().replace('-', '')}`,
      label: `${sex === 'women' ? 'Women' : 'Men'}, ${round === 'NFHS-5' ? '2019-21' : '2023-24'}`,
      color: sex === 'women' ? 's3' : 's2',
      file: NFHS_ADULT,
      x: 'geography',
      where: { round, indicator: `${measure}-${sex}-${ages}` },
      note: 'note',
    })),
  )

export const sexRatioAtBirthIndia: Chart = {
  kind: 'line',
  slug: 'sex-ratio-at-birth-india',
  title: 'Sex ratio at birth in India, 1998-00 to 2022-24',
  subtitle: 'Girls born per 1,000 boys, India, three-year periods.',
  punches: { office: 'ORGI · SRS', unit: 'per 1,000 boys', period: '2022-24' },
  status: ['Survey estimate'],
  sources: [SRS_COMPENDIUM, ...SRS_BIRTH_RATIO_REPORTS].map((source) => withTable(source, 'Table 16')),
  format: { decimals: 0 },
  note: 'The marked years are when SRS replaced its sample.',
  tableCopy: { note: 'SRS replaced its sample in 2004 and 2014. Some three-year periods include both the old and new samples.' },
  y: { min: 870, max: 930, step: 10 },
  markers: [{ x: '2004', label: '2004 sample' }, { x: '2014', label: '2014 sample' }],
  series: [
    { key: 'total', label: 'India', color: 'ink', file: 'health/sex-ratio-at-birth-india.csv', x: 'mid_year', xLabel: 'period', where: { residence: 'total' } },
  ],
  know: [
    'The ratio counts girls born for every 1,000 boys born. A ratio of 1,000 means equal numbers.',
    'The Sample Registration System (SRS) estimates the ratio from a sample of births. It replaced the sample in 2004 and 2014.',
    'Each point sits at the middle year of its three-year period, so neighbouring points share two years.',
    'Some three-year periods include more than one sample design.',
  ],
  processing: [
    'Read the national row from Table 16 of the SRS Compendium and the SRS Statistical Reports.',
    'Check that the figures agree in overlapping periods before joining the tables.',
    'Use the total for the trend. The data file also keeps the rural and urban ratios.',
  ],
  nextRelease: 'not announced',
}

const topic: Topic = {
  slug: 'health',
  name: 'Health',
  hindi: 'स्वास्थ्य',
  question: 'How has health in India changed since the 1970s?',
  standfirst:
    'India’s estimated infant mortality rate fell from 129 deaths per 1,000 live births in 1971 to 24 in 2024.',
  figures: [
    { chart: 'infant-mortality', series: 'total', x: '2024', label: 'Infant deaths per 1,000 live births' },
    { chart: 'maternal-mortality', series: 'india', x: '2022-24', label: 'Maternal deaths per 1,00,000 live births' },
    // The chart plots life expectancy at the middle year of each period: 2022 is 2020-24.
    { chart: 'life-expectancy', series: 'total', x: '2022', label: 'Life expectancy at birth', period: '2020–24', format: { decimals: 1, suffix: ' years' } },
  ],
  nextRelease: 'SRS Bulletin 2025, not announced',
  parts: [
    {
      title: 'Did infant mortality fall as fast in rural and urban India?',
      lede: 'From 2009 to 2024, infant deaths per 1,000 live births fell from 55 to 27 in rural India and from 34 to 17 in urban India.',
      blocks: [
        {
          chart: {
            kind: 'line',
            slug: 'infant-mortality',
            title: 'Infant mortality in India, 1971 to 2024',
            subtitle: 'Deaths before age one per 1,000 live births in India, overall and in rural and urban areas.',
            related: ['infant-mortality-by-state', 'birth-death-rates-by-state'],
            punches: { office: 'ORGI', unit: 'per 1,000', period: '2024' },
            tableCopy: {
              unit: 'deaths per 1,000 live births',
              note: 'National rates exclude Mizoram before 1995, Jammu and Kashmir in 1991–97 and rural Nagaland in 1995–2003.',
            },
            status: ['Survey estimate'],
            sources: [withTable(SRS_COMPENDIUM, 'Table 1'), withTable(SRS_BULLETIN_2024, 'Table 1')],
            format: { decimals: 0 },
            spans: [{ from: '1991', to: '1997', label: 'Excludes J&K' }],
            y: { min: 0, max: 160, step: 40 },
            series: [
              { key: 'total', label: 'India, total', color: 'ink', file: 'health/imr-india-1971-2024.csv', where: { geography: 'india', series: 'total' } },
              { key: 'rural', label: 'Rural', color: 's4', file: 'health/imr-india-1971-2024.csv', where: { geography: 'india', series: 'rural' } },
              { key: 'urban', label: 'Urban', color: 's5', file: 'health/imr-india-1971-2024.csv', where: { geography: 'india', series: 'urban' } },
            ],
            know: [
              'The infant mortality rate counts deaths before age one for every 1,000 live births in the same year.',
              'The Sample Registration System (SRS) is a large sample survey of births and deaths, run by the Office of the Registrar General of India (ORGI).',
              'The India rate leaves out Jammu and Kashmir in 1991 to 1997, Mizoram before 1995, and rural Nagaland from 1995 to 2003.',
              "Values to 2013 come from the SRS Compendium, and from 2014 each value comes from that year's SRS Bulletin.",
            ],
            processing: [
              'Take the total, rural and urban rates for India from Table 1 of the SRS Compendium 1971-2013.',
              'Add one value a year for 2014 to 2024 from Table 1 of each SRS Bulletin.',
              'Keep the rates as ORGI prints them, as whole numbers. Do not smooth or fill any year.',
              'Mark the years that leave out Jammu and Kashmir, as the compendium does.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How common are deaths from pregnancy and childbirth?',
      lede: 'India’s estimated maternal mortality ratio fell from 398 deaths per {{100000 plain 0}} live births in 1997-98 to 87 in 2022-24.',
      blocks: [
        { text: 'Maternal deaths are rare in the sample, so the survey combines years.' },
        {
          chart: {
            kind: 'line',
            slug: 'maternal-mortality',
            editorial: { form: 'reference', reason: 'Keep the gaps between pooled estimates. Label the starting ratio and qualify the last point with its published confidence interval.' },
            title: 'Maternal mortality in India, 1997–98 to 2022–24',
            subtitle: 'Maternal deaths per 100,000 live births. The 2022–24 estimate was 87 (95% confidence interval: 78–95).',
            punches: { office: 'ORGI', unit: 'per 1,00,000', period: '2022-24' },
            status: ['Survey estimate'],
            note: 'The first estimate covers two years, the rest three. We found no ORGI bulletin for 2012–14 or 2013–15. Both estimates include 2022 and 2023. The change from 88 to 87 may reflect sampling error.',
            sources: [withTable(SRS_COMPENDIUM, 'Table 13'), SRS_MMR_2022_24],
            format: { decimals: 0 },
            y: { min: 0, max: 400, step: 100 },
            refs: [{ y: 70, label: 'Global target: below 70 by 2030', below: true, since: '2015-17' }],
            callouts: [{ series: 'india', x: '1997-98', label: '398 in 1997–98' }],
            series: [
              { key: 'india', label: 'India', color: 'ink', file: 'health/mmr-india-1997-2024.csv', where: { geography: 'india' } },
            ],
            know: [
              'The maternal mortality ratio counts the women who die from pregnancy or childbirth for every 1,00,000 live births.',
              'SRS pools three years for each value because maternal deaths are rare in a sample. 1997-98 covers two years.',
              'The periods to 2011-13 are irregular. We found no bulletin for 2012-14 or 2013-15 in the ORGI catalogue.',
              'Sustainable Development Goal 3.1 calls for a global maternal mortality ratio below 70 by 2030. It is not an India-specific threshold.',
            ],
            processing: [
              'Take 1997-98 to 2011-13 from Table 13 of the SRS Compendium 1971-2013.',
              'Take 2014-16 to 2022-24 from the trend chart labels in the SRS Special Bulletin on Maternal Mortality 2022-24.',
              'Plot one point per pooled period, leaving gaps. Take the latest 95% confidence interval from Table 1 of the same bulletin.',
              'Keep the ratios as ORGI prints them, as whole numbers.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How long could a newborn expect to live?',
      lede: 'A newborn would live 70.6 years on average if India’s 2020-24 death rates stayed the same. The Sample Registration System (SRS) put the figure at 49.7 years in 1970-75.',
      blocks: [
        {
          chart: {
            kind: 'line',
            slug: 'life-expectancy',
            title: 'Life expectancy at birth in India, 1970-75 to 2020-24',
            subtitle: 'Expected lifespan of a newborn, India, women, men and total.',
            punches: { office: 'ORGI', unit: 'years', period: '2020-24' },
            status: ['Survey estimate'],
            note: 'The first four points (dots) are separate five-year periods. Later points are overlapping five-year periods, placed at their middle year.',
            tableCopy: { note: 'The four earliest periods are separate. From 1987-91, each five-year period shares four years with the previous one. Estimates from 1987-91 to 1997-01 exclude Jammu and Kashmir.' },
            sources: [withTable(SRS_LIFE_TABLES, 'Statement 1')],
            format: { decimals: 1 },
            y: { min: 40, max: 80, step: 10 },
            // Each period sits at its middle year (`mid_year`) and is labelled with `period`.
            // 1987-91 is at 1989 and 1997-01 at 1999.
            spans: [{ from: '1989', to: '1999', label: 'Excludes J&K' }],
            // LATER: the board draws the first four points (separate five-year blocks) as dots.
            series: [
              { key: 'total', label: 'India, total', color: 'ink', file: 'health/life-expectancy-india-1970-2024.csv', x: 'mid_year', xLabel: 'period', where: { geography: 'india', residence: 'total', sex: 'total' } },
              { key: 'female', label: 'Women', color: 's3', file: 'health/life-expectancy-india-1970-2024.csv', x: 'mid_year', xLabel: 'period', where: { geography: 'india', residence: 'total', sex: 'female' } },
              { key: 'male', label: 'Men', color: 's2', file: 'health/life-expectancy-india-1970-2024.csv', x: 'mid_year', xLabel: 'period', where: { geography: 'india', residence: 'total', sex: 'male' } },
            ],
            know: [
              'Life expectancy at birth is the years a newborn would live if the death rates of the period stayed the same.',
              'ORGI builds abridged life tables from SRS deaths, so the figures are survey estimates.',
              'The first four periods are separate five-year blocks. From 1987-91 the periods overlap, so neighbouring points share four years.',
              'The India figure for 1987-91 to 1997-01 leaves out Jammu and Kashmir.',
              'The dip from 70.0 years (2016-20) to 69.8 (2017-21) falls in periods that include the COVID-19 years. The life tables give no reason.',
            ],
            processing: [
              'Take life expectancy at birth for India, residence total, from Statement 1 of the SRS Based Abridged Life Tables 2020-24.',
              'Keep the total, the women and the men series as published, to one decimal place.',
              'Place each period at its middle year so that the overlapping periods sit on one time axis.',
              'Do not join, smooth or fill any period.',
            ],
            nextRelease: 'not announced',
          },
        },
        { text: 'In 2020–24, women’s estimated life expectancy exceeded men’s by 0.9 years in Bihar and 7.1 years in Himachal Pradesh.' },
        {
          chart: {
            kind: 'dots',
            slug: 'life-expectancy-by-state',
            title: 'Life expectancy at birth by state and sex, 2020-24',
            subtitle: 'Women and men, India and the 22 states and UTs with life tables.',
            punches: { office: 'ORGI', unit: 'years', period: '2020-24' },
            status: ['Survey estimate'],
            note: 'Rows are sorted by the total for women and men. The other 14 states and UTs have no life table.',
            tableCopy: { note: 'The total is life expectancy for women and men together. The other 14 states and UTs have no life table.' },
            sources: [withTable(SRS_LIFE_TABLES, 'Statement 3')],
            format: { decimals: 1 },
            by: 'geography',
            sortBy: 'total',
            series: [
              { key: 'female', label: 'Women', color: 's3', file: 'health/life-expectancy-by-state-2020-24.csv', x: 'geography', where: { residence: 'total', sex: 'female' } },
              { key: 'male', label: 'Men', color: 's2', file: 'health/life-expectancy-by-state-2020-24.csv', x: 'geography', where: { residence: 'total', sex: 'male' } },
              { key: 'total', label: 'Total', color: 'ink', hidden: true, file: 'health/life-expectancy-by-state-2020-24.csv', x: 'geography', where: { residence: 'total', sex: 'total' } },
            ],
            know: [
              'SRS publishes life tables for India, the 21 bigger states and Himachal Pradesh. It gives no figure for the other 14 states and UTs.',
              'Each figure covers the five years 2020 to 2024 together.',
              'For women and men together, life expectancy ranges from 64.7 years in Chhattisgarh to 75.6 years in Kerala.',
              'The estimate for women is higher in all 22 states and UTs with life tables. Small differences may reflect sampling error.',
              'SRS "Jammu and Kashmir" is the union territory. Ladakh is not in the life tables.',
            ],
            processing: [
              'Take life expectancy at birth, residence total, for women, men and the total from Statement 3 of the SRS life tables 2020-24.',
              'Sort the comparison by the gap and the paired dots by the published total.',
              'Compute the gap between women and men by subtraction, to one decimal place.',
              'Include only places with separate estimates in the comparison.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'What do people die of?',
      lede: 'Doctors could not identify a clear cause for about one in ten deaths in the 2022–24 SRS sample. Two doctors review each interview independently. A third resolves disagreements.',
      blocks: [
        {
          chart: {
            kind: 'dots',
            slug: 'causes-of-death',
            checked: '2026-11-25',
            title: 'Deaths by cause group in India, 2021-23 and 2022-24',
            subtitle: 'Share of coded deaths in each major cause group in India.',
            punches: { office: 'ORGI · SRS', unit: '% of deaths', period: '2022-24' },
            status: ['Survey estimate'],
            note: 'Doctors classified 159,296 deaths in 2021–23 and 151,472 in 2022–24 using interviews with families. Both periods include 2022 and 2023. These shares do not measure the risk of dying.',
            sources: [withTable(SRS_COD_2021_23, 'Table 2.1A'), withTable(SRS_COD_2022_24, 'Table 2.1A')],
            format: { unit: '%', decimals: 1 },
            by: 'cause',
            rowHead: 'Cause group',
            order: COD_GROUPS,
            hollow: ['women-2021-23', 'men-2021-23'],
            labels: {
              'non-communicable': 'Non-communicable diseases',
              'communicable-maternal-perinatal-nutritional': 'Communicable, maternal, perinatal and nutritional',
              injuries: 'Injuries',
              'ill-defined': 'Ill-defined causes',
            },
            axis: { min: 0, max: 70 },
            panels: [
              { label: 'Women', series: ['women-2021-23', 'women-2022-24'] },
              { label: 'Men', series: ['men-2021-23', 'men-2022-24'] },
            ],
            series: [
              codGroup('women', '2021-23', 'slate'),
              codGroup('women', '2022-24', 's3'),
              codGroup('men', '2021-23', 'slate'),
              codGroup('men', '2022-24', 's2'),
              codGroup('all', '2021-23', 'ink', true),
              codGroup('all', '2022-24', 'ink', true),
            ],
            know: [
              'SRS staff ask the family about each death in the sample households (a verbal autopsy). Two physicians each assign a cause from the report, and a third settles any disagreement.',
              'Each value pools three years of sample deaths: 1,51,472 coded deaths for 2022-24 and 1,59,296 for 2021-23.',
              'The report gives four cause groups. Communicable, maternal, perinatal and nutritional conditions are one group.',
              'Ill-defined causes are deaths that could not be diagnosed from the interview. They are 12.9% of deaths among women and 7.4% among men.',
              'The report gives figures for India, regions and zones only. It has no state figures.',
            ],
            processing: [
              'Take the share of deaths in each cause group, for men, women and persons, from Table 2.1A of each report.',
              'Keep the shares as ORGI prints them, to one decimal place.',
              'Show the two latest reports. Do not plot them as a trend, because their periods overlap.',
            ],
            nextRelease: 'not announced',
          },
        },
        { text: 'Heart and blood vessel diseases alone accounted for more than half of deaths from non-communicable diseases in 2022-24.' },
        {
          chart: {
            kind: 'bars',
            slug: 'top-causes-of-death',
            checked: '2026-11-25',
            title: 'Top 10 causes of death in India, 2022-24',
            subtitle: 'Share of deaths from each cause, all ages combined.',
            punches: { office: 'ORGI · SRS', unit: '% of deaths', period: '2022-24' },
            status: ['Survey estimate'],
            note: 'ORGI lists deaths with no clear diagnosis last, despite their second-largest share.',
            sources: [withTable(SRS_COD_2022_24, 'Table 2.3A')],
            format: { unit: '%', decimals: 1 },
            by: 'cause',
            rowHead: 'Cause',
            order: TOP_CAUSES,
            labels: {
              cardiovascular: 'Heart and blood vessel diseases',
              neoplasms: 'Cancer and other neoplasms',
              'respiratory-diseases': 'Respiratory diseases',
              digestive: 'Digestive diseases',
              'respiratory-infections': 'Respiratory infections',
              'fever-unknown-origin': 'Fever of unknown origin',
              'unintentional-injuries-other': 'Accidental injuries, not motor vehicle',
              diabetes: 'Diabetes',
              'genito-urinary': 'Genito-urinary diseases',
              'ill-defined': 'Ill-defined causes',
            },
            series: [
              { key: 'all', label: 'Women and men', color: 'ink', file: COD, where: { table: 'top-10', period: '2022-24', sex: 'person', cause: TOP_CAUSES } },
              { key: 'women', label: 'Women', color: 's3', file: COD, where: { table: 'top-10', period: '2022-24', sex: 'female', cause: TOP_CAUSES } },
              { key: 'men', label: 'Men', color: 's2', file: COD, where: { table: 'top-10', period: '2022-24', sex: 'male', cause: TOP_CAUSES } },
            ],
            know: [
              'ORGI ranks the causes by their share of all deaths. It puts ill-defined deaths tenth, though their share is the second largest, because they have no diagnosis.',
              'The other causes together account for 18.3% of deaths. The data file keeps that row.',
              'In 2021-23 respiratory infections ranked second, at 9.3% of deaths. The data file keeps that list.',
            ],
            processing: [
              'Take the top 10 causes and their shares for men, women and persons from Table 2.3A of the 2022-24 report.',
              "Keep ORGI's rank order and its shares, to one decimal place.",
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'What has changed for mothers and young children?',
      lede: 'A child can be both stunted and wasted, so the two percentages cannot be added. The National Family Health Survey measures children’s height and weight. Its 2023–24 results are provisional.',
      blocks: [
        {
          chart: {
            kind: 'line',
            slug: 'child-nutrition',
            title: 'Child stunting and wasting in India, 1998-99 to 2023-24',
            subtitle: 'Children with stunting, wasting or severe wasting, India.',
            punches: { office: 'IIPS', unit: '%', period: '2023-24' },
            status: ['Survey estimate', 'Method break', 'Provisional'],
            provisionalPeriod: '2023-24',
            note: 'Solid lines cover children under 5, dashed lines children under 3. Both have a value for 2005-06.',
            tableCopy: { note: 'The under-three estimates cover only the last two children of women who had ever married. The survey reported both age groups in 2005–06. Wasting includes severe wasting.' },
            sources: [withTable(NFHS_3, 'Tables 10.2 and 10.3'), withTable(NFHS_4, 'Table 10.2'), NFHS_6],
            format: { decimals: 1, unit: '%' },
            y: { min: 0, max: 60, step: 10 },
            breaks: [{ x: '2006', before: 'Under 3', label: 'Under 5' }],
            joined: true,
            series: [
              { ...nfhsTrend('stunted-under-3', 'Stunting, under 3', 'ink', 'stunted', 'under-three-who'), dash: true },
              { ...nfhsTrend('wasted-under-3', 'Wasting, under 3', 's4', 'wasted', 'under-three-who'), dash: true },
              { ...nfhsTrend('severely-wasted-under-3', 'Severe wasting, under 3', 's3', 'severely-wasted', 'under-three-who'), dash: true },
              nfhsTrend('stunted', 'Stunting', 'ink', 'stunted', 'under-five-who'),
              nfhsTrend('wasted', 'Wasting', 's4', 'wasted', 'under-five-who'),
              nfhsTrend('severely-wasted', 'Severe wasting', 's3', 'severely-wasted', 'under-five-who'),
            ],
            know: [
              'Stunting means a child is too short for their age. Wasting means a child is too thin for their height.',
              'Wasting includes severe wasting. A child can have both stunting and wasting.',
              'The under-3 lines cover the last two children of ever-married women. NFHS-3 recalculated NFHS-2 and NFHS-3 on the WHO growth standards.',
              'NFHS-1 used an older growth reference and did not measure height in five states, so it has no comparable estimate.',
              'NFHS-6 results are provisional, as the fact sheets say.',
            ],
            processing: [
              'Use the like-for-like estimates that the NFHS-3 report tabulates for children under age 3 in NFHS-2 and NFHS-3.',
              'Use the WHO standards for all children under age 5 from NFHS-3 to NFHS-6.',
              'Keep the two age groups on separate lines.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          chart: {
            kind: 'line',
            slug: 'births-in-health-facilities',
            title: 'Births in health facilities in India, 1992-93 to 2023-24',
            subtitle: 'Share of births that took place in a hospital or clinic, India.',
            related: ['facility-births-by-state', 'birth-death-rates-by-state'],
            punches: { office: 'IIPS', unit: '%', period: '2023-24' },
            status: ['Survey estimate', 'Method break', 'Provisional'],
            provisionalPeriod: '2023-24',
            note: 'The dashed line counts the last two births before the survey, and the solid line counts all births. 2005-06 has both.',
            tableCopy: { note: 'Earlier surveys covered the last two births in three years to ever-married women. From 2005–06, surveys covered all births in five years. Both measures exist for 2005–06.' },
            sources: [withTable(NFHS_3, 'Tables 8.12 and 8.23'), withTable(NFHS_4, 'Table 8.27'), NFHS_6],
            format: { decimals: 1, unit: '%' },
            y: { min: 0, max: 100, step: 20 },
            breaks: [{ x: '2006', before: 'Last two births', label: 'All births' }],
            joined: true,
            series: [
              { ...nfhsTrend('last-two', 'Last two births', 'ink', 'institutional-births', 'last-two-births'), dash: true },
              nfhsTrend('all', 'Facility births', 'ink', 'institutional-births', 'all-births'),
            ],
            know: [
              'The NFHS-3 report aligns the first three rounds to the last two births in the prior three years.',
              'The early definition covers ever-married women only. In 2005-06 it gives 40.8%, and the later definition gives 38.7%.',
              'NFHS-3 to NFHS-5 also report all births in the prior five years. The NFHS-6 fact sheet gives its own result beside the NFHS-5 estimate.',
              'NFHS-6 results are provisional.',
            ],
            processing: [
              'Take the early series from Table 8.23 of the NFHS-3 report.',
              'Take both all-birth estimates from Table 8.27 of the NFHS-4 report, then use the NFHS-6 fact sheet for the latest two rounds.',
              'Separate the lines where the survey changes the group of births.',
            ],
            nextRelease: 'not announced',
          },
        },
        { text: 'From the 2019–21 survey to 2023–24, the estimated share of births in health facilities rose by 16.5 percentage points in Nagaland, compared with 2 points nationally.' },
        {
          chart: {
            kind: 'slope',
            slug: 'facility-births-by-state',
            checked: '2026-12-28',
            title: 'Births in health facilities by state and UT, 2019-21 and 2023-24',
            subtitle: 'Percentage of births in the five years before each survey (NFHS-5 and NFHS-6).',
            punches: { office: 'IIPS', unit: '%', period: '2019-21 and 2023-24' },
            status: ['Survey estimate', 'Provisional'],
            provisionalPeriod: '2023-24',
            note: 'Change is in percentage points (pp). Manipur was not surveyed in 2023–24.',
            sources: [withTable(NFHS_6, 'Indicator 35, Institutional births (%)'), withTable(NFHS_5, 'Table 8.31, Manipur')],
            format: { decimals: 1, unit: '%' },
            series: [
              { key: 'nfhs5', label: '2019-21', color: 'slate', file: 'health/nfhs-key-indicators-by-state.csv', where: { round: 'NFHS-5', indicator: 'institutional-births' } },
              { key: 'nfhs6', label: '2023-24', color: 'ink', file: 'health/nfhs-key-indicators-by-state.csv', where: { round: 'NFHS-6', indicator: 'institutional-births' } },
            ],
            missing: { manipur: 'NFHS-6 did not survey Manipur' },
            know: [
              'A facility birth is a birth in a public or private hospital, health centre or clinic. The share counts all births in the five years before the survey.',
              'NFHS-5 and NFHS-6 use the same definition. The NFHS-6 fact sheets print the NFHS-5 value beside each NFHS-6 value, so the two surveys are comparable.',
              'NFHS-6 results are provisional, as the fact sheets say.',
              'Small changes may reflect sampling variation. Overlapping dots mean the two percentages are close, not necessarily equal.',
              'The change is derived: the 2023-24 value minus the 2019-21 value, in percentage points.',
            ],
            processing: [
              'Take both values from the NFHS-6 fact sheets where available. For Manipur, use the NFHS-5 India report, Table 8.31, page 320, for 2019-21 only.',
              'Draw both periods on one scale. Join the two values of a state only when both exist.',
              'Derived: subtract the 2019-21 value from the 2023-24 value for the change.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          chart: {
            kind: 'line',
            slug: 'childhood-vaccination',
            title: 'Full childhood vaccination in India, 1992-93 to 2023-24',
            subtitle: 'Children aged 12 to 23 months with all basic doses, India.',
            punches: { office: 'IIPS', unit: '%', period: '2023-24' },
            status: ['Survey estimate', 'Method break', 'Provisional'],
            provisionalPeriod: '2023-24',
            note: 'From NFHS-5 the survey counts the pentavalent vaccine as well as DPT. The break marks this change.',
            tableCopy: { note: 'From NFHS-5 (2019-21) the survey counts the pentavalent vaccine as well as DPT. Do not compare “Card seen” with the later “Card only” estimates.' },
            sources: [withTable(NFHS_1, 'Table 9.10'), withTable(NFHS_2, 'Table 6.9'), withTable(NFHS_3, 'Tables 9.3 and 9.6'), withTable(NFHS_4, 'Tables 9.3 and 9.6'), NFHS_6],
            format: { decimals: 1, unit: '%' },
            y: { min: 0, max: 100, step: 20 },
            breaks: [{ x: '2020', label: 'NFHS-5 method' }],
            joined: true,
            series: [
              nfhsTrend('basic-dpt', 'Card or recall, early', 'ink', 'full-immunisation-card-or-recall', 'basic-vaccines-dpt'),
              nfhsTrend('card-seen', 'Card seen', 's4', 'full-immunisation-card', 'card-seen'),
              nfhsTrend('card-or-recall', 'Card or recall', 'ink', 'full-immunisation-card-or-recall', 'factsheet-card-or-recall'),
              nfhsTrend('card-only', 'Card only', 's4', 'full-immunisation-card', 'factsheet-card-only'),
            ],
            know: [
              'The early schedule includes BCG, measles and three doses each of DPT and polio. It excludes the polio dose at birth.',
              'Card or recall uses the vaccination card or the mother’s answers.',
              'The card-only and card-or-recall rates have different denominators in the early reports.',
              'In the first four rounds, the card-seen rate covers only children whose cards the interviewer saw. Do not compare it with the later fact-sheet rates.',
            ],
            processing: [
              'Use the vaccine source tables in the first four national reports for the share among children whose cards were seen.',
              'Use the NFHS-3 and NFHS-4 trend tables for the early card-or-recall series.',
              'Keep the NFHS-5 and NFHS-6 values as paired in the NFHS-6 fact sheet.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          chart: {
            kind: 'line',
            slug: 'anaemia-among-women',
            title: 'Anaemia among women in India, 1998-99 to 2019-21',
            subtitle: 'Women aged 15 to 49 with anaemia, India.',
            punches: { office: 'IIPS', unit: '%', period: '2019-21' },
            status: ['Survey estimate', 'Method break'],
            note: 'Both 2005–06 estimates exclude Nagaland. The 2023–24 survey did not report anaemia. The health ministry moved testing to a separate survey.',
            sources: [withTable(NFHS_3, 'Table 10.24.1'), withTable(NFHS_4, 'Table 10.21.1'), PIB_ANAEMIA],
            format: { decimals: 1, unit: '%' },
            y: { min: 45, max: 60, step: 5 },
            breaks: [{ x: '2006', before: 'Ever married', label: 'All women' }],
            joined: true,
            series: [
              { ...nfhsTrend('ever-married', 'Ever-married women', 'ink', 'anaemia-women-15-49', 'ever-married-women'), dash: true },
              nfhsTrend('all', 'All women', 'ink', 'anaemia-women-15-49', 'all-women'),
            ],
            know: [
              'The survey uses a finger-prick blood sample to measure haemoglobin.',
              'The threshold is below 12 grams per decilitre for women who are not pregnant and below 11 for pregnant women.',
              'NFHS-2 tested ever-married women only. NFHS-3 reported both groups and left out Nagaland. NFHS-1 did not test haemoglobin.',
              'MoHFW moved the measure to the ICMR-NIN Diet and Biomarkers Survey (DABS-I). It uses venous blood and has not published results.',
            ],
            processing: [
              'Take the estimates for ever-married women from Table 10.24.1 of the NFHS-3 report.',
              'Take the estimates for all women from the NFHS-3 and NFHS-4 reports and PIB release 1782638.',
              'Use each source’s estimate for any anaemia, which includes mild, moderate and severe anaemia.',
            ],
            nextRelease: 'not announced',
          },
        },
        { text: 'In 33 of the 35 states and UTs surveyed both times, estimated stunting among children under five was lower in 2023–24 than in 2019–21.' },
        {
          chart: {
            kind: 'dots',
            slug: 'stunting-by-state',
            title: 'Child stunting by state and UT, 2015-16 to 2023-24',
            subtitle: 'Share of children under five who are too short for their age. The fall compares 2019–21 with 2023–24.',
            mapCopy: {
              title: 'Estimated child stunting by state and UT, 2023–24',
              subtitle: 'Share of children under 5 who are too short for their age.',
            },
            punches: { office: 'IIPS', unit: '%', period: '2023-24' },
            status: ['Survey estimate', 'Provisional'],
            provisionalPeriod: '2023-24',
            note: 'Three UTs have no 2015-16 value because their boundaries changed. NFHS-6 did not survey Manipur.',
            tableCopy: { note: 'Boundary changes prevent a comparison for three UTs in 2015-16.' },
            sources: [withTable(NFHS_4, 'Table 10.2'), withTable(NFHS_5, 'Table 10.2, Manipur'), NFHS_6],
            format: { decimals: 1, unit: '%' },
            by: 'geography',
            hollow: ['nfhs4'],
            pin: ['india'],
            sortBy: 'nfhs6',
            map: { series: 'nfhs6', scale: 'seq', better: 'low' },
            missing: { manipur: 'NFHS-6 did not survey Manipur' },
            series: [
              { key: 'nfhs4', label: '2015-16', color: 'other', file: 'health/nfhs-stunting-history-by-state.csv', where: { round: 'NFHS-4' } },
              { key: 'nfhs5', label: '2019-21', color: 'slate', file: 'health/nfhs-stunting-history-by-state.csv', where: { round: 'NFHS-5' } },
              { key: 'nfhs6', label: '2023-24', color: 'ink', file: 'health/nfhs-stunting-history-by-state.csv', where: { round: 'NFHS-6' } },
            ],
            know: [
              'A stunted child is too short for their age, a sign of long-term undernutrition.',
              'NFHS-4 to NFHS-6 use the same WHO growth standards.',
              'NFHS-4 reports Andhra Pradesh and Telangana separately.',
              'NFHS-4 used older boundaries for Jammu and Kashmir, Ladakh, and Dadra and Nagar Haveli and Daman and Diu, so those rows start at NFHS-5.',
              'NFHS-6 results are provisional, as the fact sheets say.',
              'In 2023-24, Dadra and Nagar Haveli and Daman and Diu had the highest share at 37.1%. Puducherry had the lowest at 16.6%.',
              'Samples in Andaman and Nicobar Islands and Lakshadweep are small, so their changes are less certain.',
            ],
            processing: [
              'Take the NFHS-4 estimates from Table 10.2 of the national report where boundaries match.',
              'Take both recent estimates from the NFHS-6 state and UT fact sheets. Use the NFHS-5 national report for Manipur.',
              'Sort the states and UTs by the NFHS-6 value. Place India first.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How common are tobacco use and excess weight?',
      lede: 'From 2019–21 to 2023–24, estimated tobacco use at ages 15+ fell in 24 of 35 states and UTs for men and 20 for women. The latest figures are provisional.',
      blocks: [
        {
          chart: {
            kind: 'dots',
            slug: 'tobacco-use-by-state',
            checked: '2026-11-25',
            title: 'Tobacco use by state and UT, women and men, 2019-21 and 2023-24',
            subtitle: 'Share of people aged 15 and over who use any kind of tobacco.',
            mapCopy: {
              title: 'Estimated tobacco use among men by state and UT, 2023–24',
              subtitle: 'Share of men aged 15 and over who used any tobacco.',
            },
            punches: { office: 'IIPS', unit: '%', period: '2023-24' },
            status: ['Survey estimate', 'Provisional'],
            provisionalPeriod: '2023-24',
            note: 'NFHS-6 did not survey Manipur.',
            tableCopy: { note: '' },
            sources: [withTable(NFHS_6, 'indicators 98 and 99'), withTable(NFHS_5, 'Table 2.36, Manipur')],
            format: { decimals: 1, unit: '%' },
            by: 'geography',
            hollow: ['women-nfhs6', 'men-nfhs6'],
            pin: ['india'],
            sortBy: 'men-nfhs6',
            axis: { min: 0, max: 80 },
            map: { series: 'men-nfhs6', scale: 'seq', better: 'low' },
            missing: { manipur: 'NFHS-6 did not survey Manipur' },
            series: nfhsAdult('tobacco', '15-plus'),
            know: [
              'The measure counts people aged 15 and over who use any kind of tobacco. In NFHS-5 the household respondent answered for each member.',
              'NFHS-5 and NFHS-6 use the same indicator and age band. The NFHS-6 fact sheets print the NFHS-5 value beside each NFHS-6 value.',
              'NFHS-6 results are provisional, as the fact sheets say.',
              'Some states and UTs have small samples, so small changes may not be real.',
            ],
            processing: [
              'Take indicators 98 and 99 for each state and UT from the NFHS-6 fact sheets, for both rounds.',
              'Check every NFHS-5 value against Table 2.36 of the NFHS-5 India report. All match.',
              "Take Manipur's NFHS-5 values from the same table. NFHS-6 has no Manipur value.",
              "Sort the rows by men's use in 2023-24 and place India first.",
            ],
            nextRelease: 'not announced',
          },
        },
        { text: 'The survey measured weight and height for a narrower age group, 15 to 49. The estimated share who were overweight or obese rose in 33 states and UTs for women and 28 for men.' },
        {
          chart: {
            kind: 'dots',
            slug: 'overweight-by-state',
            checked: '2026-11-25',
            title: 'Overweight or obese adults by state and UT, women and men, 2019-21 and 2023-24',
            subtitle: 'Share of people aged 15–49 with a body mass index of 25 or more. The survey excluded pregnant women and women who had given birth in the previous two months.',
            mapCopy: { title: 'Estimated share of women who were overweight or obese by state and UT, 2023–24' },
            punches: { office: 'IIPS', unit: '%', period: '2023-24' },
            status: ['Survey estimate', 'Provisional'],
            provisionalPeriod: '2023-24',
            note: 'NFHS-6 did not survey Manipur.',
            tableCopy: { note: '' },
            sources: [withTable(NFHS_6, 'indicators 76 and 77'), withTable(NFHS_5, 'Tables 10.20.1 and 10.20.2, Manipur')],
            format: { decimals: 1, unit: '%' },
            by: 'geography',
            hollow: ['women-nfhs6', 'men-nfhs6'],
            pin: ['india'],
            sortBy: 'women-nfhs6',
            axis: { min: 0, max: 60 },
            map: { series: 'women-nfhs6', scale: 'seq', better: 'low' },
            missing: { manipur: 'NFHS-6 did not survey Manipur' },
            series: nfhsAdult('overweight', '15-49'),
            know: [
              'The survey measures the height and weight of each adult. A body mass index (BMI) of 25.0 kg/m² or more counts as overweight or obese.',
              'The figures cover women and men aged 15 to 49. They leave out pregnant women and women who gave birth in the two months before the survey.',
              'NFHS-5 and NFHS-6 use the same cut-off and age band.',
              'NFHS-6 results are provisional, as the fact sheets say.',
            ],
            processing: [
              'Take indicators 76 and 77 for each state and UT from the NFHS-6 fact sheets, for both rounds.',
              'Check every NFHS-5 value against Tables 10.20.1 and 10.20.2 of the NFHS-5 India report. All match.',
              "Take Manipur's NFHS-5 values from the same tables. NFHS-6 has no Manipur value.",
              "Sort the rows by women's share in 2023-24 and place India first.",
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How common is disability, and who receives help?',
      lede: 'The 2018 National Sample Survey estimated that 2.2% of people in India had a disability. It counted impairments lasting at least a year that limited participation in daily life.',
      blocks: [
        {
          chart: {
            kind: 'states',
            slug: 'disability-by-state',
            checked: '2026-11-25',
            title: 'People with a disability by state and UT, 2018',
            subtitle: 'Share of residents with any disability, rural and urban combined.',
            punches: { office: 'MoSPI · NSS', unit: '% of persons', period: 'Jul to Dec 2018' },
            status: ['Survey estimate'],
            note: `The relative standard error is 16.61% in the Andaman and Nicobar Islands. ${NSS76_GEOGRAPHY}`,
            sources: [withTable(NSS_583, 'Table 1.2 and Table RSE1'), nss583Api(1)],
            format: { unit: '%', decimals: 1 },
            data: { file: DISABILITY_STATE, where: { sex: 'person', sector: 'rural+urban' }, note: 'note' },
            open: 'map',
            scale: 'seq',
            short: 'People with a disability',
            missing: NSS76_MISSING,
            know: [
              NSS76_DEFINITION,
              NSS76_NOT_CENSUS,
              NSS76_SMALL_STATES,
              'The RSE is above 10% in Andaman and Nicobar Islands, Chandigarh, Arunachal Pradesh, Goa and Lakshadweep. Read their shares with care.',
              NSS76_GEOGRAPHY,
              'Persons include transgender persons. The data file also gives men and women, and rural and urban areas.',
            ],
            processing: [
              'Take indicator 1 from the eSankhyiki API for each state and UT, by sex and by rural and urban areas.',
              'Check every value against Table 1.2 of NSS Report 583, and the India values against Statement 1. The build stops on any difference.',
              'Add the RSE of each share from Table RSE1 of the report.',
              'Keep the shares as NSO prints them, to one decimal place.',
            ],
            nextRelease: 'not announced',
          },
        },
        { text: 'Locomotor disability means difficulty moving. It includes conditions such as cerebral palsy and the lasting effects of polio.' },
        {
          chart: {
            kind: 'bars',
            slug: 'disability-by-type',
            checked: '2026-11-25',
            title: 'People with a disability by type in India, 2018',
            subtitle: 'Share of the whole population and of each sex with each type of disability.',
            punches: { office: 'MoSPI · NSS', unit: '% of persons', period: 'Jul to Dec 2018' },
            status: ['Survey estimate'],
            note: 'People with multiple disabilities count in each relevant category. The share of women in “Other” was positive but rounded to 0.0%.',
            sources: [withTable(NSS_583, 'Table 4.1 and Statement 4'), nss583Api(2)],
            format: { unit: '%', decimals: 1 },
            by: 'disability_type',
            rowHead: 'Type of disability',
            order: DISABILITY_TYPES,
            labels: {
              locomotor: 'Locomotor (movement)',
              hearing: 'Hearing',
              visual: 'Visual',
              'speech-and-language': 'Speech and language',
              intellectual: 'Intellectual disability',
              'mental-illness': 'Mental illness',
              other: 'Other',
            },
            series: [
              { key: 'all', label: 'Women and men', color: 'ink', file: DISABILITY_TYPE, x: 'disability_type', where: { geography: 'india', sex: 'person', sector: 'rural+urban', disability_type: DISABILITY_TYPES } },
              { key: 'women', label: 'Women', color: 's3', file: DISABILITY_TYPE, x: 'disability_type', where: { geography: 'india', sex: 'female', sector: 'rural+urban', disability_type: DISABILITY_TYPES } },
              { key: 'men', label: 'Men', color: 's2', file: DISABILITY_TYPE, x: 'disability_type', where: { geography: 'india', sex: 'male', sector: 'rural+urban', disability_type: DISABILITY_TYPES } },
            ],
            know: [
              NSS76_DEFINITION,
              'NSO groups the conditions in the Act into broad types. Locomotor disability includes polio, cerebral palsy, dwarfism, leprosy cured persons and acid attack victims. Intellectual disability includes specific learning disabilities and autism. Other includes chronic neurological conditions and blood disorders such as thalassemia.',
              'NSO prints 0.0% where the sample has some persons but the share rounds to zero: other types among women.',
              NSS76_NOT_CENSUS,
              'The data file gives each type for every state and UT, and for rural and urban areas. State values for the rarer types rest on small samples.',
            ],
            processing: [
              'Take indicator 2 from the eSankhyiki API, for India and each state and UT, by sex and by rural and urban areas.',
              'Check every value against Table 4.1 of NSS Report 583, and the India values against Statement 4. The build stops on any difference.',
              'Check that the "any disability" column equals the share in Table 1.2.',
            ],
            nextRelease: 'not announced',
          },
        },
        { text: 'The survey asked people with a disability about help ranging from a pension or a loan to treatment, equipment and job training.' },
        {
          chart: {
            kind: 'bars',
            slug: 'disability-aid-received',
            checked: '2026-11-25',
            title: 'Aid or help received by people with a disability in India, 2018',
            subtitle: 'Main source of aid from government or other organisations among people with disabilities in India.',
            punches: { office: 'MoSPI · NSS', unit: '% of persons with disability', period: 'Jul to Dec 2018' },
            status: ['Survey estimate'],
            note: 'Each person counts once, under the source they named as most important. Shares may not add to 100 because of rounding.',
            sources: [withTable(NSS_583, 'Table 32.1 and Statement 32'), nss583Api(13)],
            format: { unit: '%', decimals: 1 },
            by: 'sex',
            rowHead: 'People with a disability',
            stacked: true,
            order: ['person', 'female', 'male'],
            labels: { person: 'Women and men', female: 'Women', male: 'Men' },
            series: [
              { key: 'government', label: 'From the government', color: 's5', file: DISABILITY_AID, x: 'sex', where: { geography: 'india', sector: 'rural+urban', aid: 'government' } },
              { key: 'other-organisation', label: 'From another organisation', color: 's6', file: DISABILITY_AID, x: 'sex', where: { geography: 'india', sector: 'rural+urban', aid: 'other-organisation' } },
              { key: 'none', label: 'No aid or help', color: 'other', file: DISABILITY_AID, x: 'sex', where: { geography: 'india', sector: 'rural+urban', aid: 'none' } },
            ],
            know: [
              'NSO asked each person with a disability whether they received aid or help, and from whom. A person with aid from more than one source counts under the one they named as most important.',
              'Aid or help from the government includes help with education or training, aids and appliances, surgery or other treatment, a job, a disability pension, a loan and other social security (Report 583, paragraph 2.28).',
              NSS76_DEFINITION,
              'The data file also gives rural and urban areas, and each state and UT.',
            ],
            processing: [
              'Take indicator 13 from the eSankhyiki API, for India and each state and UT, by sex and by rural and urban areas.',
              'Check every value against Table 32.1 of NSS Report 583, and the India values against Statement 32. The build stops on any difference.',
            ],
            nextRelease: 'not announced',
          },
        },
        { text: 'Kerala and Odisha had the same estimated share of people with a disability (3.2%). Of those people, 40.8% in Kerala and 29.1% in Odisha named the government as their main source of help.' },
        {
          chart: {
            kind: 'states',
            slug: 'disability-government-aid-by-state',
            checked: '2026-11-25',
            title: 'People with a disability who got aid or help from the government, by state and UT, 2018',
            subtitle: 'Share of all people with disabilities who named government as their main source of aid, including those without aid in the total.',
            punches: { office: 'MoSPI · NSS', unit: '% of persons with disability', period: 'Jul to Dec 2018' },
            status: ['Survey estimate'],
            note: `Goa’s sample included just 137 people with disabilities. ${NSS76_GEOGRAPHY}`,
            sources: [withTable(NSS_583, 'Table 32.1'), nss583Api(13)],
            format: { unit: '%', decimals: 1 },
            data: { file: DISABILITY_AID, where: { aid: 'government', sex: 'person', sector: 'rural+urban' }, note: 'note' },
            open: 'chart',
            scale: 'seq',
            short: 'Disability aid from the government',
            missing: NSS76_MISSING,
            know: [
              'Each person counts once, under the source of aid or help they named as most important. A person with government aid who named another source counts under that source.',
              NSS76_SMALL_STATES,
              'NSO publishes no RSE for this share. The survey counted fewer than 200 people with a disability in Andaman and Nicobar Islands, Chandigarh, Goa and Lakshadweep (Appendix B, Table 1).',
              NSS76_GEOGRAPHY,
            ],
            processing: [
              'Take indicator 13 from the eSankhyiki API: the share whose main aid or help came from the government, all persons, rural and urban areas together.',
              'Check every value against Table 32.1 of NSS Report 583. The build stops on any difference.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'Who pays for health care?',
      lede: 'In India’s National Health Accounts, government spending overtook what households paid directly for care in FY 2021–22. The government share stayed higher through FY 2023–24.',
      blocks: [
        {
          chart: {
            kind: 'line',
            slug: 'out-of-pocket-health-spending',
            title: 'Out-of-pocket and government health spending shares, India, 2000 to 2023-24',
            subtitle: 'Shares of India’s health spending paid directly by households and by government. The Indian accounts switched household surveys in FY 2017–18 and added sources in FY 2022–23.',
            punches: { office: 'MoHFW · WHO', unit: '% of spending', period: '2000 to 2023-24' },
            status: ['Method break'],
            note: 'Solid lines and dots: Indian accounts, % of total spending. Dashed lines: WHO, % of current spending, excluding capital. WHO counts domestic government spending.',
            tableCopy: {
              note: 'Indian accounts include capital spending. WHO excludes it, counts domestic government spending and uses the calendar year in which the Indian financial year starts.',
              footnotes: {
                'Provisional public expenditure share derived from Table 1.5': 'From Table 1.5',
                'Out-of-pocket share from NSS 75th round, 2017-18; new data sources added from NHA 2022-23': 'NSS 2017-18 and new sources from 2022-23',
                'new data sources added from NHA 2022-23': 'New sources from 2022-23',
                'Out-of-pocket share from NSS 75th round, 2017-18': 'NSS 2017-18',
                'Out-of-pocket share extrapolated from NSS 71st round, 2014': 'Extrapolated from NSS 2014',
                'Derived from Tables 4.1 and 1.1': 'From Tables 4.1 and 1.1',
                'Table 6 comparison of the two accounts': 'Table 6 comparison',
                'Derived from direct household payments in Table 2.14 and total spending in Figure 2.5': 'Table 2.14 and Figure 2.5',
                'Sum of central, state and local government shares in Figure 2.5': 'All levels of government, Figure 2.5',
              },
            },
            sources: [
              withTable(NHA_2023_24, 'Table 1'), withTable(NHA_2013_14, 'Table 6'),
              withTable(NHA_2004_05, 'Tables 1.1, 1.5 and 4.1'), withTable(NCMH, 'Figure 2.5 and Table 2.14'), WHO_GHED,
            ],
            format: { decimals: 1, unit: '%' },
            y: { min: 0, max: 80, step: 20 },
            breaks: [
              { x: '2013', label: 'Annual NHA starts' },
              { x: '2017', label: 'New survey' },
              { x: '2022', label: 'New sources' },
            ],
            callouts: [
              { series: 'public-provisional', x: '2007', label: 'Government (provisional)' },
            ],
            series: [
              // WHO runs unbroken from 2000, beside the Indian accounts where both exist.
              healthSpendingSeries('oope-who', 'Out of pocket (WHO)', 's7', { series: 'oope-share-of-che', source_kind: 'international estimate', use: ['chart', 'overlap'] }, true),
              healthSpendingSeries('ghe-who', 'Government (WHO)', 's6', { series: 'gghed-share-of-che', source_kind: 'international estimate', use: ['chart', 'overlap'] }, true),
              ...([
                ['oope', 'Out of pocket', 's7', 'oope-share-of-the'],
                ['ghe', 'Government', 's6', 'ghe-share-of-the'],
              ] as const).flatMap(([key, label, color, series]) => [
                healthSpendingSeries(`${key}-2001`, label, color, { series, period: '2001-02', source_kind: 'archived copy' }),
                healthSpendingSeries(`${key}-2004`, label, color, { series, period: '2004-05', source_kind: key === 'oope' ? 'archived copy' : 'official' }),
                healthSpendingSeries(`${key}-nss71`, label, color, { series, source: 'nha-2023-24', period: ['2013-14', '2014-15', '2015-16', '2016-17'] }),
                healthSpendingSeries(key, label, color, { series, source: 'nha-2023-24', period: ['2017-18', '2018-19', '2019-20', '2020-21', '2021-22', '2022-23', '2023-24'] }),
              ]),
              healthSpendingSeries('public-provisional', 'Government (provisional)', 's6', { series: 'public-share-of-the', source_kind: 'archived copy' }),
            ],
            know: [
              'Out-of-pocket spending is what households pay directly for care. Governments, insurers and others pay other shares.',
              'Total health expenditure includes capital spending. Current health expenditure excludes it. WHO counts domestic general government spending.',
              'The early Indian accounts used a different method. Public spending from 2005-06 to 2008-09 is provisional.',
              'The accounts used the 2014 household survey through 2016-17. A new survey with a bigger sample first informed the 2017-18 figures.',
              'The 2022-23 accounts added new data sources. The out-of-pocket share rose from 39.4% to 43.4% that year.',
            ],
            processing: [
              'Draw the Indian accounts where they give a share, and the WHO estimates for every year from 2000 beside them.',
              'Keep the 2001-02 and 2004-05 figures separate. Split the annual Indian series when the household survey changes in 2017-18.',
              'Compare the shares by the start year of each Indian financial year. Keep the overlapping WHO figures in the data file.',
            ],
            nextRelease: 'not announced',
          },
        },
        { text: 'In FY 2023-24, households in Kerala and Uttar Pradesh paid about two thirds of each state’s health bill directly. That share does not tell us how many rupees each family spent.' },
        {
          chart: {
            kind: 'states',
            slug: 'out-of-pocket-health-spending-by-state',
            title: 'Out-of-pocket share of health spending by state, 2023-24',
            subtitle: 'Share of total health spending that households pay directly, 21 states.',
            punches: { office: 'NHSRC', unit: '% of total', period: '2023-24' },
            note: 'Only 21 states had large enough samples in the 2017–18 survey. Jammu and Kashmir includes Ladakh. A high share alone does not show financial hardship.',
            sources: [withTable(NHA_2023_24, 'Table A.6')],
            format: { decimals: 1, unit: '%' },
            // LATER: the board gives this frame Chart and Table tabs only, no Map (21 states); 'states' always has a Map tab.
            data: { file: 'health/out-of-pocket-health-spending.csv', where: { series: 'oope-share-of-the', period: '2023-24' } },
            open: 'chart',
            scale: 'seq',
            short: 'Out-of-pocket share',
            know: [
              'NHSRC gives shares for 21 states only. Assam is the only North-Eastern one. The samples for other states and UTs, including Delhi and Goa, are too small.',
              'State shares still rest on the NSS 75th round (2017-18).',
              'A high share does not on its own show hardship. Kerala\'s share, 65.2%, sits beside total spending of ₹13,605 per person.',
              'The NHA "Jammu and Kashmir" is the erstwhile state, so it includes Ladakh.',
            ],
            processing: [
              'Take the out-of-pocket share of total health expenditure for each state from Table A.6 of the National Health Accounts Estimates for India 2023-24.',
              'Take the India value from Table 1 of the same report for the reference line.',
              'Rank the 21 states by the published share.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How do infant and maternal mortality vary by state?',
      lede: 'For infant deaths, the SRS reports 2024 alone for 21 states and UTs. For the other 15, it pools births and deaths across 2022-24. Compare rates within each group.',
      blocks: [
        {
          chart: {
            kind: 'states',
            slug: 'infant-mortality-by-state',
            title: 'Infant mortality by state and UT, 2024',
            subtitle: 'Deaths before age one per 1,000 live births. The survey covers 2024 for 21 states and UTs and combines 2022–24 for the other 15.',
            related: ['infant-mortality', 'birth-death-rates-by-state'],
            punches: { office: 'ORGI', unit: 'per 1,000', period: '2024' },
            tableCopy: { unit: 'deaths per 1,000 live births' },
            coverage: '2024 or 2022–24 pooled',
            status: ['Survey estimate'],
            note: 'Compare rates within each period. Manipur’s estimates rest on just 130 SRS sample units.',
            sources: [withTable(SRS_BULLETIN_2024, 'Table 1')],
            format: { decimals: 0 },
            // LATER: the board draws pooled (2022-24) rates with a dotted tile edge, from `estimate_basis`.
            bins: [10, 15, 20, 25, 30],
            data: { file: 'health/imr-by-state-2024.csv', note: 'estimate_basis' },
            open: 'map',
            scale: 'seq',
            better: 'low',
            noRank: true,
            short: 'Infant mortality',
            know: [
              'The infant mortality rate counts deaths before age one for every 1,000 live births.',
              'SRS gives a single-year rate for India and the 21 bigger states. The 15 smaller states and UTs get a three-year pool, 2022-24.',
              'Compare a state with the states in its own group, because the two groups use different periods.',
              'Manipur\'s rate of 2 rests on 130 SRS sample units only.',
              'Table 1 gives rural and urban rates for smaller places too. Table 5 omits their breakdown by sex within rural and urban areas.',
            ],
            processing: [
              'Take the rate for India and each of the 36 states and UTs from Table 1 of the SRS Bulletin 2024.',
              'Show the 95% confidence limits from Table 3, columns 8 and 9. ORGI withholds them for the pooled rates because samples are small and intervals wide.',
              'Record for each state whether ORGI gives a single year or a three-year pool.',
              'Keep the rates as ORGI prints them, as whole numbers.',
              'Colour the map in fixed bins of 5 per 1,000.',
            ],
            nextRelease: 'not announced',
          },
        },
        { text: 'In 2022–24, Kerala’s estimated maternal mortality was 24 deaths per {{100000 plain 0}} live births and Tamil Nadu’s was 25. Sampling error could explain the difference.' },
        {
          chart: {
            kind: 'states',
            slug: 'maternal-mortality-by-state',
            title: 'Maternal mortality ratios by state, 2022–24',
            subtitle: 'Maternal deaths per 100,000 live births in India, 19 states and the remaining states and UTs combined.',
            punches: { office: 'ORGI', unit: 'per 1,00,000', period: '2022-24' },
            status: ['Survey estimate'],
            note: 'Wide 95% confidence intervals make small differences between states uncertain.',
            tableCopy: { note: 'SRS reports the remaining states and UTs together: 84 maternal deaths per 100,000 live births (95% confidence interval: 62–107).' },
            sources: [withTable(SRS_MMR_2022_24, 'Table 1')],
            format: { decimals: 0 },
            // Whiskers show the 95% confidence interval SRS publishes for each state.
            data: { file: 'health/mmr-by-state-2022-24.csv', where: { geography: MMR_STATES }, interval: ['ci95_lower', 'ci95_upper'] },
            open: 'chart',
            scale: 'seq',
            better: 'low',
            short: 'Maternal mortality',
            know: [
              'The maternal mortality ratio counts the women who die from pregnancy or childbirth for every 1,00,000 live births, pooled over 2022 to 2024.',
              'SRS gives a ratio for 19 bigger states. It reports all the other states and UTs together as one group.',
              'The 95% confidence intervals are wide, so small gaps may not be real. Kerala\'s runs from 0 to 50, Chhattisgarh\'s from 48 to 199.',
              'The bulletin also gives three regional subtotals. This chart does not show them.',
            ],
            processing: [
              'Take each ratio and its 95% confidence interval from Table 1 of the SRS Special Bulletin on Maternal Mortality 2022-24.',
              'Order the 19 states by the published ratio. Show the combined estimate for the remaining states and UTs separately.',
              'Keep the ratios and the interval limits as ORGI prints them, as whole numbers.',
            ],
            nextRelease: 'not announced',
          },
        },
        { text: 'In 2024, registered deaths amounted to 99.4% of the estimated total for India, but only 50.7% in Jharkhand. The estimates use survey rates and projected population.' },
        {
          chart: {
            kind: 'dots',
            slug: 'registration-of-births-and-deaths-by-state',
            checked: '2026-11-25',
            title: 'Registration of births and deaths by state and UT, 2024',
            subtitle: 'Registered births and deaths as a share of the births and deaths ORGI estimates, 36 states and UTs.',
            mapCopy: {
              title: 'Death registrations by state and UT, 2024',
              subtitle: 'Registered deaths as a share of estimated deaths.',
              note: 'ORGI caps states and UTs at 100%, not India. Registrations count deaths where they happened. Estimates count them where people lived. Deaths registered in 2024 include some that occurred earlier.',
            },
            punches: { office: 'ORGI · CRS', unit: '% of estimated', period: '2024' },
            note: 'ORGI caps state and UT figures at 100%. Registrations count events where they happened, estimates where people lived. Registrations in 2024 include earlier births and deaths.',
            sources: [withTable(CRS_2024, 'Statement 2')],
            format: { decimals: 1, unit: '%' },
            by: 'geography',
            pin: ['india'],
            sortBy: 'deaths',
            axis: { min: 0, max: 100 },
            map: { series: 'deaths', scale: 'seq', better: 'high' },
            series: [
              { key: 'deaths', label: 'Deaths', color: 's8', file: 'health/crs-registration-level-by-state-2024.csv', x: 'geography', where: { event: 'deaths' }, note: 'note' },
              { key: 'births', label: 'Births', color: 's5', file: 'health/crs-registration-level-by-state-2024.csv', x: 'geography', where: { event: 'births' }, note: 'note' },
            ],
            know: [
              'The Civil Registration System (CRS) counts the births and deaths that people register. Registered counts are not true totals: an event that nobody registers is not counted.',
              'ORGI computes the level of registration against estimated events. It multiplies the SRS birth or death rate by the projected mid-year population, and divides the registered events by that estimate.',
              'ORGI prints 100.0% where registered events exceed the estimate. It says events are registered where they happen, while SRS counts people where they live, and that SRS estimates for small states can be low.',
              'India\'s level divides all registered events by all estimated events, so it is not capped at 100.',
              'The mid-year populations come from the 2011-based projections of the National Commission on Population.',
            ],
            processing: [
              'Take the estimated births and deaths and the level of registration for India and each state and UT from Statement 2 of the CRS report 2024.',
              'Add the registered births and deaths for 2024 from Statements 10 and 11, and check that the states add up to India.',
              'For Nagaland, divide the births registered after one year in Statement 27 (57,670) by all 61,219 birth registrations in Statement 10.',
              "Check that each estimate equals the state's SRS 2024 rate times its mid-year population.",
              'The data file also keeps our own ratio of registered to estimated events, marked derived. It is not capped at 100.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How does life expectancy in India compare with other countries?',
      lede: 'The United Nations (UN) estimates that life expectancy in India was lower than in Pakistan and Indonesia in 1990, but higher than in both by 2023.',
      blocks: [
        {
          chart: annualComparison({
            slug: 'life-expectancy-comparison',
            file: 'wdi-life-expectancy.csv',
            title: 'Life expectancy at birth in India and other countries',
            subtitle: 'Life expectancy at birth in years. The UN models the country estimates. The World Bank calculates the world average.',
            unit: 'years',
            latest: '2023',
            format: { decimals: 1 },
            status: ['Modelled estimate'],
            sources: [WDI.lifeExpectancy],
            know: [
              'WDI takes these values from the UN Population Division, World Population Prospects 2024, medium variant. We checked all seven countries against the UN file. They agree to three decimals.',
              'WPP 2024 gives estimates up to 2023 and projections from 2024. WDI also prints 2024, a projection, so the chart stops at 2023.',
              "SRS, India's own source, gives 70.6 years for 2020-24, below the UN estimate of 72.0 years for 2023.",
              'The world value is the World Bank average of the countries in WDI. It differs slightly from the UN world figure.',
              'WDI notes that the UN annual values are interpolated from five-year data, so they may not reflect real events.',
            ],
            processing: ['Check every country value against the WPP 2024 Demographic Indicators file, medium variant.', 'Order the rows by the 2023 estimate. Compare 2019, 2021 and 2023 using the same dates for every row.'],
          }),
        },
        {
          text: 'The UN estimates life expectancy one year at a time. India’s SRS combines deaths in 2021 with four other years, so the drop is less visible.',
        },
        {
          chart: {
            kind: 'line',
            slug: 'life-expectancy-srs-and-un',
            checked: '2026-11-27',
            title: 'Life expectancy at birth in India, SRS and UN estimates, 1970-75 to 2023',
            subtitle: "Life expectancy at birth in years: India's own estimate from the Sample Registration System and the UN estimate, on one scale. The two lines are never joined.",
            punches: { office: 'ORGI · UN', unit: 'years', period: '2020-24 · 2023' },
            coverage: 'SRS 1970–75 to 2020–24, UN 1970–2023',
            status: ['Survey estimate', 'Modelled estimate'],
            note: 'SRS values are five-year periods, placed at their middle year. UN values are single years from a model, drawn dashed.',
            tableCopy: {
              subtitle: 'Life expectancy at birth in years, India. Estimates from the Sample Registration System (SRS) and the UN.',
              note: 'The SRS groups several years together. For example, 2022 stands for 2020–24. Estimates from 1987–91 to 1997–2001 exclude Jammu and Kashmir. The UN model estimates each year separately.',
            },
            sources: [withTable(SRS_LIFE_TABLES, 'Statement 1'), WDI.lifeExpectancy],
            format: { decimals: 1 },
            y: { min: 40, max: 80, step: 10 },
            // The SRS line ends a year before the UN line, so it is named by a callout, not an end label.
            callouts: [{ series: 'srs', x: '2022', label: 'ORGI, SRS: 70.6 in 2020-24' }],
            series: [
              { key: 'srs', label: 'ORGI, SRS life tables', color: 'ink', file: 'health/life-expectancy-india-1970-2024.csv', x: 'mid_year', xLabel: 'period', where: { geography: 'india', residence: 'total', sex: 'total' } },
              { key: 'un', label: 'UN, WPP 2024', color: 's6', dash: true, file: 'international/wdi-life-expectancy.csv', where: { iso3: 'IND', period: Array.from({ length: 2023 - 1970 + 1 }, (_, i) => String(1970 + i)) } },
            ],
            know: [
              'Both lines measure the same thing: the years a newborn would live if the death rates of the period stayed the same. Both are in years, so they share one scale.',
              'The methods differ. ORGI builds abridged life tables from the deaths that the SRS sample records over five years. The UN estimates each single year with a model. WDI notes that the UN annual values are interpolated from five-year data.',
              'The UN line dips to 67.3 years in 2021, the year of the second COVID-19 wave. The SRS five-year periods average that year with four others, so they show a smaller dip.',
              'The two lines stay within about one year of each other until 2019. Where they differ, the gap comes from the method, not from a change in India.',
              'The SRS values for 1987-91 to 1997-01 leave out Jammu and Kashmir.',
              'WPP 2024 gives estimates up to 2023 and projections from 2024. The chart stops at 2023.',
            ],
            processing: [
              'Take life expectancy at birth for India, residence total, from Statement 1 of the SRS Based Abridged Life Tables 2020-24, as in the first chart of this page.',
              'Take the UN values for India, 1970 to 2023, from World Bank WDI indicator SP.DYN.LE00.IN, which carries UN World Population Prospects 2024.',
              'Place each SRS period at its middle year. Keep each publisher on its own line. Do not join, splice, smooth or rescale either line.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
  ],
  // LATER: the About band's side line ("How each health measure is made, which are surveys, where the series break, and what is missing.") has no field.
  about: {
    publisher: [
      ['ORGI', 'The Registrar General of India. Runs the Sample Registration System (SRS), a survey of births and deaths. Compiles the Civil Registration System (CRS) of registered births and deaths.'],
      ['IIPS', 'Runs the National Family Health Survey (NFHS) for MoHFW.'],
      ['NHSRC', 'Compiles the National Health Accounts.'],
      ['NSO, MoSPI', 'The National Statistics Office. Ran the survey of persons with disabilities in NSS round 76.'],
      WDI_ABOUT,
    ],
    frequency: [
      ['SRS Bulletin', 'Yearly. Latest on 20 May 2026.'],
      ['SRS pooled data', 'Maternal mortality, life tables and causes of death, for pooled periods. They come with the bulletin.'],
      ['CRS', 'Yearly. 2024 report on 1 Jul 2026.'],
      ['NFHS', 'Every few years. NFHS-6 on 29 May 2026.'],
      ['Health accounts', 'Yearly. Latest November 2026.'],
      ['Disability', 'One NSS round, July to December 2018. Report of November 2019.'],
    ],
    revisions: [
      ['NFHS-6', 'Results are provisional, as the fact sheets say.'],
      ['NFHS-5', 'Values shown are as printed in the NFHS-6 fact sheets.'],
      ['Health accounts', 'Added new data sources in 2022-23.'],
    ],
    breaks: [
      'Infant mortality excludes J&K in 1991 to 1997.',
      'Life expectancy excludes J&K in 1987-91 to 1997-01.',
      'Life expectancy periods overlap from 1987-91.',
      'Maternal mortality skips 2012-14 and 2013-15.',
      'Health accounts break in 2017-18 and 2022-23.',
    ],
    coverage: [
      ['Infant mortality', 'All 36 states and UTs.'],
      ['Life tables', 'India and 22 states.'],
      ['Maternal mortality', '19 states and one group for the rest.'],
      ['Causes of death', 'India only.'],
      ['CRS', 'All 36 states and UTs.'],
      ['NFHS-6', '35 states and UTs, not Manipur.'],
      ['Health accounts', '21 states.'],
      ['Disability', '34 states and UTs as they were in 2018.'],
    ],
    missing: [
      'NFHS-6 does not report anaemia, or infant and child mortality.',
      'SRS gives no life expectancy, under-5 or neonatal mortality for smaller states and UTs.',
      'SRS gives no causes of death by state.',
      'No publisher states a reuse licence.',
    ],
  },
  sources: [
    SRS_BULLETIN_2024, SRS_MMR_2022_24, SRS_LIFE_TABLES, SRS_COD_2022_24, SRS_COD_2021_23, CRS_2024, SRS_COMPENDIUM, ...SRS_BIRTH_RATIO_REPORTS,
    NFHS_1, NFHS_2, NFHS_3, NFHS_4, NFHS_5, NFHS_6, PIB_ANAEMIA, NHA_2023_24, NHA_2013_14, NHA_2004_05, NCMH, WHO_GHED, NSS_583,
    WDI.lifeExpectancy,
  ],
  related: [
    { label: 'Population: Fertility rate by state', href: '/charts/fertility-rate-by-state/' },
    { label: 'Population: Birth rate and death rate', href: '/charts/birth-death-rates-by-state/' },
    { label: 'Population: Sex ratio at birth in India', href: '/charts/sex-ratio-at-birth-india/' },
    { label: 'Population: Sex ratio at birth by state', href: '/charts/sex-ratio-at-birth-by-state/' },
    { label: 'States: Tamil Nadu profile', href: '/states/tamil-nadu/' },
    { label: 'How we check: survey estimates', href: '/how-we-check/' },
  ],
}

export default topic
