import type { Color, Series, Source, Topic } from '../types'
import { WDI, WDI_ABOUT } from '../international'
import { annualComparison } from '~/lib/charts/chronology'

// Data: research/data/science-technology (README: "Proposed charts", "Gaps and cautions") and
// research/data/international (the WDI comparisons). tests/unit/prose.test.ts checks every number
// in the prose.
//
// Licence: IP India allows reuse without asking, with the credit "Office of the Controller General
// of Patents, Designs and Trade Marks, Government of India (ipindia.gov.in)". DST's R&D Statistics
// (NSTMIS) and TRAI's telecom indicators ask for permission by mail first, and the owner has not
// asked yet: no figure from them goes on this page until the reply is kept.

// ---------------------------------------------------------------- Sources

const IP_INDIA = 'Office of the Controller General of Patents, Designs and Trade Marks, Government of India (ipindia.gov.in)'

// The annual report page gives "Published on 02-05-2026" for almost every report, which looks like
// a re-upload date. The 2024-25 PDF was created on 24 Nov 2025.
const ar2425: Source = {
  publisher: IP_INDIA,
  release: 'Annual Report 2024-25, Office of the Controller General of Patents, Designs, Trade Marks and Geographical Indications',
  released: 'not stated',
  url: 'https://ipindia.gov.in/storage/uploads/docs-operator/7a8f0ca4-5a8e-416e-b8d4-5647ec352bb9.pdf',
}

// A scanned report. The PDF was created on 9 Jun 2016.
const ar1415: Source = {
  publisher: IP_INDIA,
  release: 'Annual Report 2014-15, Office of the Controller General of Patents, Designs, Trade Marks and Geographical Indications',
  released: 'not stated',
  url: 'https://ipindia.gov.in/storage/uploads/docs-operator/d6c55361-1cf1-46a7-b98f-01cbd944b657.pdf',
}

// The income and population sources of the per-person chart, as the Economy and Population pages cite them.
const STATE_API: Source = {
  publisher: 'MoSPI (NSO)',
  release: 'eSankhyiki API, state accounts: per capita NSDP (indicator 25) and GSDP growth (indicator 26), base 2011-12',
  released: '2026-04-15',
  url: 'https://api.mospi.gov.in/api/nas/getNASData?base_year=2011-12&series=Current&frequency_code=Annually&indicator_code=25',
}

const RBI_TABLE_9: Source = {
  publisher: 'RBI',
  release: 'Handbook of Statistics on Indian Economy 2025-26, Tables 9 and 10: Per Capita Net State Domestic Product, state-wise',
  released: '2026-07-31',
  url: 'https://rbidocs.rbi.org.in/rdocs/Publications/DOCs/9T_HBIE31072026A3F18AB442CE4A23BEC929D29B406162.XLSX',
}

const PROJECTIONS: Source = {
  publisher: 'MoHFW, National Commission on Population',
  release: 'Population Projections for India and States 2011-2036, Report of the Technical Group, Table 8',
  released: '2020-07',
  url: 'https://www.mohfw-dohfw.gov.in/static/uploads/2025/10/1c3c2048814bd3747f44e661f8547055.pdf',
}

// ---------------------------------------------------------------- Data

const DIR = 'science-technology'
const APPS = `${DIR}/patent-applications.csv`
const GRANTS = `${DIR}/patents-granted-and-in-force.csv`
const BY_STATE = `${DIR}/patent-applications-by-state.csv`
const PER_MILLION = `${DIR}/patent-applications-per-million-by-state.csv`
const NSDP = 'economy/per-capita-nsdp-by-state.csv'
const BY_TYPE = `${DIR}/patent-applications-by-applicant-type.csv`
const BY_FIELD = `${DIR}/patents-by-field.csv`

const CHECKED = '2026-11-26'
const COUNT = { scale: 'none', decimals: 0 } as const

