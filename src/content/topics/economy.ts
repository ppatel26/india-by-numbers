import type { Source, Topic } from '../types'
import { WDI, WDI_ABOUT, comparison } from '../international'

// Data: research/data/economy. tests/unit/prose.test.ts checks every number in the prose.

// ---------------------------------------------------------------- Period lists
// The two bases overlap. The board draws the old base only up to the break, so the old
// series pick lists its periods.

const fy = (y: number): string => `${y}-${String((y + 1) % 100).padStart(2, '0')}`

/** Financial-year quarters, "2012-13 Q1" to "2022-23 Q4". */
const fyQuarters = (from: number, to: number): string[] => {
  const out: string[] = []
  for (let y = from; y <= to; y++) for (let q = 1; q <= 4; q++) out.push(`${fy(y)} Q${q}`)
  return out
}

/** Months "YYYY-MM" from one month to another, both included. */
const months = (from: string, to: string): string[] => {
  const out: string[] = []
  let [y, m] = from.split('-').map(Number) as [number, number]
  for (;;) {
    const s = `${y}-${String(m).padStart(2, '0')}`
    out.push(s)
    if (s === to) return out
    if (++m > 12) {
      m = 1
      y++
    }
  }
}

// ---------------------------------------------------------------- Sources

const GDP_PRESS_NOTE: Source = {
  publisher: 'MoSPI (NSO)',
  release: 'Press Note on Quarterly Estimates of GDP for Q2 (July-September) 2026-27',
  released: '2026-11-30',
  url: 'https://www.mospi.gov.in/uploads/latestReleases/latest_release_1796034726977_7aa38d5e-44ef-4eda-9a1c-43e6f4666502_Press_Note_on_GDP_Estimates_for_Q2_2026-27.pdf',
}

// One board row for the whole eSankhyiki API (national accounts, state accounts,
// IIP), dated by its latest update. The link is the national accounts endpoint; the
// charts cite the endpoint each one uses.
const ESANKHYIKI: Source = {
  publisher: 'MoSPI (NSO)',
  release: 'eSankhyiki API: National Accounts (base 2011-12 and base 2022-23), state accounts, IIP',
  released: '2026-11-30',
  url: 'https://api.mospi.gov.in/api/nas/getNASData?base_year=2022-23&series=Current',
}

// Base 2022-23 is read from this URL; base 2011-12 (Current and Back series) from
// https://api.mospi.gov.in/api/nas/getNASData?base_year=2011-12. 31 Aug 2026 is the last
// update (the board's "updated 31 Aug 2026").
const NAS_API: Source = {
  publisher: 'MoSPI (NSO)',
  release: 'eSankhyiki API, National Accounts, base 2011-12 and base 2022-23',
  released: '2026-11-30',
  url: 'https://api.mospi.gov.in/api/nas/getNASData?base_year=2022-23&series=Current',
}

// The README gives the URL for indicator 25 (per capita NSDP). GSDP growth is
// indicator 26 of the same endpoint. 15 Apr 2026 is the state data release (RBI note).
const STATE_API: Source = {
  publisher: 'MoSPI (NSO)',
  release: 'eSankhyiki API, state accounts: per capita NSDP (indicator 25) and GSDP growth (indicator 26), base 2011-12',
  released: '2026-04-15',
  url: 'https://api.mospi.gov.in/api/nas/getNASData?base_year=2011-12&series=Current&frequency_code=Annually&indicator_code=25',
}

const IIP_API: Source = {
  publisher: 'MoSPI (NSO)',
  release: 'eSankhyiki API, Index of Industrial Production (base 2011-12 and base 2022-23), monthly',
  released: '2026-12-28',
  url: 'https://api.mospi.gov.in/api/iip/getIIPData',
}

const IIP_2004_API: Source = {
  publisher: 'MoSPI (NSO)',
  release: 'eSankhyiki API, monthly Index of Industrial Production on base 2004-05, final series to March 2017',
  released: '2017-05-12',
  url: 'https://api.mospi.gov.in/api/iip/getIIPData?Format=JSON&base_year=2004-05&frequency=Monthly&category_code=4&limit=100&page=1',
}

const IIP_RELEASE: Source = {
  publisher: 'PIB for MoSPI',
  release: 'Quick Estimates of IIP and Use-Based Index for November 2026 (base 2022-23=100)',
  released: '2026-12-28',
  url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2355902',
}

// The board row covers Tables 9, 10 and 133. Its link is the Handbook page named
// in the README; the charts cite each table file below.
const RBI_HANDBOOK: Source = {
  publisher: 'RBI',
  release: 'Handbook of Statistics on Indian Economy 2025-26, Tables 9 and 10 (income per person) and 133 (exchange rate)',
  released: '2026-07-31',
  url: 'https://www.rbi.org.in/Scripts/AnnualPublications.aspx?head=Handbook%20of%20Statistics%20on%20Indian%20Economy',
}

// Table 9 (current prices) is this file; Table 10 (constant prices) is
// https://rbidocs.rbi.org.in/rdocs/Publications/DOCs/10T_HBIE310720268B682995CC224C51B22FC6036E99B7D1.XLSX
const RBI_TABLE_9: Source = {
  publisher: 'RBI',
  release: 'Handbook of Statistics on Indian Economy 2025-26, Tables 9 and 10: Per Capita Net State Domestic Product, state-wise',
  released: '2026-07-31',
  url: 'https://rbidocs.rbi.org.in/rdocs/Publications/DOCs/9T_HBIE31072026A3F18AB442CE4A23BEC929D29B406162.XLSX',
}

// Tables 86 to 89 are pages 23911 to 23914 of the Handbook (id = 23825 + table number).
const RBI_T86_89: Source = {
  publisher: 'RBI',
  release: 'Handbook of Statistics on Indian Economy 2025-26, Tables 86 to 89: deficit indicators, receipts, capital receipts and expenditure of the Central Government',
  released: '2026-07-31',
  url: 'https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=23912',
}

const RBI_TABLE_133: Source = {
  publisher: 'RBI',
  release: 'Handbook of Statistics on Indian Economy 2025-26, Table 133: Exchange Rate of the Rupee (financial year average and end-year)',
  released: '2026-07-31',
  url: 'https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=23958',
}

const RBI_TABLE_133_2002: Source = {
  publisher: 'RBI',
  release: 'Handbook of Statistics on Indian Economy, Table 133, financial-year exchange rates',
  released: '2002-01-08',
  url: 'https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=3615',
}

const IMF_IFS: Source = {
  publisher: 'IMF via DBnomics',
  release: 'International Financial Statistics, India, calendar-year average exchange rates',
  released: 'not stated',
  url: 'https://db.nomics.world/IMF/IFS/A.IN.ENDA_XDC_USD_RATE',
}

const FBIL_ARCHIVE: Source = {
  publisher: 'RBI (FBIL)',
  release: 'Reference Rate Archive, US dollar, working days 1 Jan to 28 Dec 2026',
  released: '2026-12-28',
  url: 'https://www.rbi.org.in/Scripts/ReferenceRateArchive.aspx',
}

const RBI_ARCHIVE_LONG: Source = {
  publisher: 'RBI',
  release: 'Reference Rate Archive, US dollar, working days 25 Aug 1998 to 24 Jul 2018',
  released: 'not stated',
  url: 'https://www.rbi.org.in/Scripts/ReferenceRateArchive.aspx',
}

const FBIL_RATES: Source = {
  publisher: 'RBI (FBIL)',
  release: 'FBIL Reference Rates, US dollar, working days 10 Jul 2018 to 31 Dec 2025',
  released: 'not stated',
  url: 'https://www.fbil.org.in/',
}

const RBI_HOME: Source = {
  publisher: 'RBI',
  release: 'Home page, Current Rates: ₹92.2130 per US dollar at 1:00 pm (source FBIL)',
  released: '2026-12-15',
  url: 'https://www.rbi.org.in/',
}

// ASI 2024-25: PIB published the release on 4 Nov 2026 (PRID 2332475); the PDF is the copy on the
// MoSPI microdata catalogue, entry 309.
const ASI_SUMMARY: Source = {
  publisher: 'MoSPI (NSO)',
  release: 'Annual Survey of Industries 2024-25, Summary Results for Factory Sector, Statements 3A, 7A and 7B',
  released: '2026-11-04',
  url: 'https://microdata.gov.in/NADA/index.php/catalog/309/download/6675',
}

