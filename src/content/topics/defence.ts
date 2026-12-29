import type { Licence, Source, Topic } from '../types'
import { WDI, WDI_ABOUT, WDI_UPDATED, comparison } from '../international'
import { annualComparison } from '~/lib/charts/chronology'

// Data: research/data/defence (README) and research/data/international (the WDI comparison).
// tests/unit/prose.test.ts checks every number in the prose.
//
// Council decisions (docs/design-direction.md, "Defence"): the RBI series, which leaves out
// defence pensions, is the only long series of spending. The PIB budget split, which counts
// pensions, stands alone in its own chart. Never join the two. Print PIB's figures only, not its
// words such as "record" or "skyrocket".
//
// SIPRI data: shown with SIPRI's permission of 2 Dec 2026, which forbids any download of the data
// (research/licensed/README.md). Each SIPRI chart carries a `licence`, so it has no CSV.

// ---------------------------------------------------------------- Sources

const T89: Source = {
  publisher: 'RBI',
  release: 'Handbook of Statistics on Indian Economy 2025-26, Table 89: Major Heads of Expenditure of the Central Government',
  released: '2026-07-31',
  url: 'https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=23914',
}

const PIB_MOD = (id: string, release: string, released: string, capture: string): Source => ({
  publisher: 'PIB for the Ministry of Defence',
  release,
  released,
  url: `https://web.archive.org/web/${capture}/https://www.pib.gov.in/PressReleasePage.aspx?PRID=${id}`,
})

const EXPORTS_2023 = PIB_MOD('1912885', 'Press release 1912885 on defence exports, 2016-17 to 2022-23', '2023-04-01', '20250718200616')
const EXPORTS_2025 = PIB_MOD('2117348', 'Press release 2117348 on defence exports in 2024-25', '2025-04-01', '20261127053745')
const EXPORTS_2026 = PIB_MOD('2248124', 'Press release 2248124 on defence exports in 2025-26', '2026-04-02', '20261127054446')

const BUDGET_2026: Source = {
  publisher: 'PIB for the Ministry of Defence',
  release: 'Backgrounder: Defence in Union Budget 2026-27',
  released: '2026-02-03',
  url: 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/feb/doc202623778301.pdf',
}

const CAPITAL_SCOPE: Source = {
  publisher: 'Ministry of Finance',
  release: 'Union Budget 2026-27, Expenditure Profile, page 206, head 4076, Demands 21 and 30',
  released: '2026-02-01',
  url: 'https://www.indiabudget.gov.in/doc/eb/vol1.pdf',
}

const SIPRI_TERMS = 'https://www.sipri.org/about/terms-and-conditions'

const SIPRI_MILEX: Source = {
  publisher: 'SIPRI',
  release: 'SIPRI Military Expenditure Database, through World Bank WDI: Military expenditure (% of GDP) (MS.MIL.XPND.GD.ZS)',
  released: WDI_UPDATED,
  url: 'https://doi.org/10.55163/CQGC9685',
}

const SIPRI_ARMS: Source = {
  publisher: 'SIPRI',
  release: 'SIPRI Arms Transfers Database, through World Bank WDI: Arms imports and Arms exports (SIPRI trend indicator values) (MS.MIL.MPRT.KD, MS.MIL.XPRT.KD)',
  released: WDI_UPDATED,
  url: 'https://doi.org/10.55163/SAFC1241',
}

const MILEX_LICENCE: Licence = {
  credit: 'Information from the Stockholm International Peace Research Institute (SIPRI) Military Expenditure Database, https://doi.org/10.55163/CQGC9685.',
  terms: SIPRI_TERMS,
}

const ARMS_LICENCE: Licence = {
  credit: 'Information from the Stockholm International Peace Research Institute (SIPRI) Arms Transfers Database, https://doi.org/10.55163/SAFC1241.',
  terms: SIPRI_TERMS,
}

