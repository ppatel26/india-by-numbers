import type { Series, Source, Topic } from '../types'

// Sources: research/data/education/README.md, "Sources".

const udise2025_26: Source = {
  publisher: 'Ministry of Education',
  release: 'UDISE+ 2025-26 booklet, existing structure',
  released: '2026-07-07',
  url: 'https://dashboard.udiseplus.gov.in/report2026/static/media/UDISE+2025_26_Booklet_existing.edd7cd16d934a10377ba.pdf',
}

// Released 28 Aug 2025: PIB release 2161543; the PDF is dated the same day.
const udise2024_25: Source = {
  publisher: 'Ministry of Education',
  release: 'UDISE+ 2024-25 booklet, existing structure',
  released: '2025-08-28',
  url: 'https://dashboard.udiseplus.gov.in/report2026/static/media/UDISE+2024_25_Booklet_existing.118ba29d4773e6372f72.pdf',
}

// The 2022-23 and 2023-24 booklets came out together. Both PDFs are dated 30 Dec 2024; the
// ministry's page for the 2023-24 booklet was created on 27 Dec 2024.
const udise2023_24: Source = {
  publisher: 'Ministry of Education',
  release: 'UDISE+ 2023-24 booklet, existing structure',
  released: '2024-12-30',
  url: 'https://dashboard.udiseplus.gov.in/report2026/static/media/UDISE+2023_24_Booklet_existing.309eabf9e4889db93bcb.pdf',
}

const udise2022_23: Source = {
  publisher: 'Ministry of Education',
  release: 'UDISE+ 2022-23 booklet, existing structure',
  released: '2024-12-30',
  url: 'https://dashboard.udiseplus.gov.in/report2026/static/media/UDISE+2022_23_Booklet_existing.d209e7c7516d77939da9.pdf',
}

// Released 3 Nov 2022: PIB release 1873307; the PDF is dated the same day.
const udise2021_22: Source = {
  publisher: 'Ministry of Education',
  release: 'UDISE+ 2021-22 booklet',
  released: '2022-11-03',
  url: 'https://dashboard.udiseplus.gov.in/report2026/static/media/UDISE+2021_22_Booklet.f55c1a60ed700e6c7892.pdf',
}

const udise2020_21: Source = {
  publisher: 'Ministry of Education',
  release: 'UDISE+ 2020-21 report',
  released: '2022',
  url: 'https://dashboard.udiseplus.gov.in/report2026/static/media/UDISE+2020_21_Booklet.2cfe0df9249cc690d12d.pdf',
}

const udise2019_20: Source = {
  publisher: 'Ministry of Education',
  release: 'UDISE+ 2019-20 report',
  released: '2021',
  url: 'https://dashboard.udiseplus.gov.in/report2026/static/media/UDISE+2019_20_Booklet.2fea294ea7332fcb5f0c.pdf',
}

const udise2018_19: Source = {
  publisher: 'Ministry of Education',
  release: 'UDISE+ 2018-19 report',
  released: 'not stated',
  url: 'https://dashboard.udiseplus.gov.in/report2026/static/media/UDISE+2018_19_Booklet.61e6bf9d5e445574ee1d.docx',
}

// The report PDF is linked from https://aishe.gov.in/ (README).
const aishe2023_24: Source = {
  publisher: 'Ministry of Education',
  release: 'All India Survey on Higher Education, Final Report 2023-24',
  released: '2026-07-08',
  url: 'https://cdnbbsr.s3waas.gov.in/s392049debbe566ca5782a3045cf300a3c/uploads/2026/07/202607131602421770.pdf',
}

// The ministry gives "File uploaded Jun 2025" and no day.
const aisheTimeSeries: Source = {
  publisher: 'Ministry of Education',
  release: 'AISHE time series for GER, based on 2011 population projection',
  released: '2025-06',
  url: 'https://cdnbbsr.s3waas.gov.in/s392049debbe566ca5782a3045cf300a3c/uploads/2025/06/202506041164303308.pdf',
}

const plfsAnnual2025: Source = {
  publisher: 'NSO, MoSPI',
  release: 'PLFS Annual Report 2025, Appendix A, Table (7) (revised file, 29 May 2026)',
  released: '2026-03-27',
  url: 'https://www.mospi.gov.in/uploads/publications_reports/publications_reports1780040415321_0624fb13-fb47-40bc-b470-7c7e9635c3ef_PLFS_2025_F_REV_29052026.pdf',
}

// Released 30 Apr 2013: PIB release 95372, "Census 2011: Abstract- Primary Data Released".
const census2011Pca: Source = {
  publisher: 'ORGI, Census of India',
  release: 'Census 2011 Primary Census Abstract, India and states',
  released: '2013-04-30',
  url: 'https://censusindia.gov.in/nada/index.php/catalog/6191/download/9268/DDW_PCA0000_2011_Indiastatedist.xlsx',
}

// NSS round 80. The PDF is dated 26 Aug 2025, the day of PIB release 2160863.
const cmse2025: Source = {
  publisher: 'NSO, MoSPI',
  release: 'NSS Report No. 595, CMS: Education 2025 (NSS round 80, April to June 2025)',
  released: '2025-08-26',
  url: 'https://www.mospi.gov.in/uploads/publications_reports/publications_reports1757588642898_9ba30fe0-3677-478c-8d53-9a0d2ba107f0_CMS_E_2025L.pdf',
}

// The API gives no release date. Its values match the report (README).
const cmse2025Api: Source = {
  publisher: 'NSO, MoSPI',
  release: 'eSankhyiki API, NSS round 80, CMS: Education 2025 (survey code 2)',
  released: 'not stated',
  url: 'https://api.mospi.gov.in/api/nss-80/getIndicatorList?survey_code=2',
}

// NSS round 79, July 2022 to June 2023. The PDF is dated 9 Oct 2024.
const cams2022_23: Source = {
  publisher: 'NSO, MoSPI',
  release: 'NSS Report No. 590, CAMS 2022-23 (NSS round 79)',
  released: '2024-10-09',
  url: 'https://www.mospi.gov.in/sites/default/files/publication_reports/CAMS%20Report_October_N.pdf',
}