const ASI_API: Source = {
  publisher: 'MoSPI (NSO)',
  release: 'eSankhyiki API, Annual Survey of Industries, NIC 2008, all industries, all India, 2008-09 to 2023-24',
  released: 'not stated',
  url: 'https://api.mospi.gov.in/api/asi/getASIData?Format=JSON&classification_year=2008&sector_code=Combined&nic_type=2-digit&state_code=99&nic_code=99999',
}

// PIB published the full report on 6 May 2026 (PRID 2258362).
const ASUSE_REPORT: Source = {
  publisher: 'MoSPI (NSO)',
  release: 'Annual Survey of Unincorporated Sector Enterprises (ASUSE) 2025, full report, Table 26',
  released: '2026-05-06',
  url: 'https://www.mospi.gov.in/uploads/publications_reports/publications_reports1778063953577_942565ce-f832-4fc4-aa99-90b0b2a5a6e1_ASUSE_2025_Full_Report.pdf',
}

const ASUSE_PRESS_NOTE: Source = {
  publisher: 'MoSPI (NSO)',
  release: 'Press Note on ASUSE 2025 (January to December 2025), Table 1',
  released: '2026-03-24',
  url: 'https://www.mospi.gov.in/uploads/latestReleases/latest_release_1774347321466_c16ddf22-bfff-4097-88a7-b3134e464d51_Press_Note_ASUSE_2025_English.pdf',
}

const ASUSE_API: Source = {
  publisher: 'MoSPI (NSO)',
  release: 'eSankhyiki API, ASUSE indicators 2 (establishments) and 27 (workers), 2021-22 to 2025',
  released: 'not stated',
  url: 'https://api.mospi.gov.in/api/asuse/getAsuseRecords?Format=JSON&indicator_code=27&sector_code=3&gender_code=4&broad_activity_category_code=4&establishment_type_code=3',
}

// The 65 monthly releases, June 2021 (Id 1) to October 2026 (Id 65), are PSIUserView.aspx?Id=N.
// Each month comes from the latest release that prints it; the board row names the latest.
// RBI gives no release date on these pages.
const RBI_PSI: Source = {
  publisher: 'RBI',
  release: 'Payment System Indicators, October 2026 (latest of 65 monthly releases from June 2021)',
  released: 'not stated',
  url: 'https://www.rbi.org.in/Scripts/PSIUserView.aspx?Id=65',
}

const PSI_MONTHLY = 'trade-payments/payments-monthly.csv'
const PSI_ANNUAL = 'trade-payments/payments-annual.csv'
/** The systems the by-system chart compares, in its row order. */
const SYSTEMS = ['upi', 'neft', 'imps', 'rtgs', 'credit-cards', 'debit-cards']
/** Payment counts: RBI publishes lakh transactions; the site reads them in crore. */
const LAKH_COUNT = { multiply: 1e5, scale: 'crore', decimals: 2 } as const
/** Payment values: RBI publishes ₹ crore; the site reads them in ₹ lakh crore. */
const CRORE_VALUE = { unit: '₹', multiply: 1e-5, suffix: ' lakh crore', decimals: 2 } as const
const PSI_PROCESSING = [
  'Read Parts I and II of each monthly RBI Payment System Indicators release, June 2021 to October 2026, from the HTML tables on rbi.org.in.',
  'Each release prints the last financial year, the same month a year earlier, the month before and the release month. Take each month and year from the latest release that prints it.',
  'Compare the first and the latest print of each month. RBI revised some rows. Internet-payment values changed the most, and card values by up to 3.01%. UPI, NEFT, RTGS and IMPS do not change.',
] as const

const ASI_INDIA = 'economy/asi-factory-sector-india.csv'
const ASUSE_ROUNDS = 'economy/asuse-india-rounds.csv'
/** The three ASUSE rounds that ran October to September. */
const ASUSE_OCT_SEP = ['2021-22', '2022-23', '2023-24']

const QUARTERLY = 'economy/gdp-growth-quarterly.csv'
const ANNUAL = 'economy/gdp-growth-annual.csv'
const SHARES = 'economy/gva-sector-shares.csv'
const IIP = 'economy/iip-growth-monthly.csv'
const IIP_NEXT = '2027-01-28'
const USD_ANNUAL = 'economy/usd-inr-annual.csv'

/** Financial years 1950-51 to 2021-22: the 2011-12 base rows before the 2022-23 base starts. */
const BEFORE_2022_23 = Array.from({ length: 72 }, (_, i) => `${1950 + i}-${String((51 + i) % 100).padStart(2, '0')}`)

// ---------------------------------------------------------------- Topic