/** Who filed, in the order of Appendix C: residents first, then the three routes of non-residents. */
const APPLICANTS = [
  ['residents', 'Indian residents', 's4'],
  ['non-residents, ordinary', 'Non-residents, ordinary', 's2'],
  ['non-residents, convention', 'Non-residents, convention', 's6'],
  ['non-residents, PCT national phase', 'Non-residents, PCT national phase', 's5'],
] as const satisfies readonly (readonly [string, string, Color])[]

/** Categories of Indian applicants, in the order of the category table. */
const APPLICANT_TYPES = [
  ['educational institution', 'Educational institutions', 'year3'],
  ['natural person', 'Individuals', 'ink'],
  ['other than natural person', 'Companies and other bodies', 'ink'],
  ['startup', 'Startups', 'ink'],
  ['small entity', 'Small entities', 'ink'],
] as const satisfies readonly (readonly [string, string, Color])[]

/** Major fields of invention in Appendix E and F. Pharmaceuticals are left out: from 2022-23 they are counted in Chemical. */
const FIELDS: Readonly<Record<string, string>> = {
  'computer science and electronics': 'Computer science and electronics',
  'mechanical engineering': 'Mechanical engineering',
  chemical: 'Chemical, with pharmaceuticals',
  'bio-medical': 'Biomedicine',
  communication: 'Communication',
  electrical: 'Electrical',
  physics: 'Physics',
  'polymer science and technology': 'Polymer science and technology',
  'other fields': 'Other fields',
}

/** The fields of Appendix E1, which add up to the major field "other fields". */
const OTHER_FIELDS: Readonly<Record<string, string>> = {
  biotechnology: 'Biotechnology',
  'bio-chemistry': 'Bio-chemistry',
  'metallurgy and material science': 'Metallurgy and materials',
  'civil engineering': 'Civil engineering',
  food: 'Food',
  textile: 'Textile',
  miscellaneous: 'Miscellaneous',
  'micro-biology': 'Micro-biology',
  'general engineering': 'General engineering',
  'agro-chemicals': 'Agro-chemicals',
  'agriculture engineering': 'Agriculture engineering',
  'traditional knowledge': 'Traditional knowledge',
}

const applicantSeries = (): Series[] =>
  APPLICANTS.map(([applicant, label, color]) => ({ key: applicant, label, color, file: APPS, where: { geography: 'india', applicant } }))

// Know lines that several charts share.
const RESIDENT_KNOW =
  'A resident is an applicant whose address is in India. The office counts an application by its first applicant, so an application by an Indian and a foreign applicant together counts once.'

const ROUTES_KNOW =
  'Non-residents file in three ways: an ordinary application filed first in India, a convention application (claiming the date of an earlier filing in another country), or a national phase application under the Patent Cooperation Treaty (PCT), which enters India after an international application.'

const YEAR_KNOW = 'Each year is a financial year, April to March.'

const GRANT_KNOW =
  'A patent is granted after the office examines an application. Examination starts only when the applicant asks for it, so a grant usually comes some years after the filing.'