const cams2022_23Api: Source = {
  publisher: 'NSO, MoSPI',
  release: 'eSankhyiki API, NSS round 79, CAMS 2022-23 (survey code 1), indicator 3',
  released: 'not stated',
  url: 'https://api.mospi.gov.in/api/nss-79/getNss79Records?indicator_code=3&survey_code=1&Format=JSON',
}

const TREND = 'education/education-school-trend-india.csv'
const DROPOUT = 'education/education-dropout-by-state.csv'
const GER_SCHOOL = 'education/education-ger-school-by-state.csv'
const PTR = 'education/education-ptr-by-state.csv'
const FACILITIES = 'education/education-school-facilities-by-state.csv'
const GER_HE_STATE = 'education/education-higher-ed-ger-by-state.csv'
const GER_HE_INDIA = 'education/education-higher-ed-ger-india.csv'
const GPI_HE = 'education/education-higher-ed-gpi.csv'
const LITERACY = 'education/education-literacy-by-state.csv'
const SPEND = 'education/education-spending-per-student.csv'
const SCHOOL_TYPE = 'education/education-school-type-by-state.csv'
const COACHING = 'education/education-private-coaching.csv'
const MYS = 'education/education-mean-years-schooling-by-state.csv'

/** NSS rows for everyone: both sexes, rural and urban together. */
const ALL_PERSONS = { sex: 'person', sector: 'rural+urban' } as const

const NSS_STATE_KNOW =
  'MoSPI warns against drawing conclusions about individual states or UTs from this national survey (Report 595, section 1.7). Chandigarh had no rural sample.'

const SCHOOL_BREAKS = 'Do not compare figures across the changes in reporting in 2018–19 and 2022–23.'

const spendSeries = (key: string, label: string, color: Series['color'], schoolType: string): Series => ({
  key,
  label,
  color,
  file: SPEND,
  where: { geography: 'india', school_type: schoolType, ...ALL_PERSONS },
})

const SCHOOL_TREND_SOURCES = [
  udise2025_26, udise2024_25, udise2023_24, udise2022_23, udise2021_22, udise2020_21, udise2019_20, udise2018_19,
  {
    publisher: 'Ministry of Education and NIEPA',
    release: 'UDISE 2017-18 Flash Statistics, provisional, archived copy',
    released: '2020',
    url: 'https://web.archive.org/web/20210410164422id_/http://udise.in/Downloads/Publications/Documents/Flash_Statistics_on_School_Education-2017-18_Provisional.pdf',
  },
  {
    publisher: 'Ministry of Education and NIEPA',
    release: 'UDISE 2016-17 Flash Statistics, archived copy',
    released: '2018',
    url: 'https://web.archive.org/web/20201228051951id_/http://udise.in/Downloads/Publications/Documents/Flash_Statistics_on_School_Education-2016-17.pdf',
  },
  {
    publisher: 'Ministry of Education and NIEPA',
    release: 'UDISE 2015-16 Flash Statistics, archived copy',
    released: '2016',
    url: 'https://web.archive.org/web/20201222145336id_/http://udise.in/Downloads/Publications/Documents/U-DISE-SchoolEducationInIndia-2015-16.pdf',
  },
  {
    publisher: 'Ministry of Education and NIEPA',
    release: 'UDISE 2014-15 Flash Statistics, archived copy',
    released: '2015',
    url: 'https://web.archive.org/web/20220214122726id_/http://www.dise.in/Downloads/Publications/Documents/U-DISE-SchoolEducationInIndia-2014-15.pdf',
  },
  {
    publisher: 'Ministry of Education and NIEPA',
    release: 'UDISE 2013-14 Flash Statistics, archived copy',
    released: '2014-07',
    url: 'https://web.archive.org/web/20220119021654id_/http://udise.in/Downloads/Publications/Documents/U-DISE-SchoolEducationInIndia-2013-14.pdf',
  },
  {
    publisher: 'Ministry of Education and NIEPA',
    release: 'DISE 2012-13 Elementary Flash Statistics, archived copy',
    released: '2013',
    url: 'https://web.archive.org/web/20220121184043id_/http://udise.in/Downloads/Publications/Documents/Flash%20Statistics%202012-13.pdf',
  },
  {
    publisher: 'Ministry of Education and NIEPA',
    release: 'UDISE 2012-13 Secondary Flash Statistics, archived copy',
    released: '2013',
    url: 'https://web.archive.org/web/20220121184114id_/http://udise.in/Downloads/Publications/Documents/SEMIS-FLASH-Statistics-2012-13.pdf',
  },
] satisfies Source[]
const HISTORICAL_YEARS = ['2012-13', '2013-14', '2014-15', '2015-16', '2016-17', '2017-18']
const OLD_YEARS = ['2018-19', '2019-20', '2020-21', '2021-22']
const NEW_YEARS = ['2022-23', '2023-24', '2024-25', '2025-26']

const LEVELS = [
  ['primary', 'primary (1-5)', 'Primary, 1-5', 's1'],
  ['upper-primary', 'upper primary (6-8)', 'Upper primary, 6-8', 's2'],
  ['secondary', 'secondary (9-10)', 'Secondary, 9-10', 's3'],
  ['higher-secondary', 'higher secondary (11-12)', 'Higher secondary, 11-12', 's4'],
] as const

const INDICATORS = [
  ['enrol', 'enrolment'],
  ['ger', 'GER'],
  ['dropout', 'dropout rate'],
] as const

/** Keep each method in its own series. */
const trendSeries: Series[] = INDICATORS.flatMap(([ind, indicator]) =>
  LEVELS.flatMap(([lvl, level, label, color]) => {
    const periods = ind === 'dropout' && lvl === 'higher-secondary'
      ? [
          ['udise-early', ['2013-14']],
          ['udise-late', ['2015-16', '2016-17']],
        ] as const
      : [
          ['udise', HISTORICAL_YEARS],
          ['old', OLD_YEARS],
          ['new', NEW_YEARS],
        ] as const
    return periods.map(([method, years]) => ({
      key: `${ind}-${lvl}-${method}`,
      label,
      color,
      ...(ind === 'enrol' ? { format: { scale: 'crore', decimals: 2 } as const } : {}),
      file: TREND,
      where: { indicator, level, period: years },
    }))
  }),
)