const SIPRI_KNOW =
  'SIPRI counts spending on the armed forces, including military pensions, and on paramilitary forces it judges trained and equipped for military operations. Its total for India is not the same as the RBI series above, which leaves out pensions.'

// ---------------------------------------------------------------- Data

const SPEND = 'defence/defence-spending-1987-2027.csv'
const EXPORTS = 'defence/defence-exports.csv'
const SPLIT = 'defence/defence-budget-split-2026-27.csv'
const MILEX = 'licensed/sipri-military-spending-share-of-gdp.csv'
const IMPORTS = 'licensed/sipri-arms-imports-india.csv'
const EXPORTS_TIV = 'licensed/sipri-arms-exports-india.csv'
const CHECKED_SIPRI = '2026-12-02'

export const budgetGroups = [
  { color: 'div-1', keys: ['revenue: pay and allowances', 'defence pensions'] },
  { color: 's7', keys: ['capital expenditure', 'revenue: sustenance and operational preparedness'] },
  { color: 'slate', keys: ['civil organisations'] },
] as const

const CHECKED = '2026-11-27'
const LAKH_CRORE = { unit: '₹', multiply: 1e7, scale: 'lakh crore', decimals: 2 } as const
const CRORE = { unit: '₹', multiply: 1e7, scale: 'crore', decimals: 0 } as const

const PENSION_KNOW =
  'The Ministry of Defence budget includes pensions and civil organisations. RBI excludes both, but includes defence capital under the Department of Economic Affairs (Union Budget 2026-27, Expenditure Profile, head 4076, Demand 30).'

const BUDGET_SCOPE = 'Unlike RBI, the ministry includes pensions and civil organisations but excludes ₹9,800 crore of defence capital under Economic Affairs.'

const ESTIMATE_KNOW =
  'The figures for 2025-26 are revised estimates and those for 2026-27 budget estimates. The other years are accounts. The data table names the status of each year.'

const YEAR_KNOW = 'Each year is a financial year, April to March.'