const topic: Topic = {
  slug: 'economy',
  name: 'Economy',
  hindi: 'अर्थव्यवस्था',
  question: 'How fast is India’s economy growing?',
  standfirst: 'India’s real GDP grew 7.9% in July to September 2026 compared with the same quarter in 2025. A year earlier, growth was 8.1%.',
  figures: [
    { chart: 'gdp-growth-quarterly', series: 'base-2022-23', label: 'Real GDP growth' },
    { chart: 'iip-growth', series: 'base-2022-23', label: 'Industrial output (quick estimate)' },
    // LATER: the board's figure punch reads "FBIL via RBI"; a Figure has no office of its own.
    { chart: 'usd-inr-daily', label: 'Rupees per US dollar' },
  ],
  nextRelease: 'IIP for December 2026, 28 Jan 2027',
  parts: [
    {
      title: 'How much has growth varied over time?',
      lede: 'Real GDP measures output at constant prices. Since April 2023, quarterly growth at FY 2022-23 prices peaked at 8.6% in January to March 2026. The 23.1% fall in April to June 2020, during lockdown, uses FY 2011-12 prices.',
      blocks: [
        {
          chart: {
            kind: 'columns',
            slug: 'gdp-growth-quarterly',
            title: 'Quarterly GDP growth in India, Q1 2012-13 to Q2 2026-27',
            subtitle: 'Real GDP, all India. Financial-year quarters: Q1 is April to June.',
            punches: { office: 'MoSPI', unit: '% y/y', period: 'Q2 2026-27' },
            status: ['Method break'],
            sources: [GDP_PRESS_NOTE, NAS_API],
            format: { unit: '%', decimals: 1 },
            callouts: [
              { series: 'base-2011-12', x: '2020-21 Q1' },
              { series: 'base-2011-12', x: '2021-22 Q1' },
            ],
            // LATER: the board also labels 8.6% (Q4 2025-26) and 7.9% (Q2 2026-27); callouts at the right edge are cut off.
            series: [
              {
                key: 'base-2011-12',
                label: 'India, base 2011-12',
                color: 'ink',
                file: QUARTERLY,
                where: { base: '2011-12', period: fyQuarters(2012, 2022) },
              },
              { key: 'base-2022-23', label: 'India, base 2022-23', color: 'ink', file: QUARTERLY, where: { base: '2022-23' } },
            ],
            y: { step: 10 },
            breaks: [{ x: '2023-24 Q1', label: 'Base 2022-23 from Q1 2023-24' }],
            know: [
              'Real GDP is output at constant prices, so growth excludes inflation. Each bar compares a quarter with the same quarter a year earlier.',
              'MoSPI moved GDP to base 2022-23 on 27 February 2026. Its growth rates start in Q1 2023-24. Earlier quarters use base 2011-12.',
              'The bases overlap from Q1 2023-24 to Q2 2025-26 and differ. Q1 2025-26 is 7.8% on base 2011-12 and 6.9% on base 2022-23.',
              'MoSPI revises recent quarters with each release. The release of 31 August 2026 revised every quarter from Q1 2022-23 to Q4 2025-26. The release of 30 November 2026 revised no earlier quarter.',
            ],
            processing: [
              'Fetch the quarterly real GDP growth rate (indicator 22) for both bases from the MoSPI eSankhyiki API.',
              'Check Q2 2026-27 against the press note of 30 Nov 2026.',
              'Draw base 2011-12 to Q4 2022-23 and base 2022-23 from Q1 2023-24, and mark the break.',
              'Keep the overlapping quarters on base 2011-12 in the data, and leave them off the chart.',
            ],
            checked: '2026-12-01',
            nextRelease: '2027-02-26',
          },
        },
        { text: 'Provisional estimates put growth for April 2025 to March 2026 at 7.8%. Output fell in six of the 75 financial years from 1951-52 to 2025-26, most sharply in 2020-21.' },
        {
          chart: {
            kind: 'columns',
            slug: 'gdp-growth-annual',
            title: 'Annual GDP growth in India, 1951-52 to 2025-26',
            subtitle: 'Real GDP, all India, by financial year.',
            punches: { office: 'MoSPI', unit: '% y/y', period: '2025-26' },
            status: ['Method break'],
            note: 'We derive growth to 2022-23 from published GDP levels. 2025-26 is a Provisional Estimate.',
            sources: [NAS_API],
            format: { unit: '%' },
            callouts: [
              { series: 'base-2011-12', x: '1979-80' },
              { series: 'base-2011-12', x: '2020-21' },
            ],
            // LATER: the board also labels 7.8% in 2025-26; callouts at the right edge are cut off.
            series: [
              { key: 'base-2011-12', label: 'India, base 2011-12 (derived)', color: 'ink', file: ANNUAL, where: { base: '2011-12' } },
              { key: 'base-2022-23', label: 'India, base 2022-23', color: 'ink', file: ANNUAL, where: { base: '2022-23' }, note: 'estimate' },
            ],
            y: { min: -8, max: 12, step: 4 },
            breaks: [{ x: '2023-24', label: 'Base 2022-23 from 2023-24' }],
            know: [
              'Each bar is the change in real GDP for the financial year (April to March) on the year before.',
              'We derive the rates for 1951-52 to 2022-23 from MoSPI constant-price GDP on base 2011-12. Later rates are as published on base 2022-23.',
              'The derived rates match RBI Handbook Table 227 for 2019-20 to 2022-23.',
              '2025-26 is a Provisional Estimate and 2024-25 a First Revised Estimate. Both can change.',
              'The release of 31 August 2026 revised 2023-24 to 7.3% and 2024-25 to 7.2%. The RBI Handbook has the older 7.21% and 7.1%.',
            ],
            processing: [
              'Fetch GDP at constant 2011-12 prices from the MoSPI eSankhyiki API: back series 1950-51 to 2011-12, current series to 2022-23 (latest estimates).',
              'Compute growth on the year before from the levels, for 1951-52 to 2022-23.',
              'Check the derived rates against RBI Handbook Table 227 for 2019-20 to 2022-23.',
              'Add the published growth rates on base 2022-23 for 2023-24 to 2025-26, and mark the break.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How has each sector’s share of the economy changed?',
      lede: 'Services accounted for 31% of gross value added in FY 1950-51 and 54% in FY 2025-26. The primary sector’s share fell from 54% to 20%. Unlike real GDP growth, these shares reflect changes in prices as well as production.',
      blocks: [
        {
          chart: {
            kind: 'area',
            slug: 'gva-sector-shares',
            title: 'Shares of the economy by sector, India, 1950-51 to 2025-26',
            subtitle: 'Share of gross value added (GVA) at current prices, all India.',
            punches: { office: 'MoSPI', unit: '% of GVA', period: '2025-26' },
            status: ['Method break'],
            note: 'Primary is farming, forestry, fishing and mining. Industry is manufacturing, utilities and construction. Services is the rest.',
            sources: [NAS_API],
            format: { unit: '%', decimals: 1 },
            // Each sector is two series, one per base; both bases have a 2022-23 row, so the
            // 2011-12 series stop at 2021-22 and the stack holds 100% in every year.
            // LATER: the board labels the 1950-51 shares on the plot; area callouts sit at the raw value, not the stack.
            // LATER: area labels every series at the last year, so the base 2011-12 series print "No data".
            series: [
              { key: 'primary-2011-12', label: 'Primary, base 2011-12', color: 's4', file: SHARES, where: { sector: 'primary', base: '2011-12', period: BEFORE_2022_23 } },
              { key: 'primary-2022-23', label: 'Primary', color: 's4', file: SHARES, where: { sector: 'primary', base: '2022-23' } },
              { key: 'secondary-2011-12', label: 'Industry, base 2011-12', color: 's6', file: SHARES, where: { sector: 'secondary', base: '2011-12', period: BEFORE_2022_23 } },
              { key: 'secondary-2022-23', label: 'Industry', color: 's6', file: SHARES, where: { sector: 'secondary', base: '2022-23' } },
              { key: 'tertiary-2011-12', label: 'Services, base 2011-12', color: 's5', file: SHARES, where: { sector: 'tertiary', base: '2011-12', period: BEFORE_2022_23 } },
              { key: 'tertiary-2022-23', label: 'Services', color: 's5', file: SHARES, where: { sector: 'tertiary', base: '2022-23' } },
            ],
            breaks: [{ x: '2022-23', label: 'Base 2022-23', before: 'Base 2011-12' }],
            y: { min: 0, max: 100, step: 25 },
            know: [
              "Each share is the sector's part of gross value added (GVA) at current prices. The three shares add to 100%, except for rounding.",
              'Primary is agriculture, livestock, forestry and fishing, plus mining and quarrying. Industry is manufacturing, utilities and construction. Services is the rest.',
              'We derive the shares from the GVA levels that MoSPI publishes. The grouping follows the MoSPI press note of 31 August 2026.',
              '2022-23 has a value on both bases. The primary share is 20.12% on base 2011-12 and 22.04% on base 2022-23.',
            ],
            processing: [
              'Fetch GVA by industry at current prices (indicator 1) from the MoSPI eSankhyiki API, for both bases and the 2011-12 back series.',
              'Group the industry rows into the primary and industry sectors, and take services as total GVA minus the two.',
              'Divide each sector by total GVA for the year.',
              'Keep each base as a separate series and mark the break at 2022-23.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'Where was income per person highest, and where did output grow fastest?',
      lede: 'In FY 2024-25, income per person ranged from ₹69,211 in Bihar to {{₹646183 lakh 2}} in Sikkim. These are averages from state accounts, not household earnings.',
      blocks: [
        { text: 'Of the 32 states and union territories with figures, 19 exceeded India’s net national income per person of {{₹205324 lakh 2}}.' },
        {
          chart: {
            kind: 'states',
            slug: 'income-per-person-by-state',
            title: 'Income per person by state and UT, 2024-25',
            subtitle: 'Net state domestic product (NSDP) per person, at current prices. Darker means higher.',
            tableCopy: { subtitle: 'Net state domestic product (NSDP) per person, at current prices.' },
            punches: { office: 'MoSPI', unit: '₹ a year', period: '2024-25' },
            note: 'The India value is net national income per person. Four states and UTs have no 2024-25 figure.',
            sources: [STATE_API, RBI_TABLE_9],
            format: { unit: '₹', scale: 'lakh', decimals: 2 },
            data: { file: 'economy/per-capita-nsdp-by-state.csv', where: { price_basis: 'current prices' } },
            open: 'map',
            scale: 'seq',
            better: 'high',
            short: 'Income per person',
            know: [
              'Income per person is net state domestic product (NSDP) per person, in rupees a year at current prices. It is not household income.',
              'The India value is per capita net national income, the comparator the RBI uses in the same table.',
              'MoSPI has no 2024-25 value for Nagaland, Ladakh, Lakshadweep, and Dadra and Nagar Haveli and Daman and Diu. Nagaland had ₹1.55 lakh in 2023-24.',
              'The values for Assam and Haryana are MoSPI data as on 1 August 2025, from the RBI Handbook.',
              'State accounts are on base 2011-12. From 2019-20 Jammu and Kashmir excludes Ladakh, so earlier values are not comparable.',
            ],
            processing: [
              'Fetch per capita NSDP at current prices for 2024-25 (indicator 25, base 2011-12) from the MoSPI eSankhyiki API.',
              'Take the values for Assam and Haryana, and the all-India per capita net national income, from Tables 9 and 10 of the RBI Handbook 2025-26.',
              'Mark the four states and UTs with no 2024-25 value as no data.',
            ],
            nextRelease: 'not announced',
          },
        },
        { text: 'Growth figures for total output at constant prices cover 30 states and UTs in FY 2024-25. They range from 4.5% in the Andaman and Nicobar Islands to 13.8% in Arunachal Pradesh.' },
        {
          chart: {
            kind: 'states',
            slug: 'gsdp-growth-by-state',
            title: 'Economic growth by state and UT, 2024-25',
            subtitle: 'Annual change in gross state domestic product at 2011-12 prices.',
            punches: { office: 'MoSPI', unit: '% y/y', period: '2024-25' },
            note: 'Using the same base year as the states gives India 6.4% growth rather than the headline 7.2%.',
            sources: [STATE_API],
            format: { unit: '%', decimals: 1 },
            data: { file: 'economy/gsdp-growth-by-state.csv' },
            open: 'chart',
            // The board opens this chart on the ranked bar; the map is not drawn. 'div'
            // colours the gap from India, as on the other growth and rate maps.
            scale: 'div',
            better: 'high',
            short: 'GSDP growth',
            know: [
              'Growth is the change in real gross state domestic product (GSDP) on the year before, at constant 2011-12 prices.',
              'State accounts are still on base 2011-12. The India value, 6.4%, is GDP growth on the same base, not the 7.2% headline on base 2022-23.',
              'MoSPI has no 2024-25 growth for Assam, Haryana, Nagaland, Ladakh, Lakshadweep, and Dadra and Nagar Haveli and Daman and Diu.',
              'Only 15 states have 2025-26 figures, so the chart shows 2024-25.',
            ],
            processing: [
              'Fetch the GSDP growth rate for 2024-25 (indicator 26, base 2011-12) from the MoSPI eSankhyiki API.',
              'Take the India value from GDP growth on base 2011-12 (Provisional Estimate) in the same API.',
              'Mark the six states and UTs with no 2024-25 value as no data.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How fast is industrial output growing?',
      lede: 'The quick estimate for November 2026 puts industrial output 2.8% above a year earlier. This is the slowest growth since October 2025, when output fell 0.9%. MoSPI revised October 2026 to 14.2%, the fastest growth on the 2022-23 base, which starts in April 2024.',
      blocks: [
        {
          chart: {
            kind: 'line',
            slug: 'iip-growth',
            title: 'Industrial production growth in India, April 2006 to November 2026',
            subtitle: 'Year-on-year change in the Index of Industrial Production by base year.',
            punches: { office: 'MoSPI', unit: '% y/y', period: 'NOV 2026' },
            status: ['Provisional', 'Method break'],
            note: 'November 2026 is a quick estimate. MoSPI revised October to 14.2% and gives no rate for April 2021.',
            sources: [IIP_2004_API, IIP_API, IIP_RELEASE],
            format: { unit: '%', decimals: 1 },
            // The CSV has no row for April 2021, so the line breaks there (a two-month step).
            // LATER: the board labels the gap "No data, Apr 2021"; a span label there collides with the May 2021 callout and the break label.
            series: [
              {
                key: 'base-2004-05',
                label: 'India, base 2004-05',
                color: 'slate',
                file: 'economy/iip-growth-base-2004-05.csv',
                where: { period: months('2006-04', '2013-03') },
              },
              {
                key: 'base-2011-12',
                label: 'India, base 2011-12',
                color: 'ink',
                file: IIP,
                where: { category: 'General', base: '2011-12', period: months('2013-04', '2024-03') },
              },
              { key: 'base-2022-23', label: 'India, base 2022-23', color: 'ink', file: IIP, where: { category: 'General', base: '2022-23' } },
            ],
            y: { min: -60, max: 30, step: 15 },
            breaks: [
              { x: '2013-04', before: 'Base 2004-05', label: 'Base 2011-12' },
              { x: '2024-04', label: 'Base 2022-23' },
            ],
            callouts: [
              { series: 'base-2011-12', x: '2020-04' },
              { series: 'base-2011-12', x: '2021-05' },
              { series: 'base-2022-23', x: '2026-11' },
            ],
            know: [
              'The IIP measures output volume in mining, manufacturing, and electricity and gas. Each point compares a month with the same month a year earlier.',
              'November 2026 is a quick estimate. MoSPI revises it with the next release: October 2026 went from 13.2% to 14.2%.',
              'MoSPI attributes the slower growth in November partly to the festive calendar, which reduced the number of working days in the month.',
              'The published year-on-year rates on base 2004-05 and base 2011-12 differ in all 48 months that overlap.',
              'The 2011-12 and 2022-23 bases overlap from April 2024 to March 2026 and give different rates.',
              'Output fell 57.3% in April 2020 during the COVID-19 lockdown. It grew 27.6% in May 2021 from a low level.',
            ],
            processing: [
              'Read the monthly general index and growth rate for each base from the MoSPI eSankhyiki API.',
              'Check November 2026 against the PIB release of 28 Dec 2026.',
              'Omit the first year of rates on each base because the API compares those months with the base-year average.',
              'Compare the rates where the bases overlap. Use the latest base that has a year-on-year rate and mark each switch.',
            ],
            checked: '2026-12-29',
            nextRelease: IIP_NEXT,
          },
        },
        { text: 'In November, electricity and gas output rose 9.8% and manufacturing rose 2.8% from a year earlier. Mining fell 4.7%. For October, MoSPI revised growth for all industry from 13.2% to 14.2%, and for mining from a fall of 0.6% to no change.' },
        {
          chart: {
            kind: 'bars',
            slug: 'iip-growth-by-sector',
            title: 'Industrial production growth by sector, October and November 2026',
            subtitle: 'Index of Industrial Production (IIP), all India, base 2022-23.',
            punches: { office: 'MoSPI', unit: '% y/y', period: 'NOV 2026' },
            status: ['Provisional'],
            note: 'The general index comes first. The three sectors are not ranked.',
            sources: [IIP_RELEASE],
            format: { unit: '%', decimals: 1 },
            by: 'category',
            series: [
              { key: 'nov-2026', label: 'Nov 2026 (quick estimate)', color: 'ink', file: IIP, where: { base: '2022-23', period: '2026-11' } },
              { key: 'oct-2026', label: 'Oct 2026 (final)', color: 'other', file: IIP, where: { base: '2022-23', period: '2026-10' } },
            ],
            order: ['General', 'Manufacturing', 'Electricity & Gas Supply', 'Mining & Quarrying'],
            labels: {
              General: 'All industry (general index)',
              Manufacturing: 'Manufacturing',
              'Electricity & Gas Supply': 'Electricity and gas',
              'Mining & Quarrying': 'Mining and quarrying',
            },
            know: [
              'Each bar compares a month with the same month a year earlier, on base 2022-23.',
              'November 2026 is a quick estimate and will be revised with the December release. October 2026 is final.',
              'The new base, 2022-23, gives valid growth rates from April 2024. Older months are on base 2011-12.',
            ],
            processing: [
              'Fetch the sector indices and growth rates for October and November 2026 from the MoSPI eSankhyiki API (getIIPData, base 2022-23).',
              'Check them against the PIB release of 28 Dec 2026.',
              'Show November and October side by side for each sector, with the general index first.',
            ],
            checked: '2026-12-29',
            nextRelease: IIP_NEXT,
          },
        },
      ],
    },
    {
      title: 'How many people work in factories and unincorporated firms?',
      lede: 'The factory survey covers FY 2024-25. The survey of unincorporated firms covers January to December 2025. Both count unpaid workers, but their different periods and methods rule out a combined total.',
      blocks: [
        { text: 'The registered factory workforce grew from {{11327485 crore 2}} in FY 2008-09 to {{20996913 crore 2}} in FY 2024-25. That year, factories reported gross value added of {{₹26941980600000 lakh-crore 2}} at current prices.' },
        {
          chart: {
            kind: 'line',
            slug: 'factory-jobs-and-gva',
            checked: '2026-11-25',
            title: 'Factory jobs and value added in India, 2008-09 to 2024-25',
            subtitle: 'Persons engaged and gross value added (GVA) in registered factories, Annual Survey of Industries. GVA at current prices.',
            punches: { office: 'MoSPI', unit: 'crore · ₹ lakh crore', period: '2024-25' },
            status: ['Survey estimate'],
            note: 'GVA is not adjusted for inflation. Factories in operation are in the table.',
            tableCopy: { note: '', unit: 'counts · ₹ lakh crore' },
            sources: [ASI_SUMMARY, ASI_API],
            series: [
              {
                key: 'persons',
                label: 'India',
                color: 'ink',
                file: ASI_INDIA,
                where: { indicator: 'persons-engaged' },
                format: { scale: 'crore', decimals: 2 },
              },
              {
                key: 'gva',
                label: 'India',
                color: 'ink',
                file: ASI_INDIA,
                where: { indicator: 'gva' },
                format: { unit: '₹', multiply: 1e-7, suffix: ' lakh crore', decimals: 2 },
              },
              {
                key: 'factories',
                label: 'Factories in operation',
                color: 'slate',
                hidden: true,
                file: ASI_INDIA,
                where: { indicator: 'factories-in-operation' },
                format: { scale: 'lakh', decimals: 2 },
              },
            ],
            panels: [
              { label: 'Persons engaged, crore', tableLabel: 'Persons engaged', series: ['persons'], own: true },
              { label: 'Gross value added, ₹ lakh crore', tableLabel: 'Gross value added', series: ['gva'], own: true },
            ],
            know: [
              'The Annual Survey of Industries (ASI) covers registered factories: 10 or more workers with power, or 20 or more without power, under sections 2m(i) and 2m(ii) of the Factories Act, 1948. It also covers registered bidi and cigar units.',
              'Persons engaged are all the people a factory engages, paid or not: workers, supervisors, managers, office staff and working owners.',
              'GVA is the value of output minus inputs, at current prices. It is not adjusted for inflation.',
              'Small unincorporated firms are not in the ASI. The Annual Survey of Unincorporated Sector Enterprises (ASUSE) counts them. Do not add the two together: they are different surveys with different periods and methods.',
              'Since ASI 2014-15, units with 100 or more employees that are on a state business register are also in scope.',
              'Sixteen states raised the factory threshold to 20 workers with power and 40 without: Maharashtra and Rajasthan from 2015-16, Goa from 2022-23, ten states from 2023-24, and Bihar, Himachal Pradesh and Jharkhand from 2024-25.',
              'Each factory reports for its accounting year that ends within the financial year. MoSPI does not mark any year as provisional.',
            ],
            processing: [
              'Read factories in operation, persons engaged and GVA for 2020-21 to 2024-25 from Statement 3A of the ASI 2024-25 Summary Results.',
              'Fetch the same three values for 2008-09 to 2019-20 from the MoSPI eSankhyiki API (NIC 2008, all industries, all India).',
              'Check the API against Statement 3A of the 2023-24 and 2024-25 editions. Every value agrees except 2023-24 GVA, where the API is ₹1 lakh higher. Use the Statement.',
              'Show GVA in lakh crore. MoSPI publishes it in ₹ lakh.',
            ],
            nextRelease: 'not announced',
          },
        },
        { text: 'Tamil Nadu accounted for 14.99% of India’s registered factory workforce in FY 2024-25, with {{3147520 lakh 2}} people. Maharashtra had {{2747179 lakh 2}} and Gujarat {{2726813 lakh 2}}.' },
        {
          chart: {
            kind: 'states',
            slug: 'factory-jobs-by-state',
            checked: '2026-11-25',
            title: 'Factory jobs by state and UT, 2024-25',
            subtitle: 'Persons engaged in registered factories, Annual Survey of Industries. Larger circles show more people on the map.',
            tableCopy: { subtitle: 'Persons engaged in registered factories, Annual Survey of Industries.' },
            punches: { office: 'MoSPI', unit: 'persons', period: '2024-25' },
            status: ['Survey estimate'],
            note: 'MoSPI gives no separate estimate for Lakshadweep. Its factories are in the India total.',
            sources: [ASI_SUMMARY],
            format: { scale: 'none', decimals: 0 },
            data: { file: 'economy/asi-by-state-2024-25.csv', where: { indicator: 'persons-engaged' } },
            total: true,
            open: 'map',
            scale: 'seq',
            short: 'Factory jobs',
            missing: { lakshadweep: 'No separate estimate, because the survey covered fewer than 3 units' },
            know: [
              'Each value is the number of persons engaged in registered factories in the state, from Statement 7A of the ASI 2024-25 Summary Results.',
              'The chart shows the count, not the share of India. The count uses the same unit as the small-firm workers chart, and the state pages compare it with India. The table gives the share from Statement 7B.',
              'Big states have more factory jobs because they have more people. Use the count to see where factories are, not how industrial a state is.',
              'The ASI threshold differs by state: 16 states count factories from 20 workers with power, the rest from 10.',
              'The states add up to 11 fewer persons than the India total. The difference is Lakshadweep, which MoSPI includes only in India.',
            ],
            processing: [
              'Read persons engaged for each state and UT, and India, from Statement 7A of the ASI 2024-25 Summary Results.',
              'Read the share of India for each state from Statement 7B.',
              'Check that the India row equals Statement 3A.',
            ],
            nextRelease: 'not announced',
          },
        },
        { text: 'The survey of unincorporated firms covers manufacturing, trade and other services outside the factory survey. In 2025, Uttar Pradesh had the most workers, at {{18562968 crore 2}}, followed by West Bengal ({{13287026 crore 2}}) and Maharashtra ({{11702261 crore 2}}).' },
        {
          chart: {
            kind: 'states',
            slug: 'small-firm-workers-by-state',
            checked: '2026-11-25',
            title: 'Workers in small firms by state and UT, 2025',
            subtitle: 'Workers in unincorporated non-farm establishments, January to December 2025. Larger circles show more workers on the map.',
            tableCopy: { subtitle: 'Workers in unincorporated non-farm establishments, January to December 2025.' },
            punches: { office: 'MoSPI', unit: 'workers', period: '2025' },
            status: ['Survey estimate'],
            note: 'Manufacturing, trade and other services. Construction and farming are not covered.',
            sources: [ASUSE_REPORT, ASUSE_API],
            format: { scale: 'none', decimals: 0 },
            data: { file: 'economy/asuse-by-state-2025.csv', where: { indicator: 'workers' } },
            total: true,
            open: 'map',
            scale: 'seq',
            short: 'Workers in small firms',
            know: [
              'The Annual Survey of Unincorporated Sector Enterprises (ASUSE) covers non-farm establishments that are not companies: proprietors, partnerships, co-operatives, trusts and self-help groups, in manufacturing, trade and other services.',
              'It leaves out construction, companies and LLPs, and factories that the ASI covers. Do not add these workers to factory jobs in the ASI.',
              'A worker is anyone who works in the establishment, paid or not: owners, family helpers, hired workers and apprentices, full time or part time.',
              'These are survey estimates from a sample of 6,70,289 establishments.',
              'Some villages in the Andaman and Nicobar Islands that are hard to reach were not surveyed.',
            ],
            processing: [
              'Fetch the number of workers for each state and UT in 2025 (indicator 27, all activities, all establishments, rural and urban, all genders) from the MoSPI eSankhyiki API.',
              'Check every state and India against column 10 of Table 26 in the ASUSE 2025 report. All 37 rows agree.',
            ],
            nextRelease: 'not announced',
          },
        },
        { text: 'Across India, the survey estimated {{79246545 crore 2}} establishments and {{128051841 crore 2}} workers in 2025. The estimates for October 2021 to September 2022 were {{59702678 crore 2}} establishments and {{97887906 crore 2}} workers.' },
        {
          chart: {
            kind: 'line',
            slug: 'small-firms-india',
            checked: '2026-11-25',
            title: 'Small firms and their workers in India, 2021-22 to 2025',
            subtitle: 'Unincorporated non-farm establishments and their workers, by ASUSE round.',
            punches: { office: 'MoSPI', unit: 'crore', period: '2025' },
            status: ['Survey estimate', 'Method break'],
            note: 'The first three rounds ran October to September. The 2025 round ran January to December, so its dots are not joined to the lines.',
            tableCopy: { unit: 'counts', note: 'The first three rounds ran October to September. The 2025 round ran January to December.' },
            sources: [ASUSE_API, ASUSE_PRESS_NOTE],
            format: { scale: 'crore', decimals: 2 },
            joined: true,
            series: [
              { key: 'workers', label: 'Workers, Oct to Sep rounds', color: 'ink', file: ASUSE_ROUNDS, x: 'reference_period', xLabel: 'period', where: { indicator: 'workers', period: ASUSE_OCT_SEP } },
              { key: 'workers-2025', label: 'Workers, Jan to Dec 2025', color: 'ink', file: ASUSE_ROUNDS, x: 'reference_period', xLabel: 'period', where: { indicator: 'workers', period: '2025' } },
              { key: 'establishments', label: 'Establishments, Oct to Sep rounds', color: 's2', file: ASUSE_ROUNDS, x: 'reference_period', xLabel: 'period', where: { indicator: 'establishments', period: ASUSE_OCT_SEP } },
              { key: 'establishments-2025', label: 'Establishments, Jan to Dec 2025', color: 's2', file: ASUSE_ROUNDS, x: 'reference_period', xLabel: 'period', where: { indicator: 'establishments', period: '2025' } },
            ],
            y: { min: 0, max: 14e7, step: 2e7 },
            breaks: [{ x: '2025-01/2025-12', before: 'Oct to Sep', label: 'Jan to Dec' }],
            know: [
              'ASUSE 2021-22, 2022-23 and 2023-24 each covered October to September. ASUSE 2025 covered January to December 2025. MoSPI compares 2025 with 2023-24, but the periods differ, so we mark a break.',
              'ASUSE 2025 used a new sample design, with districts as strata and about 1.5 times the sample of the round before.',
              'The rounds cover the same activities: manufacturing, trade and other services, without construction.',
              'These firms are not in the Annual Survey of Industries. Do not add their workers to factory jobs.',
            ],
            processing: [
              'Fetch establishments (indicator 2) and workers (indicator 27) for India from the MoSPI eSankhyiki API, for all four rounds.',
              'Check 2022-23, 2023-24 and 2025 against Table 1 of the ASUSE 2025 press note, which gives the counts in hundreds. All six agree.',
              'Plot each round at its own survey period, and keep the 2025 round apart.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How much did the central government spend beyond its receipts?',
      lede: 'In FY 2024-25 the central government spent {{₹46528670000000 lakh-crore 2}}. Tax receipts after the states’ share came to {{₹25000390000000 lakh-crore 2}}. Borrowing and other liabilities covered the fiscal deficit of {{₹15744310000000 lakh-crore 2}}.',
      blocks: [
        {
          text: 'Interest payments of {{₹11155750000000 lakh-crore 2}} exceeded spending on defence excluding pensions ({{₹4507330000000 lakh-crore 2}}) and subsidies ({{₹4226060000000 lakh-crore 2}}) combined.',
        },
        {
          chart: {
            kind: 'sankey',
            slug: 'central-government-money',
            checked: '2026-11-27',
            title: 'How India’s central government funded its spending, 2024-25',
            subtitle: 'Receipts and borrowing flow into a single fund. Amounts are at current prices.',
            tableCopy: { unit: '₹ crore' },
            punches: { office: 'RBI', unit: '₹', period: '2024-25' },
            note: 'Other revenue spending includes defence pensions.',
            sources: [RBI_T86_89],
            format: { unit: '₹', multiply: 1e7, scale: 'lakh crore', decimals: 2 },
            data: { file: 'economy/central-government-flows.csv', where: { period: '2024-25' } },
            from: 'from',
            to: 'to',
            tolerance: 2,
            colors: {
              'Direct taxes': 's2',
              'Indirect taxes, with GST': 's5',
              'Non-tax revenue': 's4',
              'Loan recoveries and disinvestment': 's6',
              'Borrowing and other liabilities': 's8',
            },
            know: [
              'The government pays from one fund. The chart puts every receipt into one pool and pays every head out of it, so no band says that a tax pays for a head.',
              'Taxes are net: the states\' share of central taxes is already taken out.',
              'Borrowing and other liabilities is the gross fiscal deficit: total spending less revenue receipts, loan recoveries and disinvestment. It covers market loans, small savings, provident funds and other liabilities, and a small draw on cash.',
              'Other revenue spending is all revenue spending other than interest, subsidies and defence: for example pensions, pay, and grants to states. Other capital outlay is capital outlay other than defence.',
              'Defence spending leaves out defence pensions and the civil spending of the Ministry of Defence (RBI note).',
              'The two sides add up to ₹46.53 lakh crore. The published total spending is ₹1 crore less, from rounding.',
              'The figures for 2024-25 are accounts. Later years in the data file are revised and budget estimates, which change.',
            ],
            processing: [
              'Read Tables 86, 87, 88 and 89 of the RBI Handbook of Statistics on Indian Economy 2025-26, the row for 2024-25.',
              'Into the pool: direct taxes and indirect taxes (Table 87), non-tax revenue (Table 87), loan recoveries and disinvestment (Table 88, added together, derived), and the gross fiscal deficit (Table 86).',
              'Out of the pool: interest and subsidies (Table 89), defence revenue and capital added (derived), other revenue spending and other capital outlay as the rest of each account (derived), and loans and advances (Table 89).',
              'Check that the flows in equal the flows out, and that both equal total spending in Table 89 within ₹2 crore. pipeline/economy/build_central_flows.py stops if any check fails.',
              'The data file holds ₹ crore, as published. The chart shows the same values in ₹ lakh crore.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How many rupees does a US dollar cost?',
      lede: 'A dollar cost ₹88.31 on average in FY 2025-26 and ₹94.65 at the end of March 2026. The estimated average for the calendar year 1950 was ₹4.76.',
      blocks: [
        { text: 'A lower daily rate means a stronger rupee. A dollar cost ₹93.3745 on 28 December 2026, up from ₹92.8311 on 24 December. This was the weakest rupee since 17 November (₹93.5703). On 16 December, at ₹91.9857 per dollar, the rupee was at its strongest since 11 March (₹91.9257).' },
        {
          periods: [
            {
              label: '2026, daily',
              short: 'Daily',
              chart: {
                kind: 'line',
                slug: 'usd-inr-daily',
                title: 'The rupee in 2026, day by day',
                subtitle: 'FBIL reference rate on each working day. A higher line means a weaker rupee.',
                tableCopy: { subtitle: 'FBIL reference rate on each working day. A higher rate means a weaker rupee.' },
                punches: { office: 'FBIL', unit: '₹ per US$', period: '28 DEC 2026' },
                sources: [FBIL_ARCHIVE, RBI_HOME],
                format: { unit: '₹', decimals: 2 },
                series: [
                  { key: 'fbil', label: 'FBIL reference rate', color: 'ink', file: 'economy/usd-inr-daily-2026.csv', x: 'date' },
                ],
                y: { min: 88, max: 98, step: 2 },
                callouts: [
                  { series: 'fbil', x: '2026-01-01' },
                  { series: 'fbil', x: '2026-05-20' },
                ],
                know: [
                  'The FBIL reference rate is the benchmark rate for the rupee against the US dollar, set by Financial Benchmarks India each working day.',
                  'The RBI home page confirms the rate for 15 December 2026, as at 1:00 pm.',
                  'Weekends and market holidays have no rate.',
                ],
                processing: [
                  'Read the US dollar rate for each working day from 1 January to 28 December 2026 in the RBI Reference Rate Archive (source FBIL). pipeline/refresh/refresh.py reads the archive each weekday.',
                  'Check 15 December 2026 against the "Current Rates" box on the RBI home page, and 14 to 28 December 2026 against a second read of the archive on 29 December 2026.',
                  "Keep the publisher's four decimals in the data. Days with no rate have no row.",
                ],
                checked: '2026-12-29',
                nextRelease: '2026-12-29 (estimated)',
              },
            },

            {
              label: 'Since 1998, monthly',
              short: 'Monthly',
              chart: {
                kind: 'line',
                slug: 'usd-inr-monthly',
                title: 'The rupee since 1998, month by month',
                subtitle: 'Monthly average of the daily reference rate. A higher line means a weaker rupee.',
                tableCopy: { subtitle: 'Monthly average of the daily reference rate. A higher rate means a weaker rupee.' },
                punches: { office: 'RBI', unit: '₹ per US$', period: 'DEC 2026' },
                status: ['Provisional'],
                note: 'December 2026 covers 1 to 28 December and can change. February 2021 averages only 8 days.',
                sources: [RBI_ARCHIVE_LONG, FBIL_RATES, FBIL_ARCHIVE],
                format: { unit: '₹', decimals: 2 },
                series: [{ key: 'monthly', label: 'Rupees per US dollar', color: 'ink', file: 'economy/usd-inr-monthly.csv' }],
                y: { min: 0, max: 100, step: 20 },
                callouts: [
                  { series: 'monthly', x: '1998-09' },
                  { series: 'monthly', x: '2008-01' },
                  { series: 'monthly', x: '2026-07' },
                ],
                know: [
                  'Each value is the average of the reference rates for the working days of that month.',
                  'The rupee was strongest in January 2008, at an average of ₹39.37 per dollar, and weakest in July 2026, at ₹95.82.',
                  'RBI set the reference rate until 9 July 2018. Financial Benchmarks India (FBIL) has set it since 10 July 2018.',
                  'FBIL gives no rate for 1 to 15 February 2021 or for 19 February 2021, so that month averages 8 days.',
                ],
                processing: [
                  'Read the US dollar rate for each working day from 25 August 1998 to 24 July 2018 in the RBI Reference Rate Archive.',
                  "Read the FBIL rate for each working day from 10 July 2018 to 31 December 2025 from fbil.org.in. For 2026, use the daily chart's series.",
                  'Take RBI rates to 9 July 2018 and FBIL rates after. Average the days of each month. Start in September 1998, the first full month.',
                  'Check the financial-year average of the daily rates, 1999-00 to 2025-26, against RBI Handbook Table 133. All are within ₹0.08.',
                ],
                checked: '2026-12-29',
                nextRelease: '2026-12-29 (estimated)',
              },
            },
            {
              label: 'Since 1950, yearly',
              short: 'Yearly',
              chart: {
                kind: 'line',
                slug: 'usd-inr-annual',
                title: 'Rupees per US dollar, yearly average, 1950 to 2025-26',
                seoTitle: 'USD to INR exchange rate, 1950 to 2025-26',
                seoDescription: '₹88.31 per US dollar in 2025-26, up from ₹4.76 in 1950. Yearly USD to INR exchange rate table from 1950 to 2025-26 (IMF and RBI official series).',
                subtitle: 'IMF calendar years to 1969. RBI financial years from 1970-71.',
                punches: { office: 'RBI · IMF', unit: '₹ per US$', period: '2025-26' },
                status: ['Method break'],
                note: 'The dashed line shows IMF estimates.',
                tableCopy: { note: '' },
                sources: [RBI_TABLE_133, RBI_TABLE_133_2002, IMF_IFS],
                format: { unit: '₹', decimals: 2 },
                series: [
                  {
                    key: 'average',
                    label: 'RBI average',
                    color: 'ink',
                    file: USD_ANNUAL,
                    // The 2002 table gives 1970-71 to 1985-86, the 2026 table the rest; they agree on every shared year.
                    where: { measure: 'financial-year average', source_kind: 'official', source: ['RBI Handbook Table 133 (2002)', 'RBI Handbook Table 133 (2026)'] },
                  },
                  {
                    key: 'imf',
                    label: 'IMF estimate',
                    color: 'slate',
                    dash: true,
                    file: USD_ANNUAL,
                    where: { measure: 'calendar-year average', source_kind: 'international estimate' },
                  },
                ],
                y: { min: 0, max: 100, step: 20 },
                breaks: [{ x: '1970-71', before: ' ', label: 'Financial years' }],
                markers: [{ x: '1966', label: '1966 deval.' }],
                callouts: [
                  { series: 'imf', x: '1950', label: 'After 1949 devaluation' },
                  { series: 'average', x: '1991-92', label: '1991 rate reform' },
                ],
                know: [
                  'The IMF averages use January to December. The RBI averages use April to March.',
                  'India devalued the rupee in September 1949. In June 1966 the official rate rose from ₹4.76 to ₹7.50 per US dollar.',
                  'India pegged the rupee to sterling before 1971.',
                  'India devalued the rupee in July 1991. A dual exchange rate began in March 1992. India adopted a single market rate in 1993.',
                  'RBI uses official rates to 1991-92, FEDAI indicative rates from 1992-93, RBI reference rates from May 2012, and FBIL rates from 10 July 2018.',
                  'Table 133 also gives the rate at the end of March 2026. It was ₹94.65.',
                ],
                processing: [
                  'Read IMF calendar-year averages for 1950 to 1969 from International Financial Statistics via DBnomics.',
                  'Read RBI financial-year averages for 1970-71 to 1985-86 from the 2002 Table 133. Use the 2026 Table 133 from 1986-87.',
                  'Compare the financial-year rates where the RBI tables overlap. Compare the IMF rates with the RBI calendar-year tables.',
                  'Keep end-of-year rates from the 2026 Table 133 in the data file.',
                ],
                nextRelease: 'not announced',
              },
            },
          ],
        },
      ],
    },
    {
      title: 'Which systems handle the most payments and move the most money?',
      lede: 'In October 2026 the Unified Payments Interface (UPI) handled {{25466692000 crore 2}} domestic payments worth {{₹31529290000000 lakh-crore 2}}. The monthly figures start in June 2020 with {{1336931000 crore 2}} payments worth {{₹2618350000000 lakh-crore 2}}. The comparison uses October 2020 as its starting point.',
      blocks: [
        {
          chart: {
            kind: 'line',
            slug: 'upi-transactions',
            editorial: { form: 'payments', reason: 'Index both series to the same month and keep rupee amounts for context.' },
            checked: '2026-11-25',
            title: 'UPI payments in India, June 2020 to October 2026',
            subtitle: 'Number and value of Unified Payments Interface (UPI) transactions each month, all India. Value at current prices.',
            tableCopy: { unit: 'payments · ₹ lakh crore', subtitle: 'Monthly domestic UPI payments at current prices, June 2020 to October 2026.' },
            punches: { office: 'RBI', unit: 'crore · ₹ lakh crore', period: 'OCT 2026' },
            status: ['Provisional'],
            note: 'Value is not adjusted for inflation.',
            sources: [RBI_PSI],
            series: [
              { key: 'volume', label: 'UPI', color: 'ink', file: PSI_MONTHLY, where: { item: 'upi', measure: 'volume' }, format: LAKH_COUNT },
              { key: 'value', label: 'UPI', color: 'ink', file: PSI_MONTHLY, where: { item: 'upi', measure: 'value' }, format: CRORE_VALUE },
            ],
            panels: [
              { label: 'Number of payments, crore', tableLabel: 'Payments', series: ['volume'], own: true },
              { label: 'Value of payments, ₹ lakh crore', tableLabel: 'Total value', series: ['value'], own: true },
            ],
            know: [
              'UPI lets a person pay from a bank account by phone, to a mobile number, a UPI ID or a QR code.',
              'The number is the count of transactions in the month. The value is their rupee amount, at current prices.',
              'RBI counts only domestic financial transactions. It marks every Payment System Indicators release as provisional.',
              'The RBI archive of these releases starts with June 2021. Each release also prints the same month a year earlier, so the series starts in June 2020.',
            ],
            processing: [
              ...PSI_PROCESSING,
              'Check UPI volume for October 2026 and UPI value for October 2025 against the October 2026 release.',
              'Show the number in crore and the value in ₹ lakh crore. RBI publishes lakh transactions and ₹ crore.',
            ],
            nextRelease: 'not announced',
          },
        },
        { text: 'Among the six systems compared, UPI handled the most domestic payments in FY 2025-26: {{241616886000 crore 0}}. RTGS, the system for large transfers, moved the most money: {{₹2273726480000000 lakh-crore 1}}.' },
        {
          chart: {
            kind: 'bars',
            slug: 'digital-payments-by-system',
            checked: '2026-11-25',
            title: 'Digital payments by system, India, 2020-21 and 2025-26',
            subtitle: 'Domestic payment counts and values at current prices, April to March.',
            punches: { office: 'RBI', unit: 'crore · ₹ lakh crore', period: '2025-26' },
            status: ['Provisional'],
            note: 'Each panel has its own scale.',
            tableCopy: { unit: 'payments · ₹ lakh crore', note: '' },
            sources: [RBI_PSI],
            by: 'item',
            rowHead: 'Payment system',
            order: SYSTEMS,
            labels: {
              upi: 'UPI',
              neft: 'NEFT',
              imps: 'IMPS',
              rtgs: 'RTGS',
              'credit-cards': 'Credit cards',
              'debit-cards': 'Debit cards',
            },
            series: [
              { key: 'volume-2020-21', label: '2020-21', color: 'other', file: PSI_ANNUAL, where: { item: SYSTEMS, measure: 'volume', period: '2020-21' }, format: { ...LAKH_COUNT, decimals: 0 } },
              { key: 'volume-2025-26', label: '2025-26', color: 'ink', file: PSI_ANNUAL, where: { item: SYSTEMS, measure: 'volume', period: '2025-26' }, format: { ...LAKH_COUNT, decimals: 0 } },
              { key: 'value-2020-21', label: '2020-21', color: 'other', file: PSI_ANNUAL, where: { item: SYSTEMS, measure: 'value', period: '2020-21' }, format: { ...CRORE_VALUE, decimals: 1 } },
              { key: 'value-2025-26', label: '2025-26', color: 'ink', file: PSI_ANNUAL, where: { item: SYSTEMS, measure: 'value', period: '2025-26' }, format: { ...CRORE_VALUE, decimals: 1 } },
            ],
            panels: [
              { label: 'Number of payments, crore', tableLabel: 'Payments', series: ['volume-2020-21', 'volume-2025-26'], own: true },
              { label: 'Value of payments, ₹ lakh crore', tableLabel: 'Value', series: ['value-2020-21', 'value-2025-26'], own: true },
            ],
            know: [
              'UPI and IMPS are instant transfers between bank accounts. NEFT settles transfers in batches through the day. RTGS settles each transfer at once, one by one, and carries large sums.',
              'Card payments cover cards issued by scheduled commercial banks (without regional rural banks) and payments banks.',
              'The financial year runs April to March. RBI marks every Payment System Indicators release as provisional.',
              'RBI counts only domestic financial transactions.',
            ],
            processing: [
              ...PSI_PROCESSING,
              'Check UPI volume and RTGS value for 2025-26 against the October 2026 release.',
              'Show the number in crore and the value in ₹ lakh crore. RBI publishes lakh transactions and ₹ crore.',
            ],
            nextRelease: 'not announced',
          },
        },
        { text: 'Monthly domestic credit card payments rose from {{124855000 crore 2}} in June 2020 to {{683320000 crore 2}} in October 2026. Debit card payments fell from {{300234000 crore 2}} to {{105041000 crore 2}} over the same period.' },
        {
          chart: {
            kind: 'line',
            slug: 'card-payments',
            checked: '2026-11-25',
            title: 'Credit and debit card payments in India, June 2020 to October 2026',
            subtitle: 'Number and value of credit and debit card payments each month, all India. Value at current prices.',
            tableCopy: { unit: 'payments · ₹ lakh crore' },
            punches: { office: 'RBI', unit: 'crore · ₹ lakh crore', period: 'OCT 2026' },
            status: ['Provisional'],
            note: 'Cash withdrawals at ATMs are not payments and are not included.',
            sources: [RBI_PSI],
            series: [
              { key: 'credit-volume', label: 'Credit cards', color: 's1', file: PSI_MONTHLY, where: { item: 'credit-cards', measure: 'volume' }, format: LAKH_COUNT },
              { key: 'debit-volume', label: 'Debit cards', color: 's2', file: PSI_MONTHLY, where: { item: 'debit-cards', measure: 'volume' }, format: LAKH_COUNT },
              { key: 'credit-value', label: 'Credit cards', color: 's1', file: PSI_MONTHLY, where: { item: 'credit-cards', measure: 'value' }, format: CRORE_VALUE },
              { key: 'debit-value', label: 'Debit cards', color: 's2', file: PSI_MONTHLY, where: { item: 'debit-cards', measure: 'value' }, format: CRORE_VALUE },
            ],
            panels: [
              { label: 'Number of payments, crore', tableLabel: 'Payments', series: ['credit-volume', 'debit-volume'], own: true },
              { label: 'Value of payments, ₹ lakh crore', tableLabel: 'Value', series: ['credit-value', 'debit-value'], own: true },
            ],
            know: [
              'Each line adds payments at a point of sale (PoS) terminal and other card payments. RBI prints the two parts separately for each card type.',
              'The data cover cards issued by scheduled commercial banks (without regional rural banks) and payments banks.',
              'RBI says card data from November 2019 may not compare with earlier months. This series starts in June 2020, after that change.',
              'RBI revised some card values in later releases, by up to 3.01%. The chart uses the latest print.',
            ],
            processing: [
              ...PSI_PROCESSING,
              'Check credit card and debit card volume for October 2026 against the October 2026 release.',
              'Show the number in crore and the value in ₹ lakh crore. RBI publishes lakh transactions and ₹ crore.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How does India’s output per person compare with other countries?',
      lede: 'At equal purchasing power, India’s GDP per person rose from 2,140 international dollars in 1990 to 10,039 in 2025. China’s was 25,067 in 2025 and the world average was 21,914. These figures compare output, not the income households receive.',
      blocks: [
        {
          chart: comparison({
            slug: 'gdp-per-person-comparison',
            file: 'wdi-gdp-per-person-ppp.csv',
            title: 'GDP per person at purchasing power parity, India and other countries, 1990 and 2025',
            subtitle: 'GDP per person in constant 2021 international dollars, seven countries and the world.',
            unit: 'intl $, 2021 prices',
            latest: '2025',
            format: { decimals: 0, suffix: ' intl $' },
            sources: [WDI.gdp],
            know: [
              'GDP per person is the value of the goods and services an economy produces in a year, divided by its population.',
              'An international dollar buys as much in each country as a US dollar buys in the United States. WDI converts each currency with purchasing power parities (PPPs) from the 2021 round of the International Comparison Program, and removes inflation.',
              'WDI carries the 2021 PPPs forward to later years and the 2011 PPPs back to earlier years.',
              'MoSPI publishes no figure at PPP, so no Indian figure compares directly. The income per person chart by state on this page is in rupees at current prices.',
            ],
            processing: ['Show each value to the nearest international dollar.', 'Rank the rows by the 2025 value.'],
          }),
        },
      ],
    },
  ],
  // LATER: the About band's side line ("How each economy figure is made, where it breaks, and what is missing.") has no field.
  about: {
    publisher: [
      ['NSO, MoSPI', "MoSPI's National Statistics Office. Publishes the national and state accounts, the Index of Industrial Production (IIP), the Annual Survey of Industries (ASI) and the Annual Survey of Unincorporated Sector Enterprises (ASUSE)."],
      ['RBI', 'Publishes exchange rate tables and the monthly Payment System Indicators.'],
      ['FBIL', 'Financial Benchmarks India. Sets the daily reference rate.'],
      WDI_ABOUT,
    ],
    frequency: [
      ['GDP', 'Quarterly. Latest 30 November 2026.'],
      ['IIP', 'Monthly. December 2026 is due on 28 January 2027.'],
      ['State accounts', 'As states report.'],
      ['ASI and ASUSE', 'Yearly.'],
      ['RBI Handbook', 'Yearly.'],
      ['RBI Payment System Indicators', 'Monthly. No release date stated.'],
      ['FBIL rate', 'Each working day.'],
    ],
    revisions: [
      ['GDP', 'MoSPI revised 2022-23 to 2025-26 on 31 August 2026. This page uses the new rates, not the older RBI Handbook rates. 2025-26 is a Provisional Estimate.'],
      ['IIP', 'MoSPI revises each quick estimate the next month.'],
      ['Payments', 'RBI marks all payment data as provisional and revises some earlier months, so we use the latest print.'],
    ],
    breaks: [
      'GDP moved to base 2022-23 on 27 February 2026.',
      'State accounts stay on base 2011-12.',
      'IIP growth on base 2022-23 starts in April 2024.',
      'We derive sector shares, and annual growth before 2023-24.',
      'ASUSE moved from October-to-September rounds to calendar-year rounds in 2025.',
    ],
    coverage: [
      ['GDP, GVA, IIP, exchange rate', 'All India.'],
      ['States, 2024-25', 'Income per person covers 32 of 36 states and UTs. GSDP growth covers 30.'],
      ['Jammu and Kashmir', 'Excludes Ladakh from 2019-20.'],
      ['ASI', 'Registered factories.'],
      ['ASUSE', 'Small unincorporated firms outside farming and construction.'],
      ['Payments', 'All India only. Counts domestic transactions.'],
    ],
    missing: [
      'MoSPI has no 2024-25 income per person for four states and UTs, and no GSDP growth for six.',
      'MoSPI has no IIP rate for April 2021, and no ASI estimate for Lakshadweep.',
      'Monthly payment data start in June 2020. The RBI archive starts with the June 2021 release, which also prints June 2020.',
      'The RBI allows accurate reproduction without modification, with acknowledgement.',
      'MoSPI states no reuse licence.',
    ],
  },
  sources: [GDP_PRESS_NOTE, ESANKHYIKI, IIP_RELEASE, ASI_SUMMARY, ASUSE_REPORT, RBI_HANDBOOK, RBI_TABLE_133_2002, IMF_IFS, FBIL_ARCHIVE, RBI_HOME, RBI_PSI, WDI.gdp],
  related: [
    { label: 'Prices: Consumer price inflation since 2012', href: '/charts/cpi-inflation/' },
    { label: 'Prices: RBI repo rate since 2001', href: '/charts/repo-rate/' },
    { label: 'Jobs: Unemployment rate by state', href: '/charts/unemployment-by-state/' },
    { label: 'States: Tamil Nadu profile', href: '/states/tamil-nadu/' },
    { label: 'How we check: derived values', href: '/how-we-check/#hallmark' },
  ],
}

export default topic