const trendPanel = (ind: string) => trendSeries.filter((s) => s.key.startsWith(`${ind}-`)).map((s) => s.key)

const topic: Topic = {
  slug: 'education',
  name: 'Education',
  hindi: 'शिक्षा',
  question: 'How does access to education vary across India?',
  standfirst:
    'India’s reported dropout rate in classes 9 and 10 fell each year from 16.4% in 2022-23 to 9.5% in 2025-26.',
  figures: [
    { chart: 'school-enrolment-trend', series: 'dropout-secondary-new', x: '2022-23', label: 'Dropout rate, classes 9–10', period: '2022–23', format: { unit: '%', decimals: 1 } },
    { chart: 'school-enrolment-trend', series: 'dropout-secondary-new', x: '2025-26', label: 'Same classes', period: '2025–26', format: { unit: '%', decimals: 1 } },
    { chart: 'school-enrolment-trend', series: 'enrol-total-new', label: 'Students, pre-primary to class 12', period: '2025–26' },
  ],
  nextRelease: 'not announced',
  parts: [
    {
      title: 'How have dropout rates and enrolment changed?',
      lede: 'From 2024–25 to 2025–26, enrolment fell from {{104381347 crore 2}} to {{101915874 crore 2}} in classes 1 to 5 but rose from {{37165436 crore 2}} to {{38290413 crore 2}} in classes 9 and 10.',
      blocks: [
        {
          chart: {
            kind: 'line',
            slug: 'school-enrolment-trend',
            title: 'School enrolment and dropout in India, 2012-13 to 2025-26',
            subtitle: SCHOOL_BREAKS,
            punches: { office: 'MoE', unit: 'crore · %', period: '2025-26' },
            status: ['Method break'],
            note: 'The gross enrolment ratio counts pupils of any age per 100 children of the official age for that level. No dropout rate could be verified for 2017–18. Schools began reporting online in 2018–19. In 2022–23 they switched to individual pupil records and the ministry revised population projections.',
            tableCopy: { unit: 'students · %' },
            sources: SCHOOL_TREND_SOURCES,
            series: [
              ...trendSeries,
              // Read for the total enrolment figure; not drawn.
              {
                key: 'enrol-total-new',
                label: 'All levels, pre-primary to 12',
                color: 'ink',
                hidden: true,
                format: { scale: 'crore', decimals: 2 },
                file: TREND,
                where: { indicator: 'enrolment', level: 'total (pre-primary to higher secondary)', period: NEW_YEARS },
              },
            ],
            panels: [
              { label: 'Dropout rate, %', series: trendPanel('dropout'), own: true },
              { label: 'Enrolment', series: trendPanel('enrol'), own: true },
              { label: 'Gross enrolment ratio', series: trendPanel('ger') },
            ],
            breaks: [{ x: '2018-19', label: '2018–19' }, { x: '2022-23', label: '2022–23' }],
            know: [
              'UDISE+ is a yearly Ministry of Education count of every school. Schools enter their own data. The 2025-26 reference date was 31 March 2026.',
              'Values for 2012-13 to 2017-18 come from archived copies of the UDISE Flash Statistics.',
              'UDISE+ replaced UDISE in 2018-19. Schools began to upload their returns to a system with built-in validation checks.',
              'From 2022-23, UDISE+ collects data for each student and uses revised population projections. The Ministry advises against comparing ratios across this break.',
              'The gross enrolment ratio (GER) divides enrolment at a level, of any age, by the population of official age. It can exceed 100.',
              'The 2016-17 report estimates enrolment for classes 11 and 12 in Andhra Pradesh and Karnataka.',
              'The last verified UDISE dropout cohort began in 2016-17.',
              'Classes 11 and 12 have dropout figures for some UDISE years. UDISE+ publishes dropout rates for classes 1 to 10.',
              'The NEP 2020 structure groups classes differently and gives different ratios.',
            ],
            processing: [
              'Read the UDISE national totals and keep the published digits. Assign each UDISE dropout rate to the year the cohort started.',
              'Read the India totals in Tables 3.1, 5.1 and 5.13 for 2018-19 to 2020-21. Use Table 1 in each booklet from 2021-22.',
              'Check the 2020-21 values against Table 1 of the 2021-22 booklet. All 13 values agree.',
              'Display enrolment in crore.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'Where are secondary school dropout rates highest?',
      lede: 'Karnataka reported the highest dropout rate in classes 9 and 10 in 2025–26: 18.1%, against 9.5% nationally. India’s rate for classes 6–8 was 3.6%.',
      blocks: [
        {
          chart: {
            kind: 'states',
            slug: 'dropout-rate-by-state',
            title: 'Dropout rate in classes 9 and 10 by state, 2025-26',
            subtitle: 'The 2025–26 report counts pupils in classes 9 and 10 who were not enrolled in any grade the following school year.',
            punches: { office: 'MoE', unit: '%', period: '2025-26' },
            sources: [udise2025_26],
            format: { unit: '%', decimals: 1 },
            data: { file: DROPOUT, where: { level: 'secondary (9-10)', sex: 'total' }, x: 'geography' },
            open: 'map',
            scale: 'seq',
            better: 'low',
            short: 'Dropout, classes 9-10',
            know: [
              'The dropout rate is the share of pupils in a given grade who were not enrolled in any grade the following school year (UDISE+ 2025-26, page 188). The year shown is the report year.',
              'The India rate fell from 11.5% in 2024-25 to 9.5% in 2025-26.',
              'Dropout rates from 2022-23 use student-level data and are not comparable with rates up to 2021-22.',
              'UDISE+ is an administrative count. Schools enter their own data.',
            ],
            processing: [
              'Read Table 6.13 of the UDISE+ 2025-26 booklet (existing structure), all students.',
              'Check that the table parses to 37 rows: 36 states and UTs and India.',
              'Match state names to the site geography table.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'Bihar’s dropout rate was close to India’s. Yet in classes 11 and 12, its enrolment ratio was 42.1 against 61.7 nationally. The two measures do not follow the same pupils.',
        },
        {
          chart: {
            kind: 'states',
            slug: 'ger-higher-secondary-by-state',
            title: 'Enrolment ratio in classes 11 and 12 by state, 2025-26',
            subtitle: 'Students of any age in classes 11 and 12 per 100 residents of the official age for those classes, by state and UT, 2025–26.',
            punches: { office: 'MoE', unit: 'GER', period: '2025-26' },
            note: 'Students from outside the territory count towards enrolment but not the projected resident population.',
            sources: [udise2025_26],
            format: { decimals: 1 },
            data: { file: GER_SCHOOL, where: { level: 'higher secondary (11-12)', sex: 'total' }, x: 'geography' },
            open: 'chart',
            scale: 'seq',
            better: 'high',
            short: 'GER, classes 11-12',
            know: [
              'The GER divides enrolment in classes 11 and 12, of any age, by the population of official age. Chandigarh has 108.2.',
              'A ratio above 100 can mean over-age or under-age students, students from other states, or a low population projection.',
              'The booklet warns that ratios for UTs and some small states changed with the new population projections from 2022-23.',
              'The ratio covers all social groups.',
            ],
            processing: [
              'Read Table 6.1 of the UDISE+ 2025-26 booklet (existing structure), all social groups.',
              'Keep each value as published. Cap nothing.',
              'Match state names to the site geography table.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'What staff and facilities do schools have?',
      lede: 'India had 15 pupils per secondary teacher in 2025-26. This ratio measures staffing, not class size.',
      blocks: [
        {
          chart: {
            kind: 'states',
            slug: 'pupils-per-teacher-by-state',
            title: 'Pupils per secondary teacher by state, 2025-26',
            subtitle: 'Average for classes 9 and 10 combined.',
            punches: { office: 'MoE', unit: 'pupils', period: '2025-26' },
            sources: [udise2025_26],
            format: { decimals: 0 },
            data: { file: PTR, where: { level: 'secondary (9-10)' }, x: 'geography' },
            open: 'chart',
            scale: 'seq',
            better: 'low',
            short: 'Pupils per teacher',
            know: [
              'The pupil-teacher ratio divides students in classes 9 and 10 by the teachers who teach them.',
              'In 2025-26 India had 15 pupils for each teacher at this level. Jharkhand had 31. Ladakh and Sikkim had 5.',
              'The booklet publishes whole numbers.',
              'UDISE+ is an administrative count. Schools enter their own data.',
            ],
            processing: [
              'Read Table 4.12 of the UDISE+ 2025-26 booklet (existing structure).',
              'Keep each value as published, in whole pupils.',
              'Match state names to the site geography table.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'Across all levels, 93.5% of schools reported working electricity and 67.4% reported internet access.',
        },
        {
          // Rows keep the CSV order, which is sorted by internet share.
          chart: {
            kind: 'table',
            slug: 'school-facilities-by-state',
            title: 'School facilities by state and UT, 2025-26',
            subtitle: "Schools with internet, working electricity and a girls' toilet that works, by state.",
            punches: { office: 'MoE', unit: '% schools', period: '2025-26' },
            note: 'Rows are sorted by internet. Electricity and toilets count only facilities that work.',
            sources: [udise2025_26],
            format: { unit: '%', decimals: 1 },
            data: { file: FACILITIES },
            by: 'geography',
            bins: [40, 60, 80, 90, 97],
            columns: [
              { key: 'internet', label: 'Internet', where: { facility: 'internet facility' }, y: 'value' },
              { key: 'electricity', label: 'Working electricity', where: { facility: 'functional electricity' }, y: 'value' },
              { key: 'toilet', label: "Girls' toilet that works", where: { facility: "functional girls' toilet" }, y: 'value' },
            ],
            know: [
              'Internet shares are derived: schools with internet divided by all schools (Table 2.5). The India share, 67.4%, matches Table 1.',
              "Electricity and girls' toilets count only working facilities (Tables 8.6 and 8.8).",
              "Table 1 counts any electricity connection or girls' toilet, working or not, so its shares are higher: 95.0% and 98.5%. Do not mix them with these shares.",
              'In 2025-26 West Bengal had the lowest internet share, 19.7%, and Meghalaya the lowest share for working electricity, 28.7%.',
              'UDISE+ is an administrative count. Schools enter their own data.',
            ],
            processing: [
              'Read the number of schools with internet and all schools from Table 2.5 (continued) of the UDISE+ 2025-26 booklet, and divide.',
              "Read working electricity from Table 8.6 and girls' toilets that work from Table 8.8, all managements.",
              'Check the India internet share against Table 1, and the low values for Meghalaya and West Bengal against the counts in Table 2.5.',
              'Mark the internet column as derived.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'What do families spend on school?',
      lede: 'In 2025, families paid or owed an estimated ₹12,616 per pupil. This includes fees, transport, books and uniforms but excludes private coaching. Small samples limit some state estimates.',
      blocks: [
        {
          chart: {
            kind: 'bars',
            slug: 'school-spending-by-level-and-type',
            checked: '2026-11-25',
            title: 'Spending per pupil by school type and level, 2025',
            subtitle: 'Average amount households in India paid or owed per pupil for the academic year, April–June 2025 survey.',
            punches: { office: 'MoSPI', unit: '₹ a year', period: '2025' },
            status: ['Survey estimate'],
            note: 'The survey covered 57,742 pupils across all levels and school types. Costs exclude private coaching.',
            sources: [cmse2025, cmse2025Api],
            format: { unit: '₹', decimals: 0 },
            by: 'level',
            rowHead: 'Level',
            order: ['all levels', 'pre-primary', 'primary', 'middle', 'secondary', 'higher secondary'],
            labels: {
              'pre-primary': 'Pre-primary',
              primary: 'Primary, 1-5',
              middle: 'Middle, 6-8',
              secondary: 'Secondary, 9-10',
              'higher secondary': 'Higher secondary, 11-12',
              'all levels': 'All levels',
            },
            series: [
              spendSeries('government', 'Government', 's2', 'government'),
              spendSeries('private-aided', 'Private aided', 's5', 'private aided'),
              spendSeries('private-unaided', 'Private unaided, recognised', 's3', 'private unaided (recognised)'),
              spendSeries('all', 'All schools', 'ink', 'all'),
            ],
            know: [
              'Spending covers course fees, transport, uniforms, textbooks and stationery, and other items, paid or due in the current academic year. It leaves out private coaching.',
              'Values are rupees at the prices of April to June 2025, as the survey recorded them.',
              'Private aided schools are privately run with government aid. The report also gives "Others", which includes unrecognised private schools. These schools taught 0.8% of students.',
              'Pre-primary includes anganwadis. Primary is classes 1 to 5, middle 6 to 8, secondary 9 and 10, and higher secondary 11 and 12.',
              'The survey is not comparable with NSS round 75 (2017-18), which counted coaching as school spending and left anganwadis out of pre-primary.',
              'The survey asked 52,085 households about 57,742 students, from April to June 2025.',
            ],
            processing: [
              'Read indicators 30, 31 and 32 of NSS round 80, survey code 2, from the eSankhyiki API.',
              'Check them against NSS Report No. 595: Statement 2.5 (all 60 values) and every page of Tables 5.1 and 5.2, whose all-India rows are Statements 2.3 and 2.4. All agree.',
              'Show all students, rural and urban together.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'Estimated spending per pupil was ₹5,656 in Bihar and ₹5,844 in Chhattisgarh. The ₹188 difference was smaller than either estimate’s standard error.',
        },
        {
          chart: {
            kind: 'states',
            slug: 'school-spending-by-state',
            editorial: { form: 'reference', reason: 'Keep the map and uncertainty flags. Chandigarh has no rural sample.' },
            checked: '2026-11-25',
            title: 'Spending per school student by state, 2025',
            subtitle: 'Average amount families paid or owed per pupil for the academic year, excluding private coaching.',
            punches: { office: 'MoSPI', unit: '₹ a year', period: '2025' },
            status: ['Survey estimate'],
            sources: [cmse2025, cmse2025Api],
            format: { unit: '₹', decimals: 0 },
            data: { file: SPEND, where: { level: 'all levels', school_type: 'all', ...ALL_PERSONS }, x: 'geography' },
            open: 'map',
            scale: 'seq',
            short: 'Spending per school student',
            know: [
              'The average covers all students from pre-primary to class 12, in government and private schools. It leaves out private coaching.',
              "Private schools cost more, so a state's average depends on how many of its students attend them.",
              NSS_STATE_KNOW,
              'For this measure the relative standard error passes 25% in Arunachal Pradesh, Chandigarh, Dadra and Nagar Haveli and Daman and Diu, Ladakh, Lakshadweep and Puducherry (RSE Table 1).',
              'Values are rupees at the prices of April to June 2025.',
            ],
            processing: [
              'Read indicator 30 of NSS round 80, survey code 2, from the eSankhyiki API: all levels, all students, rural and urban.',
              'Check every value on the six pages of Table 5.1 in NSS Report No. 595. All 1,998 agree.',
              'Match state names to the site geography table.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'In both Bihar and Chhattisgarh, the survey put the share of pupils attending government schools at just over four in five.',
        },
        {
          chart: {
            kind: 'states',
            slug: 'government-school-share-by-state',
            checked: '2026-11-25',
            title: 'Students in government schools by state, 2025',
            subtitle: 'Share of students from pre-primary to class 12 who attend a government school, by state.',
            note: 'Government schools exclude privately run schools that receive government aid.',
            punches: { office: 'MoSPI', unit: '% students', period: '2025' },
            status: ['Survey estimate'],
            sources: [cmse2025, cmse2025Api],
            format: { unit: '%', decimals: 1 },
            data: { file: SCHOOL_TYPE, where: { school_type: 'government', ...ALL_PERSONS }, x: 'geography' },
            open: 'map',
            scale: 'seq',
            short: 'In government schools',
            know: [
              'The survey asks households which school each student attends. UDISE+ counts enrolment from school returns, so the two shares can differ.',
              'Private aided schools taught 11.3% of students and private unaided recognised schools 31.9%. Neither counts as government here.',
              'Government schools taught 66.0% of rural students and 30.1% of urban students.',
              NSS_STATE_KNOW,
            ],
            processing: [
              'Read indicator 24 of NSS round 80, survey code 2, from the eSankhyiki API.',
              'Check every value on the four pages of Table 2 in NSS Report No. 595, and the all-India rows against Statement 1.2. All 1,332 agree.',
              'Match state names to the site geography table.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'The survey estimated that 52.5% of pupils in Bihar took private coaching, compared with 4.5% in Chhattisgarh.',
        },
        {
          chart: {
            kind: 'states',
            slug: 'private-coaching-by-state',
            editorial: { form: 'coaching', reason: 'Show which survey estimates exceed half, with the map available for lookup.' },
            checked: '2026-11-25',
            title: 'Students who take private coaching by state, 2025',
            subtitle: 'Share of school students who took private coaching or tuition in the current academic year.',
            note: 'The school spending estimates exclude private coaching. The survey gives no sampling errors for these shares.',
            punches: { office: 'MoSPI', unit: '% students', period: '2025' },
            status: ['Survey estimate'],
            sources: [cmse2025, cmse2025Api],
            format: { unit: '%', decimals: 1 },
            data: { file: COACHING, where: { level: 'all levels', ...ALL_PERSONS }, x: 'geography' },
            open: 'map',
            scale: 'seq',
            short: 'Private coaching',
            know: [
              'Coaching covers private coaching and tuition classes taken in the current academic year, for students from pre-primary to class 12.',
              'Across India the share was 11.6% in pre-primary and 37.8% in classes 9 and 10.',
              'Urban students took coaching more often than rural students: 30.7% against 25.5%.',
              NSS_STATE_KNOW,
            ],
            processing: [
              'Read indicator 38 of NSS round 80, survey code 2, from the eSankhyiki API.',
              'Check every value on the six pages of Table 11 in NSS Report No. 595, whose all-India rows are Statement 3.1. All 1,998 agree.',
              'Match state names to the site geography table.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How has higher education enrolment changed for women and men?',
      lede: 'From 2011-12 to 2023-24, the gross enrolment ratio in higher education rose from 19.7 to 31.2 for women and from 22.5 to 28.9 for men.',
      blocks: [
        {
          chart: {
            kind: 'line',
            slug: 'college-enrolment-ratio',
            title: 'Higher education enrolment ratio in India by sex, 2011-12 to 2023-24',
            subtitle: 'Higher education students of any age per 100 people aged 18 to 23 of the same sex.',
            punches: { office: 'MoE', unit: 'GER 18-23', period: '2023-24' },
            sources: [aisheTimeSeries, aishe2023_24],
            format: { decimals: 1 },
            y: { min: 0 },
            markers: [{ x: '2017-18', label: '2017-18: women overtake men' }],
            related: ['college-gender-parity-index', 'college-gender-parity-index-by-state'],
            series: [
              {
                key: 'women',
                label: 'Women',
                color: 's3',
                file: GER_HE_INDIA,
                where: { geography: 'india', sex: 'female' },
              },
              { key: 'men', label: 'Men', color: 's2', file: GER_HE_INDIA, where: { geography: 'india', sex: 'male' } },
              { key: 'all', label: 'All', color: 'ink', file: GER_HE_INDIA, where: { geography: 'india', sex: 'total' } },
            ],
            know: [
              'The ratio divides enrolment in higher education, of any age, by the population aged 18 to 23.',
              'All years use population projections based on Census 2011, so the series is consistent from 2011-12.',
              'Women first led in this series in 2017-18, by 24.6 to 24.5. They still narrowly led in 2021-22, by 28.5 to 28.3. In 2023-24 the ratios were 31.2 for women and 28.9 for men.',
              'Universities and colleges submit data to AISHE voluntarily. The 2023-24 report came out on 8 July 2026.',
            ],
            processing: [
              'Read 2011-12 to 2021-22 from the AISHE time series for GER based on the 2011 population projection.',
              'Read 2022-23 and 2023-24 from Table 47 of the AISHE 2023-24 final report.',
              'Check that Table 47 matches the time series file for 2019-20 to 2021-22.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'A student from Bihar who enrols in Delhi adds to Delhi’s student count. The state ratios therefore cannot tell us what share of local school leavers go to college.',
        },
        {
          chart: {
            sortBy: 'total',
            kind: 'dots',
            slug: 'college-enrolment-ratio-by-state',
            title: 'College enrolment ratio by state, women and men, 2023-24',
            subtitle: 'Students of any age count where they study, per 100 residents aged 18 to 23 of the same sex, 2023–24.',
            punches: { office: 'MoE', unit: 'GER 18-23', period: '2023-24' },
            sources: [aishe2023_24],
            format: { decimals: 1 },
            by: 'geography',
            related: ['college-gender-parity-index-by-state', 'college-gender-parity-index'],
            series: [
              {
                key: 'women',
                label: 'Women',
                color: 's3',
                file: GER_HE_STATE,
                where: { sex: 'female', social_group: 'all categories' },
                x: 'geography',
              },
              {
                key: 'men',
                label: 'Men',
                color: 's2',
                file: GER_HE_STATE,
                where: { sex: 'male', social_group: 'all categories' },
                x: 'geography',
              },
              // The sort key and the prose values for Tamil Nadu and Bihar; not drawn.
              {
                key: 'total',
                label: 'Total',
                color: 'ink',
                hidden: true,
                file: GER_HE_STATE,
                where: { sex: 'total', social_group: 'all categories' },
                x: 'geography',
              },
            ],
            know: [
              'The ratio divides enrolment in higher education, of any age, by the population aged 18 to 23. It uses projections based on Census 2011.',
              'Students who study in another state count where they study, so small UTs with many colleges, such as Puducherry and Chandigarh, show high ratios.',
              'In 2023-24 the ratio was 30.0 for India. Among large states, Tamil Nadu was highest at 52.3 and Bihar lowest at 17.7.',
              'Universities and colleges submit data to AISHE voluntarily.',
            ],
            processing: [
              'Read Table 19 of the AISHE 2023-24 final report, all categories, based on the 2011 population.',
              'Keep the rows for all social groups only.',
              'Match state names to the site geography table.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'The gender parity index compares enrolment ratios, not student counts. At 1 the ratios match. Above 1, women’s ratio is higher.',
        },
        {
          chart: {
            kind: 'line',
            slug: 'college-gender-parity-index',
            checked: '2026-12-10',
            title: 'College gender parity index in India, 2019-20 to 2023-24',
            subtitle: 'India’s gender parity index divides women’s higher education enrolment ratio by men’s. Above 1, women’s ratio is higher.',
            punches: { office: 'MoE', unit: 'GPI 18-23', period: '2023-24' },
            note: 'The dotted line marks 1: the same enrolment ratio for women and men.',
            tableCopy: { note: 'An index of 1 means the same enrolment ratio for women and men.' },
            sources: [aishe2023_24],
            format: { decimals: 2 },
            y: { min: 0.9, max: 1.15 },
            refs: [{ y: 1, label: 'Parity' }],
            series: [
              { key: 'all', label: 'All students', color: 'ink', file: GPI_HE, where: { geography: 'india', social_group: 'all categories' } },
              { key: 'sc', label: 'Scheduled Castes', color: 's5', file: GPI_HE, where: { geography: 'india', social_group: 'scheduled castes' } },
              { key: 'st', label: 'Scheduled Tribes', color: 's8', file: GPI_HE, where: { geography: 'india', social_group: 'scheduled tribes' } },
            ],
            related: ['college-gender-parity-index-by-state', 'college-enrolment-ratio'],
            know: [
              "Each enrolment ratio counts students of one sex, of any age, and divides by that sex's population aged 18 to 23.",
              'This is not a head count of students. It compares enrolment rates, so it allows for there being fewer women than men aged 18 to 23. A head-count ratio would compare the numbers of women and men enrolled directly.',
              'An index of 1 means parity. Above 1, women are ahead. Below 1, men are ahead.',
              'In 2023-24 the index was 1.08 for all students, 1.11 for Scheduled Caste students and 1.08 for Scheduled Tribe students.',
              "AISHE also publishes a separate index series from 2011-12. Its values for 2013-14 to 2019-20 do not match AISHE's own enrolment ratios for women and men, so this chart starts in 2019-20. The college enrolment ratio chart has the longer history.",
              'Universities and colleges submit data to AISHE voluntarily. The 2023-24 report came out on 8 July 2026.',
            ],
            processing: [
              'Read Table 48 of the AISHE 2023-24 final report: the All India rows for all categories, Scheduled Castes and Scheduled Tribes.',
              'Check the 2023-24 values for all three groups against Table 20 of the same report.',
              "Check each year of the all-students line against the women's and men's enrolment ratios on the college enrolment ratio chart. They agree within rounding.",
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'A high index can go with low enrolment. In Lakshadweep, the ratio was 10.0 for women and 4.5 for men in 2023-24. Both were well below the national figures.',
        },
        {
          chart: {
            kind: 'states',
            slug: 'college-gender-parity-index-by-state',
            checked: '2026-12-10',
            title: 'College gender parity index by state, 2023-24',
            subtitle: 'Women’s higher education enrolment ratio divided by men’s in each state and UT. Above 1, women’s ratio is higher.',
            punches: { office: 'MoE', unit: 'GPI', period: '2023-24' },
            note: 'An index of 1 means equal enrolment ratios. A few students can shift the index in small UTs.',
            sources: [aishe2023_24],
            format: { decimals: 2 },
            data: { file: GPI_HE, where: { period: '2023-24', social_group: 'all categories' }, x: 'geography' },
            open: 'map',
            scale: 'seq',
            bins: [1, 1.05, 1.15, 1.3, 1.5],
            short: 'College gender parity index',
            timeline: { column: 'period', values: ['2019-20', '2020-21', '2021-22', '2022-23', '2023-24'] },
            related: ['college-gender-parity-index', 'college-enrolment-ratio-by-state'],
            know: [
              "The index divides the women's college enrolment ratio by the men's. Each ratio counts students of any age and divides by the population aged 18 to 23. An index of 1 means parity.",
              'This is not a head count of students. It compares enrolment rates, so it allows for there being fewer women than men aged 18 to 23.',
              'Arunachal Pradesh, Gujarat, Maharashtra and Odisha were below 1 in all five years. Andhra Pradesh and Madhya Pradesh reached 1.00 at the published precision in 2023-24.',
              'Students who study in another state count where they study. Small UTs have few people aged 18 to 23, so a small change in students moves their index a lot.',
              'Universities and colleges submit data to AISHE voluntarily.',
            ],
            processing: [
              'Read Table 48 of the AISHE 2023-24 final report, all categories, for every state and UT, 2019-20 to 2023-24.',
              'For each year, count how many of the 36 states and UTs had a published index below 1. Exclude India and ties at 1.00.',
              'Check the 2023-24 values against Table 20 of the same report. All 37 agree.',
              'Match state names to the site geography table.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'What share of people can read and write?',
      lede: 'A 2025 survey estimated that 81.1% of people aged 7 and over could read and write: 87.5% of men and 74.9% of women.',
      blocks: [
        {
          chart: {
            kind: 'dots',
            slug: 'literacy-by-state',
            title: 'Literacy by state and UT, 2025 survey and 2011 Census',
            subtitle: 'People aged 7 and over who can read and write, by state.',
            punches: { office: 'MoSPI', unit: '% 7+', period: '2025' },
            coverage: '2011 Census, 2025 survey',
            status: ['Survey estimate', 'Method break'],
            note: 'Filled dots: 2025 survey. Rings: 2011 Census. In 2011, Andhra Pradesh included Telangana and Jammu and Kashmir included Ladakh.',
            tableCopy: { note: 'The 2025 figures are survey estimates and the 2011 figures are Census counts. In 2011, Andhra Pradesh included Telangana and Jammu and Kashmir included Ladakh.' },
            sources: [plfsAnnual2025, census2011Pca],
            format: { unit: '%' },
            by: 'geography',
            hollow: ['census-2011'],
            series: [
              {
                key: 'plfs-2025',
                label: '2025, PLFS survey estimate',
                color: 'ink',
                file: LITERACY,
                where: { period: '2025', sex: 'person' },
                x: 'geography',
              },
              {
                key: 'census-2011',
                label: '2011, Census count',
                color: 'slate',
                file: LITERACY,
                where: { period: '2011', sex: 'person' },
                x: 'geography',
              },
              {
                key: 'plfs-2025-men',
                label: 'Men, 2025',
                color: 's2',
                hidden: true,
                file: LITERACY,
                where: { period: '2025', sex: 'male' },
                x: 'geography',
              },
              {
                key: 'plfs-2025-women',
                label: 'Women, 2025',
                color: 's3',
                hidden: true,
                file: LITERACY,
                where: { period: '2025', sex: 'female' },
                x: 'geography',
              },
            ],
            know: [
              'The 2025 values are PLFS survey estimates. The 2011 values are a full Census count. The gap mixes real change with a change of method.',
              'The 2011 Census counted 72.98% of people aged 7 and over as literate. The 2025 survey estimated 81.1%.',
              'In 2011 Andhra Pradesh included Telangana and Jammu and Kashmir included Ladakh. Those rows are not comparable with 2025.',
              'Dadra and Nagar Haveli and Daman and Diu were two UTs in 2011. Their counts are added.',
              'The 2011 rates are derived: literates divided by the population aged 7 and over.',
              'Census 2027 enumeration runs to early 2027 and will replace the 2011 counts.',
            ],
            processing: [
              'Read the 2025 rates from Table (7) of Appendix A of the PLFS Annual Report 2025 (rural plus urban, age 7 and over).',
              'Derive the 2011 rates from the Census 2011 Primary Census Abstract: literates divided by the population minus children aged 0 to 6.',
              'Check the derived 2011 rates against the published Census rates: 72.98% for India, 94.00% for Kerala and 61.80% for Bihar.',
              'Add the 2011 counts of Dadra and Nagar Haveli and of Daman and Diu into one row.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'Mizoram had higher estimated literacy than Telangana in 2025, but a lower college enrolment ratio in 2023-24. The two measures cover different populations.',
        },
        {
          chart: {
            kind: 'scatter',
            slug: 'literacy-and-college-enrolment-by-state',
            title: 'Literacy and college enrolment by state and UT, 2025 and 2023-24',
            subtitle: 'Estimated literacy at ages 7 and over in 2025 and higher education students of any age per 100 residents aged 18–23 in 2023–24.',
            punches: { office: 'MoSPI · MoE', unit: '% 7+ · GER 18-23', period: '2025 and 2023-24' },
            status: ['Survey estimate'],
            note: 'The lines mark India. The measures cover different years and populations and cannot establish cause.',
            tableCopy: {
              note: 'Students count where they study. The measures cover different years and populations and cannot establish cause.',
            },
            sources: [plfsAnnual2025, aishe2023_24],
            x: { key: 'literacy', label: 'Literacy, % aged 7+', color: 'slate', format: { unit: '%' }, file: LITERACY, where: { period: '2025', sex: 'person' } },
            y: { key: 'ger', label: 'College enrolment ratio, 18-23', color: 'slate', format: { decimals: 1 }, file: GER_HE_STATE, where: { period: '2023-24', sex: 'total', social_group: 'all categories' } },
            labels: ['mizoram', 'telangana', 'puducherry', 'chandigarh', 'bihar', 'lakshadweep'],
            know: [
              'This chart shows how the two measures sit together in each state. It does not show that one causes the other.',
              'This comparison uses January to December 2025 literacy estimates from PLFS and 2023-24 enrolment ratios from AISHE. PLFS also published state literacy estimates for 2023-24 in Appendix A, Table 7. Those estimates are not plotted here.',
              'Literacy counts everyone aged 7 and over. The enrolment ratio divides enrolment in higher education, of any age, by the population aged 18 to 23.',
              'Students who study in another state count where they study, so small UTs with many colleges, such as Puducherry and Chandigarh, show high ratios.',
              'Literacy in 2025 is a survey estimate. Universities and colleges submit data to AISHE voluntarily.',
            ],
            processing: [
              'Read literacy from Table (7) of Appendix A of the PLFS Annual Report 2025 (rural plus urban, age 7 and over), as for the literacy chart.',
              'Read the enrolment ratio from Table 19 of the AISHE 2023-24 final report, all categories, as in the college chart.',
              'Pair the two values by state. Do not draw a trend line.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'For adults aged 25 and over, a 2022–23 survey put average schooling at 6.3 years for women and 8.6 for men. Repeated years do not count.',
        },
        {
          chart: {
            kind: 'states',
            slug: 'mean-years-of-schooling-by-state',
            checked: '2026-11-25',
            title: 'Average years of schooling by state, 2022-23',
            subtitle: 'Adults aged 25 and over, including those who never attended school.',
            punches: { office: 'MoSPI', unit: 'years, 25+', period: '2022-23' },
            status: ['Survey estimate'],
            sources: [cams2022_23, cams2022_23Api],
            format: { decimals: 1, suffix: ' years' },
            data: { file: MYS, where: { age_group: '25+', ...ALL_PERSONS }, x: 'geography' },
            open: 'map',
            scale: 'seq',
            better: 'high',
            short: 'Years of schooling, 25+',
            know: [
              'The mean counts the years each person spent in formal education, pre-primary included, whether or not the course was completed. Repeated years do not count. People who never enrolled count as 0.',
              'Women aged 25 and over had 6.3 years on average and men 8.6 years. For everyone aged 15 and over the India value was 8.4 years.',
              'The survey, CAMS, ran from July 2022 to June 2023 as NSS round 79. It is a household survey, so each value is a survey estimate.',
            ],
            processing: [
              'Read indicator 3 of NSS round 79, survey code 1, from the eSankhyiki API.',
              'Check every value in Table 3 of NSS Report No. 590 (ages 15+ and 25+). All 666 agree.',
              'Match state names to the site geography table.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
  ],
  // LATER: the About band's side line ("How each education figure is made, where it breaks, and what is missing.") has no field.
  about: {
    intro:
      'Schools report enrolment each year. Colleges and universities answer a voluntary survey. Household surveys cover spending, years of schooling and literacy. The 2011 literacy figures come from the Census.',
    publisher: [
      ['Ministry of Education', 'Publishes school data (UDISE+) and college data (AISHE).'],
      ['NSO, MoSPI', 'Publishes the PLFS literacy estimate and the NSS surveys of school spending (CMS: Education 2025) and schooling (CAMS 2022-23).'],
      ['ORGI', 'The Registrar General of India. Runs the Census.'],
    ],
    frequency: [
      ['UDISE+', 'Yearly. Latest on 7 Jul 2026.'],
      ['AISHE', 'Yearly, about two years behind. Latest on 8 Jul 2026.'],
      ['PLFS', 'Yearly.'],
      ['NSS education surveys', 'One-off rounds. Latest on 26 Aug 2025.'],
      ['Census', 'Last full count in 2011.'],
    ],
    revisions: [
      ['AISHE and Census', 'Final as published.'],
      ['PLFS', 'MoSPI revised the 2025 report on 29 May 2026.'],
    ],
    breaks: [
      'UDISE+ replaced UDISE in 2018-19.',
      'From 2022-23 UDISE+ counts each student and uses new population projections. Do not compare ratios across this break.',
      'Literacy: 2011 is a full count, 2025 a survey.',
      'School spending in 2025 is not comparable with NSS round 75 (2017-18).',
    ],
    coverage: [
      ['Area', 'India and all 36 states and UTs.'],
      ['School levels', 'The existing structure, not NEP 2020.'],
      ['College ratios', 'Ages 18 to 23.'],
      ['Literacy', 'Ages 7 and over.'],
      ['School spending', 'Students from pre-primary to class 12.'],
    ],
    missing: [
      'UDISE dropout rates for 2017-18 could not be checked by cohort year.',
      'AISHE gives no SC or ST ratio for several UTs.',
      'NSS state values for small states and UTs have wide errors.',
      'No publisher states a reuse licence.',
    ],
  },
  sources: [
    ...SCHOOL_TREND_SOURCES,
    aishe2023_24,
    aisheTimeSeries,
    plfsAnnual2025,
    census2011Pca,
    cmse2025,
    cmse2025Api,
    cams2022_23,
    cams2022_23Api,
  ],
  related: [
    { label: 'Jobs: Unemployment among people aged 15 to 29', href: '/charts/youth-unemployment/' },
    { label: 'Jobs: Women in the labour force by state', href: '/charts/women-labour-force-by-state/' },
    // The Population chart slug belongs to another module; this points at the topic page.
    { label: 'Population: People by state', href: '/population/' },
    { label: 'States: Tamil Nadu profile', href: '/states/tamil-nadu/' },
    { label: 'How we check: method breaks', href: '/how-we-check/#part-3' },
  ],
}

export default topic