const topic: Topic = {
  slug: 'defence',
  name: 'Defence',
  hindi: 'रक्षा',
  question: 'What does India’s defence budget pay for?',
  standfirst:
    'Defence took about one rupee in ten of central spending in 2024-25. That figure leaves out pensions, which account for more than a fifth of the Ministry of Defence budget for 2026-27.',
  figures: [
    { chart: 'defence-spending', series: 'total', x: '2024-25', label: 'Defence spending, revenue and capital' },
    { chart: 'defence-share-of-spending', series: 'share', x: '2024-25', label: 'Share of central government spending' },
    { chart: 'defence-exports', series: 'all', label: 'Defence exports' },
  ],
  nextRelease: 'Defence exports for 2026-27: April 2027 (estimated)',
  parts: [
    {
      title: 'How has defence spending changed?',
      lede: 'The government spent more rupees on defence in 2024-25 than in 1987-88, but defence took a smaller share of its budget. The accounts end in 2024-25. The next two years are estimates.',
      blocks: [
        {
          chart: {
            kind: 'columns',
            slug: 'defence-spending',
            checked: CHECKED,
            title: 'Defence spending by the central government, 1987-88 to 2026-27',
            subtitle: 'Revenue spending on defence and capital outlay on defence each financial year, ₹ lakh crore at current prices. Defence pensions are not included.',
            tableCopy: { unit: '₹', subtitle: 'Revenue spending and capital outlay at current prices, excluding defence pensions and civil spending.', note: 'Capital includes Economic Affairs spending under Demand 30: ₹31,631 crore in 2025–26 and ₹9,800 crore in 2026–27.' },
            punches: { office: 'RBI', unit: '₹ lakh crore', period: '2026-27 BE' },
            note: '2025-26 is a revised estimate and 2026-27 a budget estimate. Current prices: no allowance for inflation.',
            sources: [T89],
            format: LAKH_CRORE,
            stacked: true,
            series: [
              { key: 'revenue', label: 'Revenue spending: pay, stores, running costs', color: 's5', file: SPEND, where: { measure: 'revenue expenditure: defence' }, note: 'status' },
              { key: 'capital', label: 'Capital outlay: equipment and buildings', color: 's6', file: SPEND, where: { measure: 'capital outlay: defence' }, note: 'status' },
              // Derived: the sum of the two. The figures, the table and the prose; not drawn.
              { key: 'total', label: 'Defence spending', color: 'ink', hidden: true, file: SPEND, where: { measure: 'defence: revenue and capital' }, note: 'status' },
            ],
            know: [
              PENSION_KNOW,
              'Revenue spending covers pay and allowances, stores and the running of the forces. Capital outlay includes equipment, buildings and the Economic Affairs provision for Technology in National Security.',
              ESTIMATE_KNOW,
              'The values are at current prices. Part of the rise since 1987-88 is inflation.',
              YEAR_KNOW,
            ],
            processing: [
              'Read columns 3 (revenue expenditure on defence) and 9 (capital outlay on defence) of RBI Handbook Table 89.',
              'Add the two for each year: the total is a derived value. RBI gives no total for defence.',
              'Check that total revenue and capital expenditure in Table 89 add up to its total expenditure, within ₹1 crore of rounding, for every year. All do.',
              'RBI publishes ₹ crore. Multiply by ten million for rupees. Compare the increase in capital with the increase in revenue plus capital, from the 2024-25 accounts to the 2025-26 revised estimates.',
              'Check head 4076 in the Union Budget 2026-27 Expenditure Profile, page 206. Demand 21 alone rose from ₹159,768 crore to ₹186,454 crore. Demand 30 added another ₹31,631 crore to the revised estimate.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          chart: {
            kind: 'line',
            slug: 'defence-share-of-spending',
            checked: CHECKED,
            title: 'Defence as a share of central government spending, 1987-88 to 2026-27',
            subtitle: 'Revenue spending and capital outlay on defence as a share of total central government expenditure, each financial year.',
            punches: { office: 'RBI', unit: '% of central spending', period: '2026-27 BE' },
            note: 'A derived share: defence spending from Table 89 divided by total expenditure from the same table. Defence pensions are not included.',
            sources: [T89],
            format: { unit: '%', decimals: 2 },
            series: [{ key: 'share', label: 'Defence share of spending', color: 'ink', file: SPEND, where: { measure: 'defence: share of total expenditure' }, note: 'status' }],
            know: [
              PENSION_KNOW,
              'Total expenditure includes interest payments, which take a large and rising share of central spending. A falling defence share can mean that other spending grew faster.',
              'In 2020-21 total expenditure rose by more than a quarter, with pandemic spending, so the defence share fell that year.',
              ESTIMATE_KNOW,
            ],
            processing: [
              'Read columns 3, 9 and 10 of RBI Handbook Table 89.',
              'Divide revenue spending plus capital outlay on defence by total expenditure, and show the result to two decimals. This is a derived value.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'The 2026-27 budget estimates put defence spending at {{₹5945850000000 lakh-crore 2}} on the RBI definition and {{₹7850000000000 lakh-crore 2}} for the Ministry of Defence. The ministry’s budget includes pensions and civil organisations but leaves out defence capital under Economic Affairs.',
        },
        {
          chart: {
            kind: 'bars',
            slug: 'defence-budget-split-2026-27',
            checked: CHECKED,
            title: 'How the Ministry of Defence budget is split, 2026-27',
            subtitle: 'Share of the Ministry of Defence allocation in the Union Budget 2026-27, by head, budget estimate.',
            punches: { office: 'PIB', unit: '% of allocation', period: '2026-27 BE' },
            note: BUDGET_SCOPE,
            sources: [BUDGET_2026],
            format: { unit: '%', decimals: 2 },
            by: 'head',
            rowHead: 'Head',
            labels: {
              'capital expenditure': 'Capital spending',
              'revenue: pay and allowances': 'Pay and allowances',
              'defence pensions': 'Defence pensions',
              'revenue: sustenance and operational preparedness': 'Upkeep and operations',
              'civil organisations': 'Civil organisations',
            },
            colors: Object.fromEntries(budgetGroups.flatMap(({ color, keys }) => keys.map(key => [key, color] as const))),
            series: [{ key: 'share', label: 'Share of allocation', color: 'ink', file: SPLIT, x: 'head', where: { period: '2026-27' } }],
            know: [
              'The Ministry of Defence allocation for 2026-27 is ₹7.85 lakh crore, according to the PIB backgrounder.',
              PENSION_KNOW,
              'Upkeep and operations is revenue spending on "sustenance and operational preparedness": stores, fuel, repairs and running costs.',
              'PIB gives the split as shares only. We print the shares and do not work out rupee values.',
            ],
            processing: [
              'Read the sentence that splits the allocation in the PIB backgrounder "Defence in Union Budget 2026-27" (3 Feb 2026).',
              'Check that the five shares add up to 100. They do.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How much defence equipment does India export?',
      lede: 'Of the {{₹384240000000 crore 0}} in defence exports in 2025-26, state-owned firms sold just over half. Their share of the increase was much larger.',
      blocks: [
        {
          chart: {
            kind: 'columns',
            slug: 'defence-exports',
            checked: CHECKED,
            title: 'Defence exports from India, 2016-17 to 2025-26',
            subtitle: 'Annual value of defence exports at current prices, by public and private exporters where these releases give the split.',
            tableCopy: { unit: '₹', subtitle: 'Annual defence exports at current prices. These PIB releases give a breakdown by exporter from 2023–24.', note: '' },
            punches: { office: 'PIB', unit: '₹ crore', period: '2025-26' },
            note: 'These releases give only totals before 2023–24. Values are not adjusted for inflation.',
            sources: [EXPORTS_2023, EXPORTS_2025, EXPORTS_2026],
            format: CRORE,
            stacked: true,
            series: [
              { key: 'total-only', label: 'All exporters, no split given', color: 'slate', file: EXPORTS, where: { exporter: 'all exporters', period: ['2016-17', '2017-18', '2018-19', '2019-20', '2020-21', '2021-22', '2022-23'] } },
              { key: 'dpsu', label: 'Defence public sector undertakings', color: 's5', file: EXPORTS, where: { exporter: 'DPSUs' } },
              { key: 'private', label: 'Private sector', color: 's6', file: EXPORTS, where: { exporter: 'private sector' } },
              // The figures, the table and the prose; not drawn.
              { key: 'all', label: 'All exporters', color: 'ink', hidden: true, file: EXPORTS, where: { exporter: 'all exporters' } },
            ],
            know: [
              'The Department of Defence Production counts the exports it authorises. The figures come from Ministry of Defence press releases on PIB.',
              'The 2016-17 to 2022-23 values come from one release of 1 April 2023, which gives 2022-23 as "approx. Rs 16,000 crore" in its text and 15,920 in its table. We use the table.',
              'Defence public sector undertakings (DPSUs) are the companies the Ministry owns. The private sector is every other exporter.',
              YEAR_KNOW,
            ],
            processing: [
              'Read the table in PIB release 1912885 (1 Apr 2023) for 2016-17 to 2022-23, and the text of releases 2117348 (1 Apr 2025) and 2248124 (2 Apr 2026) for 2023-24 to 2025-26.',
              'Read each release from an Internet Archive copy, named in the source link, because pib.gov.in refuses scripts.',
              'Check that the DPSU and private values add up to each total, and that the 2024-25 values in the 2026 release equal those in the 2025 release. All agree.',
            ],
            nextRelease: '2027-04-02 (estimated)',
          },
        },
      ],
    },
    {
      title: 'How does India\'s military spending compare with other countries?',
      lede: 'For international comparisons, SIPRI includes military pensions and measures spending against GDP. India’s share was below the world figure of 2.48% in 2025.',
      blocks: [
        {
          chart: comparison({
            slug: 'military-spending-comparison',
            checked: CHECKED_SIPRI,
            file: MILEX,
            office: 'SIPRI',
            licence: MILEX_LICENCE,
            title: 'Military spending as a share of GDP, India and other countries, 1990 and 2025',
            subtitle: 'Military spending includes pensions under SIPRI’s definition.',
            unit: '% of GDP',
            latest: '2025',
            format: { unit: '%', decimals: 2 },
            sources: [SIPRI_MILEX],
            know: [
              SIPRI_KNOW,
              'SIPRI builds each country\'s figure from its government\'s budget and accounts, on one definition for every country. WDI carries the SIPRI series unchanged.',
            ],
            processing: ['Show each value to two decimals.', 'Rank the rows by the 2025 value.'],
          }),
        },
        {
          chart: {
            kind: 'line',
            slug: 'military-spending-share-of-gdp',
            checked: CHECKED_SIPRI,
            title: 'India\'s military spending as a share of GDP, 1960 to 2025',
            subtitle: 'Annual military spending including pensions, as a share of GDP.',
            punches: { office: 'SIPRI', unit: '% of GDP', period: '2025' },
            note: 'The RBI’s defence spending series excludes military pensions.',
            sources: [SIPRI_MILEX],
            licence: MILEX_LICENCE,
            format: { unit: '%', decimals: 2 },
            series: [{ key: 'india', label: 'India', color: 'ink', file: MILEX, where: { iso3: 'IND' } }],
            know: [
              SIPRI_KNOW,
              'The share falls when GDP grows faster than military spending, even if spending rises.',
            ],
            processing: [
              "Take India's values from one World Bank WDI API response, update of 11 Nov 2026. Keep every digit WDI prints.",
              'Show each value to two decimals.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How do arms imports compare with exports?',
      lede: 'The ministry reports export earnings in rupees. SIPRI measures the volume of major weapons delivered. Its figures cannot tell us what buyers paid.',
      blocks: [
        {
          chart: {
            kind: 'columns',
            slug: 'arms-imports-exports',
            checked: CHECKED_SIPRI,
            title: 'India\'s arms imports and exports, 1960 to 2025',
            subtitle: 'Volume of major arms delivered to and from India each calendar year, in SIPRI trend-indicator values (TIV), million.',
            punches: { office: 'SIPRI', unit: 'TIV, million', period: '2025' },
            note: 'Both panels use the same scale. A TIV measures the volume of arms transferred, not what was paid for them. A gap in exports means SIPRI records no exports that year.',
            tableCopy: { note: 'A TIV measures the volume of arms transferred, not what was paid for them. A dash under “Arms exports” means SIPRI records no exports that year.' },
            sources: [SIPRI_ARMS],
            licence: ARMS_LICENCE,
            format: { unit: '', multiply: 1e-6, decimals: 0, scale: 'none' },
            series: [
              { key: 'imports', label: 'Arms imports', color: 's5', file: IMPORTS, where: { iso3: 'IND' } },
              { key: 'exports', label: 'Arms exports', color: 's6', file: EXPORTS_TIV, where: { iso3: 'IND' } },
            ],
            panels: [
              { label: 'Arms imports', series: ['imports'] },
              { label: 'Arms exports', series: ['exports'] },
            ],
            know: [
              'SIPRI counts deliveries of major conventional arms, such as aircraft, ships, armoured vehicles, missiles and air defence systems. Small arms and most ammunition are not counted.',
              'SIPRI gives each weapon a trend-indicator value from its production cost and capabilities, so that transfers can be compared over time. A TIV is not a price, and it is not comparable with the rupee values of defence exports.',
              'The years are calendar years, the year of delivery.',
            ],
            processing: [
              'Take India\'s values from one World Bank WDI API response for each series, update of 11 Nov 2026. WDI prints TIV in units. We show them in millions.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'What share of the labour force serves in the military?',
      lede: 'The World Bank counts some paramilitary personnel alongside regular forces. Its figures end in 2020, five years before the latest spending comparison.',
      blocks: [
        {
          chart: annualComparison({
            slug: 'armed-forces-comparison',
            file: 'wdi-armed-forces-share-of-labour-force.csv',
            title: 'Armed forces as a share of the labour force in India and other countries',
            subtitle: 'Active personnel, including paramilitary forces available for military operations.',
            unit: '% of labour force',
            latest: '2020',
            format: { unit: '%', decimals: 4 },
            sources: [WDI.armedForces],
            know: [
              'The World Bank takes the count of armed forces from The Military Balance of the International Institute for Strategic Studies (IISS). It counts paramilitary forces when their training and equipment suggest they could support the regular forces.',
              'The labour force is everyone who works or looks for work, by the ILO definition, so the share changes when the labour force grows.',
              'WDI has no value for any country after 2020.',
            ],
            processing: ['Subtract China’s share from India’s before rounding. Show the difference in percentage points.', 'Rank the rows by the 2020 value.'],
          }),
        },
      ],
    },
  ],
  about: {
    intro:
      'Spending here comes from the RBI, which reprints the central government\'s budget accounts and leaves out defence pensions. Exports and the budget split come from Ministry of Defence releases on PIB. Military spending as a share of GDP, and arms imports and exports, come from SIPRI, shown with its permission. The armed forces comparison comes from the World Bank. No state figures exist for defence.',
    publisher: [
      ['RBI', 'Publishes the Handbook of Statistics on Indian Economy each year. Its Table 89 gives the major heads of central government spending from the Union Budget documents.'],
      ['PIB', 'Publishes Ministry of Defence press releases and backgrounders.'],
      ['SIPRI', 'The Stockholm International Peace Research Institute keeps the Military Expenditure Database and the Arms Transfers Database. We read both through World Bank WDI. SIPRI lets us show the data in charts and tables only: it is not under CC BY and has no data download.'],
      WDI_ABOUT,
    ],
    frequency: [
      ['RBI Handbook', 'Yearly. Latest 31 Jul 2026.'],
      ['Union Budget', 'Each February.'],
      ['Defence exports', 'A release each April for the year just ended.'],
      ['SIPRI', 'Military spending each April and arms transfers each March, carried into WDI later.'],
      ['WDI', 'Several updates a year. This page uses the update of 11 Nov 2026.'],
    ],
    revisions: [
      ['Union Budget', 'Budget estimates become revised estimates and then accounts.'],
      ['PIB', 'Has given different figures for the same year in different releases, for example defence production in 2024-25. We keep the figure of each release we name.'],
    ],
    breaks: [
      'No method break in the RBI series.',
      'The RBI series leaves out defence pensions. The PIB budget split counts them, so the two are never joined.',
    ],
    coverage: [
      'All India.',
      'Central government spending only: the states do not spend on defence.',
      'Exports by value, not by item or buyer.',
    ],
    missing: [
      'No spending at constant prices.',
      'No defence production series. PIB gives only scattered years.',
      'No arms imports by value. SIPRI\'s trend-indicator values measure volume.',
      'The Ministry of Defence and the Department of Defence Production websites ask for permission by mail before reuse.',
    ],
  },
  sources: [T89, BUDGET_2026, CAPITAL_SCOPE, EXPORTS_2023, EXPORTS_2025, EXPORTS_2026, SIPRI_MILEX, SIPRI_ARMS, WDI.armedForces],
  related: [
    { label: 'Economy: GDP growth', href: '/charts/gdp-growth-annual/' },
    { label: 'Trade: Merchandise trade', href: '/trade/' },
    { label: 'Science and technology: Patent applications', href: '/charts/patent-applications/' },
    { label: 'How we check: derived values', href: '/how-we-check/#hallmark' },
  ],
}

export default topic