const topic: Topic = {
  slug: 'science-and-technology',
  name: 'Science and technology',
  hindi: 'विज्ञान और प्रौद्योगिकी',
  question: 'How many patent applications does India receive, and how much does it spend on research?',
  standfirst:
    'The Indian Patent Office received {{110375 plain 0}} applications in FY 2024-25, up from 92,168 a year earlier. Indian residents accounted for most of the increase.',
  figures: [
    { chart: 'patent-applications', series: 'all applicants', label: 'Patent applications filed' },
    { chart: 'patent-applications', series: 'residents', label: 'Patent applications by Indian residents' },
    { chart: 'patents-granted', series: 'all', label: 'Patents granted' },
  ],
  nextRelease: 'Annual report for 2025-26: not announced',
  parts: [
    {
      title: 'Who files patent applications in India?',
      lede: 'Residence depends on the first applicant’s address, not citizenship. A joint application counts once, even when the applicants live in different countries.',
      blocks: [
        {
          chart: {
            kind: 'columns',
            slug: 'patent-applications',
            checked: CHECKED,
            title: 'Patent applications filed in India by residents and non-residents, 2005-06 to 2024-25',
            subtitle: 'Patent applications filed at the Indian Patent Office each financial year, by Indian residents and by non-residents through each route.',
            punches: { office: 'IP India', unit: 'applications', period: '2024-25' },
            note: 'Non-residents are split by route. In 2006-07 the parts do not add up to the published total of 28,940.',
            sources: [ar2425, ar1415],
            format: COUNT,
            stacked: true,
            series: [
              ...applicantSeries(),
              // The figures, the table and the prose; not drawn.
              { key: 'all applicants', label: 'All applicants', color: 'ink', hidden: true, file: APPS, where: { geography: 'india', applicant: 'all applicants' } },
            ],
            know: [
              RESIDENT_KNOW,
              ROUTES_KNOW,
              YEAR_KNOW,
              'For 2006-07 the report prints residents 5,314 and a total of 28,940, but the parts add up to 29,744. We show the values as printed.',
              'For 2019-20 Appendix C gives 56,468 applications and Appendix D of the same report 56,267. This chart uses Appendix C, which splits the total.',
            ],
            processing: [
              'Read Appendix C of the Annual Report 2024-25 for 2015-16 to 2024-25, and Appendix C of the Annual Report 2014-15 for 2005-06 to 2014-15.',
              'Read the 2014-15 table from the page image (the report is a scan). Check 2013-14 and 2014-15 against Appendix C of the Annual Report 2022-23. All agree.',
              'Check 2015-16 to 2022-23 against the Annual Report 2022-23, and 2020-21 to 2024-25 against the trends table in the 2024-25 report. All agree.',
              'Check that residents and the three routes add up to the total each year. All do, except 2006-07.',
              'Divide resident applications by the published total for all applicants, not the sum of the categories.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'Educational institutions accounted for more than four-fifths of the increase in resident filings from FY 2023-24 to FY 2024-25.',
        },
        {
          chart: {
            kind: 'columns',
            slug: 'patent-applications-by-applicant-type',
            checked: CHECKED,
            title: 'Patent applications by Indian applicants by type of applicant, 2020-21 to 2024-25',
            subtitle: 'Patent applications filed by Indian applicants each financial year, by the category the applicant files under.',
            punches: { office: 'IP India', unit: 'applications', period: '2024-25' },
            note: 'The zero for educational institutions in 2020–21 predates their separate fee category, introduced in September 2021. That year the categories sum to 24,336, ten above the published resident total.',
            tableCopy: { note: '' }, // The exception is marked on the 2020–21 row.
            sources: [ar2425],
            format: COUNT,
            panels: APPLICANT_TYPES.map(([key, label]) => ({ label, series: [key] })),
            series: APPLICANT_TYPES.map(([applicant_type, label, color]) => ({
              key: applicant_type,
              label,
              color,
              file: BY_TYPE,
              where: { geography: 'india', origin: 'indian', applicant_type },
            })),
            know: [
              'An applicant files under one category, and the category sets the fee. Individuals, startups, small entities and educational institutions pay lower fees.',
              'The Patents (Amendment) Rules of September 2021 gave educational institutions their own lower fee. The table gives them 0 in 2020-21 and 7,405 in 2021-22.',
              'Companies and other bodies are "other than natural persons" that are not a startup, a small entity or an educational institution.',
              'For 2020-21 the categories add up to 24,336, against a published total of 24,326.',
              YEAR_KNOW,
            ],
            processing: [
              'Read the table "Trends in Category-Wise Patent of Applications" in Chapter 2 of the Annual Report 2024-25: Indian applicants.',
              'Check that the categories add up to the Indian total each year, and that the total equals the applications by residents in Appendix C. All agree, except the sum for 2020-21.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'Of the 68,201 applications from Indian residents in FY 2024-25, more than one in five came from addresses in Tamil Nadu.',
        },
        {
          chart: {
            kind: 'states',
            slug: 'patent-applications-by-state',
            checked: CHECKED,
            title: 'Patent applications by Indian applicants by state, 2024-25',
            subtitle: 'Patent applications filed by Indian applicants, by the state or UT of the applicant, all routes.',
            punches: { office: 'IP India', unit: 'applications', period: '2024-25' },
            note: 'Counts use the applicant’s address. The office does not list Lakshadweep, so its count is unknown.',
            sources: [ar2425],
            format: COUNT,
            data: { file: BY_STATE, where: { period: '2024-25', route: 'all routes' }, x: 'geography' },
            total: true,
            open: 'map',
            scale: 'seq',
            bins: [100, 500, 1000, 2500, 5000],
            short: 'Patent applications',
            timeline: { column: 'period', values: ['2023-24', '2024-25'] },
            missing: { lakshadweep: 'Not listed in Appendix B' },
            know: [
              'The state is the state of origin of the application: the address of the Indian applicant.',
              'The office places each application by the address of the Indian applicant. A firm\'s filings count where its address is, which may not be where the research was done.',
              'Educational institutions filed more than half of all Indian applications in 2024-25. A state with many such filings can rise fast in one year.',
              YEAR_KNOW,
            ],
            processing: [
              'Read Appendix B of the Annual Report 2024-25: ordinary, convention and PCT national phase applications by state, 2024-25 and 2023-24.',
              'Add the three routes for each state. Almost every application is an ordinary one.',
              'Check that the states add up to the TOTAL row, and that the total equals the applications by residents in Appendix C. Both agree.',
              'Check Tamil Nadu (15,440), Karnataka (8,371) and Maharashtra (7,893) against the report text. All agree.',
              'Match state names to the site geography table.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'Chandigarh had just 289 applications. But per million residents, that came to about 230 filings, compared with 200 in Tamil Nadu.',
        },
        {
          chart: {
            kind: 'scatter',
            slug: 'patents-per-person-and-income-by-state',
            checked: CHECKED,
            title: 'Patent applications per person and income per person by state and UT, 2024-25',
            subtitle: 'Net state domestic product per person at current prices, against patent applications by Indian applicants per million people, 2024-25. One dot per state or UT.',
            punches: { office: 'IP India · MoSPI · MoHFW', unit: '₹ a year · per million people', period: '2024-25' },
            status: ['Projection'],
            note: 'An association, not a cause. Applications per million people are our own calculation, on projected population. The lines mark India.',
            tableCopy: {
              subtitle: 'Net state domestic product per person at current prices and patent applications by Indian applicants per million people, 2024-25. For India, income is net national income per person.',
              note: 'An association, not a cause. We calculated applications per million people using projected population.',
            },
            sources: [ar2425, STATE_API, RBI_TABLE_9, PROJECTIONS],
            x: { key: 'income', label: 'Income per person, ₹ a year', color: 'slate', format: { unit: '₹', scale: 'lakh', decimals: 2 }, file: NSDP, where: { price_basis: 'current prices' } },
            y: { key: 'patents', label: 'Applications per million people', color: 'slate', format: { decimals: 2 }, file: PER_MILLION, where: { period: '2024-25' } },
            labels: ['chandigarh', 'tamil-nadu', 'punjab', 'sikkim', 'goa', 'bihar', 'karnataka'],
            missing: {
              lakshadweep: 'Not listed in Appendix B',
              nagaland: 'No income per person for 2024-25',
              ladakh: 'No income per person for 2024-25',
              'dnh-dd': 'No income per person for 2024-25',
            },
            know: [
              'This chart shows how the two measures sit together in each state. It does not show that one causes the other.',
              'Applications per million people are derived: applications by Indian applicants in 2024-25, divided by the projected population on 1 March 2025 from the Technical Group report of July 2020. The projection starts from Census 2011, so the rates are less certain where a state has grown faster or slower than projected.',
              'The state of an application is the address of its Indian applicant, which may not be where the research was done. Educational institutions filed more than half of the applications.',
              'Income per person is net state domestic product per person at current prices, base 2011-12. For India, it is per capita net national income.',
              'A raw count of applications would rise with the size of a state, so this chart divides by population. Income per person is already a rate.',
              YEAR_KNOW,
            ],
            processing: [
              'Read applications by state, all routes, from Appendix B of the Annual Report 2024-25, as for the patent applications map. For India, read applications by residents in Appendix C: the states add up to it.',
              'Read the projected population of each state and of India on 1 March 2025 from Table 8 of the Technical Group report, in thousands.',
              'Derived: divide applications by population (thousands times 1,000) and multiply by 1,000,000. Round to two decimals. pipeline/science-technology/per_million.py writes the file and marks every row derived.',
              'Read income per person for 2024-25 at current prices, as in the income map on the Economy page.',
              'Pair the two values by state. Do not draw a trend line.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How many patents does India grant, and how many remain in force?',
      lede: 'The patent office examines an application only when the applicant asks it to. A grant can come years after filing.',
      blocks: [
        {
          chart: {
            kind: 'columns',
            slug: 'patents-granted',
            checked: CHECKED,
            title: 'Patents granted in India to Indian and foreign patentees, 2005-06 to 2024-25',
            subtitle: 'Patents granted by the Indian Patent Office each financial year, by whether the patentee is Indian or foreign.',
            punches: { office: 'IP India', unit: 'patents', period: '2024-25' },
            note: 'Grants follow the office\'s examination work, not the filings of the same year. The report gives no reason for the peak in 2023-24.',
            sources: [ar2425, ar1415],
            format: COUNT,
            stacked: true,
            series: [
              { key: 'indian', label: 'Indian patentees', color: 's4', file: GRANTS, where: { geography: 'india', measure: 'patents granted', patentee: 'indian' } },
              { key: 'foreign', label: 'Foreign patentees', color: 'div-1', file: GRANTS, where: { geography: 'india', measure: 'patents granted', patentee: 'foreign' } },
              // Derived sum: the labels and table use it, not a third segment in the stack.
              { key: 'all', label: 'All patentees', color: 'ink', hidden: true, file: GRANTS, where: { geography: 'india', measure: 'patents granted', patentee: 'all' } },
            ],
            know: [
              GRANT_KNOW,
              'Grants rose from 30,073 in 2021-22 to 1,03,057 in 2023-24, then fell to 33,504 in 2024-25. Applications examined fell from 73,165 in 2020-21 to 15,726 in 2024-25. The report does not explain either change.',
              YEAR_KNOW,
            ],
            processing: [
              'Read Appendix D of the Annual Report 2024-25 for 2015-16 to 2024-25, and Appendix D of the Annual Report 2014-15 for 2005-06 to 2014-15, from the page image.',
              'Check the overlapping years against the Annual Report 2022-23, and 2020-21 to 2024-25 against the trends table in the 2024-25 report. All agree.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'Even as new grants fell in FY 2024-25, the number of patents still in force rose. It reached {{230480 plain 0}} on 1 April 2025, including patents granted in earlier years.',
        },
        {
          chart: {
            kind: 'line',
            slug: 'patents-in-force',
            checked: CHECKED,
            title: 'Patents in force in India held by Indian and foreign patentees, 2005-06 to 2024-25',
            subtitle: 'Patents in force at each financial year end, including earlier grants. The latest count is for 1 April 2025.',
            punches: { office: 'IP India', unit: 'patents', period: '2024-25' },
            note: 'A patent stays in force for up to 20 years from filing while its owner pays the yearly renewal fee.',
            sources: [ar2425, ar1415],
            format: COUNT,
            series: [
              { key: 'indian', label: 'Indian patentees', color: 's4', file: GRANTS, where: { geography: 'india', measure: 'patents in force', patentee: 'indian' } },
              { key: 'foreign', label: 'Foreign patentees', color: 'div-1', file: GRANTS, where: { geography: 'india', measure: 'patents in force', patentee: 'foreign' } },
            ],
            know: [
              'A patent in force has been granted, has not expired and has not lapsed for an unpaid renewal fee.',
              'The report for 2024-25 gives the count "as on April 1, 2025".',
              YEAR_KNOW,
            ],
            processing: [
              'Read Appendix D of the Annual Reports 2024-25 and 2014-15, as for patents granted.',
              'Add the patents in force held by Indian and foreign holders. Divide the foreign count by that total, not by the year’s grants.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'The patent office assigns each application to one field. It has grouped pharmaceuticals with chemicals since FY 2022-23.',
        },
        {
          chart: {
            kind: 'bars',
            slug: 'patents-by-field',
            editorial: { form: 'patents', reason: 'Use one scale to compare fields without treating grants as approvals of this year’s filings.' },
            checked: CHECKED,
            title: 'Patent applications and grants in India by field of invention, 2024-25',
            subtitle: 'Patent applications filed and patents granted in 2024-25, by the major field of invention the office assigns.',
            punches: { office: 'IP India', unit: 'applications · patents', period: '2024-25' },
            note: 'Chemical includes pharmaceuticals. Other fields include biotechnology, food, metallurgy, textiles and civil engineering.',
            tableCopy: { subtitle: 'Applications and grants by field of invention, 2024-25.' },
            sources: [ar2425],
            format: COUNT,
            by: 'field',
            rowHead: 'Field of invention',
            order: Object.keys(FIELDS),
            labels: FIELDS,
            series: [
              { key: 'filed', label: 'Applications filed', color: 's2', file: BY_FIELD, x: 'field', where: { period: '2024-25', measure: 'applications filed', group: 'major', field: Object.keys(FIELDS) } },
              { key: 'granted', label: 'Patents granted', color: 's4', file: BY_FIELD, x: 'field', where: { period: '2024-25', measure: 'patents granted', group: 'major', field: Object.keys(FIELDS) } },
            ],
            panels: [
              { label: 'Applications filed', series: ['filed'], own: true },
              { label: 'Patents granted', series: ['granted'], own: true },
            ],
            know: [
              'The office assigns each application to one field. A grant in 2024-25 is mostly for an application filed in an earlier year.',
              'From 2022-23 the office counts pharmaceuticals with chemical, so this chart shows the two together.',
              'For patents granted, the fields add up to 33,506, against a published total of 33,504.',
            ],
            processing: [
              'Read Appendix E (applications) and Appendix F (grants) of the Annual Report 2024-25, the row for 2024-25.',
              'Check that the major fields add up to the total, and that Appendix E1 and F1 add up to "other fields". Applications agree, and grants differ by 2.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'What falls under “Other fields”? Biotechnology alone accounted for more than a third of the 12,114 applications in that group in FY 2024-25.',
        },
        {
          chart: {
            kind: 'treemap',
            slug: 'patent-applications-by-field',
            checked: '2026-11-27',
            title: 'Patent applications in India by field of invention, 2024-25',
            subtitle: 'Patent applications filed in 2024-25, by the field of invention the office assigns, with the fields in the "other fields" group shown inside its box.',
            punches: { office: 'IP India', unit: 'applications', period: '2024-25' },
            note: 'Chemical includes pharmaceuticals. Fields with no applications have no tile, and the table lists them.',
            tableCopy: {
              subtitle: 'Patent applications filed in 2024-25 and their share of the total, by the field of invention the office assigns.',
              note: 'Chemical includes pharmaceuticals. The “Part of” column identifies the fields grouped under “Other fields”, including those with no applications.',
            },
            sources: [ar2425],
            format: COUNT,
            by: 'field',
            rowHead: 'Field of invention',
            parent: { column: 'group', groups: { other: 'Other fields' } },
            labels: { ...FIELDS, ...OTHER_FIELDS },
            colors: { 'computer science and electronics': 's5', 'Other fields': 'other' },
            series: [
              {
                key: 'filed',
                label: 'Applications filed',
                color: 'other',
                file: BY_FIELD,
                x: 'field',
                where: { period: '2024-25', measure: 'applications filed', field: [...Object.keys(FIELDS).filter((f) => f !== 'other fields'), ...Object.keys(OTHER_FIELDS)] },
              },
              { key: 'all', label: 'All fields, as published', color: 'ink', hidden: true, file: BY_FIELD, x: 'field', where: { period: '2024-25', measure: 'applications filed', field: 'all fields' } },
            ],
            know: [
              'The office assigns each application to one field. Appendix E gives ten major fields. Appendix E1 splits the major field "other fields" into twelve smaller ones.',
              'The chart draws the twelve smaller fields inside "other fields", in place of that field\'s own total, so no application is counted twice.',
              'From 2022-23 the office counts pharmaceuticals with chemical, and prints pharmaceuticals as 0. The chart leaves that row out.',
              YEAR_KNOW,
            ],
            processing: [
              'Read Appendix E (major fields) and Appendix E1 (other fields) of the Annual Report 2024-25, the row for 2024-25.',
              'Check that the major fields add up to the total, 110,375, and that Appendix E1 adds up to "other fields", 12,114. Both agree.',
              'Draw the eight major fields other than "other fields", and the twelve fields of Appendix E1 inside a parent tile. The share of each field is derived: its applications divided by the total.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How much does India invest in research and development?',
      lede: 'India’s research spending rose to 0.86% of GDP in 2008, then fell to 0.65% in 2020. That was the last year with figures for all four countries.',
      blocks: [
        {
          chart: annualComparison({
            slug: 'rd-spending-comparison',
            file: 'wdi-rd-spending.csv',
            title: 'Research and development spending as a share of GDP',
            subtitle: 'Domestic spending as a share of GDP in four countries and worldwide.',
            status: ['Survey estimate'],
            unit: '% of GDP',
            latest: '2020',
            base: '2000',
            countries: ['IND', 'CHN', 'IDN', 'LKA', 'WLD'],
            format: { unit: '%', decimals: 2 },
            sources: [WDI.rd],
            note: 'Bangladesh, Nepal and Pakistan lack 2020 figures.',
            know: [
              'Research and development spending counts the current and capital spending of firms, government, universities and non-profit bodies on research done in the country, whoever pays for it.',
              'The UNESCO Institute for Statistics collects the figures from national research surveys. In India the Department of Science and Technology (DST) runs the survey.',
              'India’s new survey starts a separate series in 2021. The December WDI update adds two Indian values but gives implausible world shares above 100% for 2005 to 2016. The chart uses the November update throughout.',
            ],
            processing: ['Keep the four countries and the world with values in both 2000 and 2020. Leave gaps between survey years.', 'Subtract India’s share from China’s before rounding to three decimal places.'],
          }, 1996),
        },
        {
          text: 'A new Indian survey changed how spending was measured. The World Bank’s December update puts it at 0.83% of GDP in 2021 and 0.82% in 2022. These estimates do not show how much spending grew from 2020.',
        },
        {
          chart: annualComparison({
            slug: 'researchers-comparison',
            file: 'wdi-researchers-per-million.csv',
            title: 'Researchers per million people in India and other countries',
            subtitle: 'Full-time equivalents in research and development per million people.',
            unit: 'full-time equivalents per million people',
            status: ['Survey estimate'],
            latest: '2020',
            base: '2000',
            countries: ['IND', 'CHN', 'IDN', 'LKA', 'WLD'],
            format: { decimals: 0 },
            sources: [WDI.researchers],
            note: 'Bangladesh, Nepal and Pakistan lack 2020 figures. Survey methods differ by country.',
            know: [
              'Two people who each spend half their working time on research count as one full-time researcher. WDI divides the total by the mid-year population in millions.',
              'The figures come from national research surveys. WDI notes that the timing and coverage of these surveys, and their methods, differ between countries.',
            ],
            processing: ['Keep the four countries and the world with values in both 2000 and 2020.', 'For each year with both estimates, subtract India’s rate from the world rate and divide India’s rate by the world rate. Round only after calculating.'],
          }, 1996),
        },
        {
          text: 'Research papers often cross borders. If one of three authors lists an Indian institution and the others list institutions abroad, India gets credit for a third of the paper.',
        },
        {
          chart: {
            kind: 'line',
            slug: 'journal-articles',
            checked: '2026-12-28',
            title: 'Science and engineering publications credited to India',
            subtitle: 'Selected journal articles and conference papers, weighted by the share of authors at Indian institutions.',
            punches: { office: 'World Bank', unit: 'publication credits', period: '2023' },
            status: ['Method break'],
            breaks: [{ x: '2003', label: '2003: new edition', before: ' ' }],
            note: 'Only papers with English titles and abstracts count.',
            tableCopy: { footnotes: { 'earlier NSF editions': 'Earlier NSF editions used different database snapshots. Counts may not be comparable with those from 2003 onwards.' } },
            sources: [WDI.articles],
            format: { scale: 'none', decimals: 0 },
            series: [
              { key: 'earlier', label: 'India', color: 'ink', file: 'international/wdi-journal-articles.csv', where: { country: 'india', status: 'earlier NSF editions' }, note: 'status' },
              { key: 'india', label: 'India', color: 'ink', file: 'international/wdi-journal-articles.csv', where: { country: 'india', status: '' } },
            ],
            know: [
              'The National Science Foundation (NSF) of the United States counts the articles in its Science and Engineering Indicators, from the Scopus database. The World Bank reprints the count in WDI.',
              'The NSF divides credit for journal articles and selected conference papers by the share of authors with institutional addresses in each country. It does not use nationality.',
              'WDI says values before 2003 come from earlier editions of the NSF report and may not be strictly comparable with later years. Scopus holds articles with an English title and abstract only.',
              'No Indian office publishes its own count, so this chart uses the WDI series for India alone.',
            ],
            processing: ['Take the India values for 1996 to 2023 from one World Bank WDI API response, update of 11 Nov 2026.', 'Show each value to the nearest whole article.'],
            nextRelease: 'not announced',
          },
        },
      ],
    },
  ],
  about: {
    intro:
      'The Indian Patent Office reports by financial year, April to March. The World Bank publishes calendar-year figures for research spending, researchers and journal articles.',
    publisher: [
      ['IP India', 'The Office of the Controller General of Patents, Designs, Trade Marks and Geographical Indications (CGPDTM), DPIIT. Its annual report gives the year\'s patent, design and trade mark figures.'],
      WDI_ABOUT,
    ],
    frequency: [
      ['IP India annual report', 'Yearly, for the financial year April to March, some months after the year ends. Latest: 2024-25.'],
      ['WDI', 'The charts use the 11 Nov 2026 release. The separate figures for India’s new survey come from the 16 Dec 2026 release.'],
    ],
    revisions: [
      ['IP India', 'Each report reprints ten years of filings and grants. The years that overlap in the 2014-15, 2022-23 and 2024-25 reports agree.'],
      ['WDI', 'Revises whole series at each update.'],
    ],
    breaks: [
      'From 2022-23 the office counts pharmaceutical applications as chemical.',
      'Educational institutions became a category of applicant in 2021-22.',
      'India’s new research spending survey starts in 2021. The earlier series ends in 2020.',
      'Publication counts before 2003 come from earlier editions of the NSF report.',
    ],
    coverage: [
      ['Applications', 'All India. By state for 2023-24 and 2024-25, from the address of the Indian applicant.'],
      ['Grants and patents in force', 'India only, by Indian or foreign patentee.'],
    ],
    missing: [
      'India\'s own research spending and researchers (DST), and mobile data prices (TRAI). Both allow reuse only after permission by mail. We asked on 2 Dec 2026, and will add the figures when they reply.',
      'No grants by state.',
      'No values for Lakshadweep.',
      'Bangladesh, Nepal and Pakistan lack 2020 figures for both research measures.',
    ],
  },
  sources: [ar2425, ar1415, WDI.rd, WDI.researchers, WDI.articles, {
    ...WDI.rd, release: 'World Development Indicators, India’s new research spending survey (GB.XPD.RSDV.GD.ZS)', released: '2026-12-16',
    url: 'https://api.worldbank.org/v2/country/IND/indicator/GB.XPD.RSDV.GD.ZS?date=2021:2022&format=json',
  }],
  related: [
    { label: 'Education: College enrolment ratio by state', href: '/charts/college-enrolment-ratio-by-state/' },
    { label: 'Living standards: Internet use by state, women and men', href: '/charts/internet-use-women-and-men/' },
    { label: 'Economy: UPI payments', href: '/charts/upi-transactions/' },
    { label: 'How we check: derived values', href: '/how-we-check/#hallmark' },
  ],
}

export default topic
