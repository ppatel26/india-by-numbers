import type { Source, Topic } from '../types'

// Data: research/data/prices. tests/unit/prose.test.ts checks every number in the prose.

// ---------------------------------------------------------------- Sources

const CPI_RELEASE: Source = {
  publisher: 'MoSPI (NSO)',
  release: 'Press Release of Consumer Price Index on base 2024=100 for November 2026',
  released: '2026-12-14',
  url: 'https://www.mospi.gov.in/uploads/latestReleases/latest_release_1797244360891_8394876e-f412-48b4-b0b5-0ebbf643aa45_Press_Release_of_CPI_for_November_2026.pdf',
}

// The division charts still show October 2026, and the weights come from this release.
const CPI_RELEASE_OCT: Source = {
  publisher: 'MoSPI (NSO)',
  release: 'Press Release of Consumer Price Index on base 2024=100 for October 2026',
  released: '2026-11-12',
  url: 'https://www.mospi.gov.in/uploads/latestReleases/latest_release_1794478693814_7c90e80f-9e64-4aa4-b44a-1dc727b0fed9_Press_Release_of_CPI_for_October_2026_.pdf',
}

// One board row covers both endpoints. The base 2012=100 series is read from
// https://api.mospi.gov.in/api/cpi/getCPIIndex (final series, last month December 2025).
const CPI_API: Source = {
  publisher: 'MoSPI (NSO)',
  release: 'eSankhyiki API: CPI base 2024=100 (getCPIData) and base 2012=100 (getCPIIndex)',
  released: '2026-12-14',
  url: 'https://api.mospi.gov.in/api/cpi/getCPIData',
}

const CPI_2012_API: Source = {
  publisher: 'MoSPI (NSO)',
  release: 'eSankhyiki API, CPI base 2012=100, back and current series',
  released: '2026-01-12',
  url: 'https://api.mospi.gov.in/api/cpi/getCPIIndex',
}

const CPI_2010_PAPER: Source = {
  publisher: 'MoSPI (CSO)',
  release: 'Opposite Behaviour of Food Market from that of Other Commodities, Tables 1 and 2 (archived copy)',
  released: '2014-06-18',
  url: 'https://web.archive.org/web/20140718231112if_/http://mospi.nic.in/Mospi_New/upload/Paper_on_Inflation_Rates_18June2014.pdf?status=1&menu_id=236',
}

const CPI_2010_RURAL_RELEASES: Source[] = [
  {
    publisher: 'MoSPI (CSO)',
    release: 'CPI press release for April 2013, March final rates (archived copy)',
    released: '2013-05-13',
    url: 'https://web.archive.org/web/20130517084919if_/http://mospi.nic.in/Mospi_New/upload/t4.pdf',
  },
  {
    publisher: 'MoSPI (CSO)',
    release: 'CPI press release for June 2013, May final rates (archived copy)',
    released: '2013-07-12',
    url: 'https://web.archive.org/web/20130809185517if_/http://mospi.nic.in/Mospi_New/upload/t4.pdf',
  },
]

const CPI_2010_LATE_RELEASES: Source[] = [
  {
    publisher: 'MoSPI (CSO)',
    release: 'CPI press release for November 2013, October final rates (archived copy)',
    released: '2013-12-12',
    url: 'https://web.archive.org/web/20131224184034if_/http://mospi.nic.in/mospi_new/upload/t4.pdf',
  },
  {
    publisher: 'MoSPI (CSO)',
    release: 'CPI press release for December 2013, November final rates (archived copy)',
    released: '2014-01-13',
    url: 'https://web.archive.org/web/20140209135925if_/http://mospi.nic.in/Mospi_New/upload/t4.pdf',
  },
]

// The board row covers Tables 40 and 236. Its link is the Handbook page named in the
// README; the charts cite each table file below.
const RBI_HANDBOOK: Source = {
  publisher: 'RBI',
  release: 'Handbook of Statistics on Indian Economy 2025-26, Table 40 (policy rates) and Table 236 (CPI-IW, Labour Bureau data)',
  released: '2026-07-31',
  url: 'https://www.rbi.org.in/Scripts/AnnualPublications.aspx?head=Handbook%20of%20Statistics%20on%20Indian%20Economy',
}

const RBI_TABLE_40: Source = {
  publisher: 'RBI',
  release: 'Handbook of Statistics on Indian Economy 2025-26, Table 40: Major Monetary Policy Rates and Reserve Requirements',
  released: '2026-07-31',
  url: 'https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=23865',
}

const RBI_TABLE_46: Source = {
  publisher: 'RBI',
  release: 'Handbook of Statistics on Indian Economy 2010-11, Table 46, Major Monetary Policy Rates and Reserve Requirements',
  released: '2011-09-15',
  url: 'https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=13634',
}

const RBI_FIXED_REPO: Source = {
  publisher: 'RBI',
  release: 'Annual Policy Statement for 2004-05, revised Liquidity Adjustment Facility',
  released: '2004-05-18',
  url: 'https://www.rbi.org.in/scripts/BS_ViewMonetaryCreditPolicy.aspx?Id=1634',
}

const RBI_TABLE_236: Source = {
  publisher: 'RBI',
  release: 'Handbook of Statistics on Indian Economy 2025-26, Table 236: Consumer Price Index (Average of Months), Annual Variation (Labour Bureau and NSO data)',
  released: '2026-07-31',
  url: 'https://rbidocs.rbi.org.in/rdocs/Publications/DOCs/236T_HBIE310720260380CC1834364289AF00337B7FFD8336.XLSX',
}

const RBI_CPI_IW_2008: Source = {
  publisher: 'RBI',
  release: 'Handbook of Statistics on Indian Economy 2007-08, Table 250, monthly CPI-IW rates from the Labour Bureau',
  released: '2008-10-08',
  url: 'https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=10771',
}

const RBI_CPI_IW_2011: Source = {
  publisher: 'RBI',
  release: 'Handbook of Statistics on Indian Economy 2010-11, Table 240, monthly CPI-IW rates from the Labour Bureau',
  released: '2011-09-15',
  url: 'https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=13832',
}

const LABOUR_CPI_IW_2011: Source = {
  publisher: 'Labour Bureau',
  release: 'Annual Report on CPI-IW for 2011, Figure 3, monthly general inflation',
  released: 'not stated',
  url: 'https://labourbureau.gov.in/uploads/pdf/CPI_IW_AR_2011.pdf',
}

const RBI_HIKE: Source = {
  publisher: 'RBI',
  release: 'Monetary Policy Committee resolution, 7 October 2026, repo rate at 5.50%',
  released: '2026-10-07',
  url: 'https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=63742',
}

const RBI_HIKE_DEC: Source = {
  publisher: 'RBI',
  release: 'Monetary Policy Committee resolution, 4 December 2026, repo rate at 6.00%',
  released: '2026-12-04',
  url: 'https://www.rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64116',
}

const RBI_HOLDS: Source = {
  publisher: 'RBI',
  release: "Governor's statements and Monetary Policy Committee minutes",
  released: '2026-10-21',
  url: 'https://www.rbi.org.in/scripts/annualpolicy.aspx',
}

// A live page. 25 Mar 2026 is the date the RBI retained the target (board row).
const RBI_TARGET: Source = {
  publisher: 'RBI',
  release: 'Monetary Policy Framework: inflation target 4%, band 2% to 6%, 1 Apr 2026 to 31 Mar 2031',
  released: '2026-03-25',
  url: 'https://www.rbi.org.in/scripts/fs_overview.aspx?fn=2752',
}

// One row for the ten monthly releases that give the CFPI (each month's final value is in the next release).
const CFPI_RELEASES: Source = {
  publisher: 'MoSPI (NSO)',
  release: 'Press Releases of Consumer Price Index on base 2024=100, January to October 2026: Consumer Food Price Index (CFPI)',
  released: '2026-11-12',
  url: 'https://www.mospi.gov.in/uploads/latestReleases/latest_release_1794478693814_7c90e80f-9e64-4aa4-b44a-1dc727b0fed9_Press_Release_of_CPI_for_October_2026_.pdf',
}

const CPI_NEXT = '2027-01-12'
const RBI_TARGET_START = '2016-08-05'

const MONTHLY = 'prices/cpi-inflation-monthly.csv'
const CPI_IW = 'prices/cpi-iw-inflation-monthly.csv'
const CPI_2010 = 'prices/cpi-inflation-2013-base-2010.csv'
const DIVISIONS_LATEST = 'prices/cpi-inflation-by-division-latest.csv'
const DIVISIONS_2026 = 'prices/cpi-inflation-by-division-2026.csv'
const GROUPS_2012 = 'prices/cpi-inflation-by-group-2012-base.csv'
const RURAL_URBAN = 'prices/cpi-inflation-rural-urban.csv'

// ---------------------------------------------------------------- Topic

const topic: Topic = {
  slug: 'prices',
  name: 'Prices',
  hindi: 'कीमतें',
  question: 'How fast are consumer prices rising across India?',
  standfirst: 'Provisional figures put inflation at 6.17% in the year to November 2026. For the second month running, it exceeded the 6% upper limit set for the Reserve Bank of India (RBI).',
  figures: [
    { chart: 'cpi-inflation', series: 'base-2024', label: 'Consumer price inflation' },
    { chart: 'cpi-inflation-by-division-2026', series: 'cfpi', label: 'Consumer Food Price Index (CFPI)' },
    { chart: 'repo-rate', series: 'repo', label: 'RBI policy repo rate', period: 'From 4 Dec 2026' },
  ],
  nextRelease: 'CPI for December 2026, expected 12 Jan 2027',
  parts: [
    {
      title: 'When did inflation rise above the RBI’s target band?',
      lede: 'Inflation rose above the band of 2% to 6% in October 2026. By November it was the highest since October 2024. A year earlier, in November 2025, it was just 0.71% on the old basket.',
      blocks: [
        {
          chart: {
            kind: 'line',
            slug: 'cpi-inflation',
            title: 'Consumer price inflation in India, January 1994 to November 2026',
            seoTitle: 'India CPI inflation rate, 1994 to Nov 2026',
            subtitle: 'Prices for industrial workers (CPI-IW) to 2011, then rural and urban India (CPI Combined).',
            punches: { office: 'MoSPI · Labour Bureau', unit: '% y/y', period: 'NOV 2026' },
            status: ['Provisional', 'Method break'],
            sources: [CPI_RELEASE, CPI_API, CPI_2010_PAPER, ...CPI_2010_LATE_RELEASES, RBI_CPI_IW_2008, RBI_CPI_IW_2011, LABOUR_CPI_IW_2011, RBI_TARGET],
            format: { unit: '%' },
            series: [
              { key: 'iw-1982', label: 'CPI-IW, base 1982=100', color: 's2', file: CPI_IW, where: { base: '1982=100' } },
              { key: 'iw-2001', label: 'CPI-IW, base 2001=100', color: 's2', file: CPI_IW, where: { base: '2001=100' } },
              { key: 'back-2012', label: 'CPI Combined, base 2012=100', color: 'ink', file: MONTHLY, where: { series: 'back series' } },
              { key: 'base-2010', label: 'CPI Combined, base 2010=100', color: 'ink', file: CPI_2010, where: { sector: 'combined', group: 'General' } },
              { key: 'base-2012', label: 'CPI Combined, base 2012=100', color: 'ink', file: MONTHLY, where: { base: '2012=100', series: 'current series' } },
              { key: 'base-2024', label: 'CPI Combined', color: 'ink', file: MONTHLY, where: { base: '2024=100' } },
            ],
            y: { min: 0, max: 20, step: 4 },
            band: { from: 2, to: 6, label: 'RBI target 4%, tolerance band 2% to 6%', since: RBI_TARGET_START },
            refs: [{ y: 4, label: '', since: RBI_TARGET_START }],
            // 2013 months come from the older 2010=100 series; a band marks them.
            spans: [{ from: '2013-06', to: '2013-12', label: 'Base 2010' }],
            breaks: [
              { x: '2006-01', label: 'Base 2001=100' },
              { x: '2012-01', label: 'CPI Combined' },
              { x: '2026-01', label: 'Base 2024=100' },
            ],
            markers: [{ x: RBI_TARGET_START, label: 'Target starts' }],
            callouts: [{ series: 'iw-1982', x: '1998-11', label: 'CPI-IW 19.7% in Nov 1998' }, { series: 'base-2024', x: '2026-11' }],
            know: [
              'The Labour Bureau compiles CPI-IW for industrial workers. MoSPI compiles CPI Combined for rural and urban India.',
              'CPI-IW moved from base 1982=100 to 2001=100 in January 2006, and to 2016=100 in September 2020. This chart uses CPI-IW to 2011, on base 1982=100 and then 2001=100.',
              'November 2026 is provisional. MoSPI finalises it with the December release, due on 12 January 2027.',
              'CPI Combined uses base 2010=100 for June to December 2013, and base 2012=100 for the other months to December 2025.',
              'CPI Combined moved to base 2024=100 in January 2026, with a new basket and new weights.',
              'MoSPI gives no rate for April and May 2020, the lockdown months.',
              'The 4% target and the band of 2% to 6% apply to CPI Combined from 5 August 2016.',
            ],
            processing: [
              'Read the published monthly CPI-IW rates from the RBI Handbook and the Labour Bureau annual report.',
              'Read the base 2012=100 back and current series and the base 2024=100 series from the MoSPI eSankhyiki API.',
              'Read the published base 2010=100 rates for June to December 2013 from the archived MoSPI paper and press releases.',
              'Check November 2026 against the press release of 14 Dec 2026.',
              'Leave April and May 2020 empty.',
              'Use CPI-IW through December 2011. Keep its bases and CPI Combined separate.',
              'Use the start date for the target and band from the RBI Monetary Policy Framework.',
            ],
            checked: '2026-12-15',
            nextRelease: CPI_NEXT,
          },
        },
        {
          chart: {
            kind: 'line',
            slug: 'cpi-inflation-long-run',
            title: 'Inflation in India over the long run, 1993-94 to 2025-26',
            subtitle: 'Change in the financial-year average, for industrial workers (CPI-IW) and all India (CPI Combined).',
            punches: { office: 'RBI', unit: '% y/y', period: '2025-26' },
            note: 'CPI Combined has no value for 2025-26 because the year spans two bases.',
            sources: [RBI_TABLE_236],
            format: { unit: '%', decimals: 1 },
            series: [
              {
                key: 'cpi-iw',
                label: 'CPI for industrial workers (CPI-IW)',
                color: 's2',
                file: 'prices/cpi-annual-inflation-long-run.csv',
                where: { series: 'CPI-IW (industrial workers)' },
              },
              {
                key: 'cpi-combined',
                label: 'CPI Combined',
                color: 'ink',
                file: 'prices/cpi-annual-inflation-long-run.csv',
                // The empty note drops the two split 2025-26 rows.
                where: { series: 'CPI Combined (all India)', note: '' },
              },
            ],
            y: { min: 0, max: 14, step: 2 },
            callouts: [
              { series: 'cpi-iw', x: '1998-99' },
              { series: 'cpi-iw', x: '2009-10' },
              { series: 'cpi-iw', x: '2025-26' },
              { series: 'cpi-combined', x: '2024-25', label: 'CPI Combined 4.6% in 2024-25' },
            ],
            know: [
              'Each value is the change in the average index for the financial year (April to March) on the year before.',
              'CPI-IW covers industrial workers only, and the Labour Bureau compiles it. CPI Combined starts in 2012-13.',
              'CPI-IW changed base in 2005-06 (2001=100) and 2020-21 (2016=100). RBI links the series with factors given in the table notes.',
              'For 2025-26 RBI gives 1.7% for April to December 2025 (base 2012=100) and 3.1% for January to March 2026 (base 2024=100).',
            ],
            processing: [
              'Read Table 236 of the RBI Handbook of Statistics on Indian Economy 2025-26 (31 Jul 2026).',
              'Keep CPI-IW and CPI Combined as separate series.',
              'Keep the two part-year CPI Combined values for 2025-26 in the data, and leave them off the line.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'Where did prices rise fastest?',
      lede: 'Among states and union territories, inflation in November 2026 ranged from 2.80% in Mizoram to 9.13% in Puducherry. Karnataka had the highest rate among states, at 7.84%.',
      blocks: [
        { text: 'All eight north-eastern states were below the national rate of 6.17%. Seven states and UTs exceeded it by more than 0.5 percentage points.' },
        {
          chart: {
            kind: 'states',
            slug: 'cpi-inflation-by-state',
            title: 'Inflation by state and UT, November 2026',
            subtitle: "Consumer prices, rural and urban combined, against India's rate.",
            punches: { office: 'MoSPI', unit: '% y/y', period: 'NOV 2026' },
            status: ['Provisional'],
            sources: [CPI_RELEASE, CPI_API],
            format: { unit: '%' },
            data: { file: 'prices/cpi-inflation-by-state.csv', where: { period: '2026-11', sector: 'combined' } },
            open: 'map',
            scale: 'div',
            better: 'low',
            short: 'Inflation',
            timeline: { column: 'period', values: ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'] },
            // From the chart page design, "What you should know about this indicator".
            know: [
              'November 2026 is provisional. MoSPI finalises it with the December release, due on 12 January 2027.',
              'CPI moved to base 2024=100 in January 2026, with a new basket and new weights. Base 2012=100 rates end in December 2025.',
              'Each value combines rural and urban prices. Chandigarh has no rural index, so its value is its urban rate, 5.66%.',
              'State indices rest on thinner samples than the national index. MoSPI asks users to treat state-level item indices with caution.',
            ],
            // From the chart page design, "How we process this figure".
            processing: [
              'Fetch the state general index and rate for each month and sector from the MoSPI eSankhyiki API (base 2024=100).',
              'Check November 2026 against Annexure III of the press release of 14 Dec 2026.',
              'Keep rural, urban and combined as separate series. The map shows combined.',
              "Place each state in a band by its gap from India's rate, in percentage points.",
            ],
            checked: '2026-12-15',
            nextRelease: CPI_NEXT,
          },
        },
      ],
    },
    {
      title: 'Which spending categories carry the most weight?',
      lede: 'The breakdown by category stops a month earlier, in October 2026. Provisional figures put annual inflation at 10.14% for personal care and miscellaneous goods and services, the fastest rise, and 8.51% for food and beverages.',
      blocks: [
        {
          chart: {
            kind: 'bars',
            slug: 'cpi-inflation-by-division',
            title: 'Inflation by spending division, India, October 2026',
            subtitle: 'Year-on-year change in consumer prices, rural and urban combined.',
            punches: { office: 'MoSPI', unit: '% y/y', period: 'OCT 2026' },
            status: ['Provisional'],
            sources: [CPI_RELEASE_OCT],
            format: { unit: '%' },
            by: 'division',
            // LATER: the board prints a "Weight" column (weight_combined) beside each bar; 'bars' has no value column.
            refs: [{ value: 6.09, label: 'All items 6.09%' }],
            labels: {
              'Personal care, social protection and miscellaneous goods and services': 'Personal care and miscellaneous',
              'Furnishings, household equipment and routine household maintenance': 'Furnishings and household equipment',
              'Housing, water, electricity, gas and other fuels': 'Housing, water and fuels',
            },
            series: [
              {
                key: 'oct-2026',
                label: 'Annual change, Oct 2026',
                color: 'ink',
                file: DIVISIONS_LATEST,
                where: {
                  sector: 'combined',
                  division_code: ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '13'],
                },
              },
            ],
            know: [
              'Each bar is the change in prices for one of the 12 spending divisions from October 2025 to October 2026, for rural and urban India combined.',
              'The divisions follow COICOP 2018 and are new with base 2024=100. They do not match the six groups of the 2012 series.',
              'Food and beverages has the largest weight in the basket, 36.75%.',
              'Personal care and miscellaneous is division 13: personal care, social protection and miscellaneous goods and services. The release has no division 12.',
              'MoSPI names gold and silver jewellery among the fastest-rising items. Silver jewellery rose 52.39%.',
              'October 2026 is provisional. MoSPI finalises it with the November release, due on 14 December 2026.',
            ],
            processing: [
              'Fetch the all-India division indices and rates for October 2026 from the MoSPI eSankhyiki API (base 2024=100).',
              'Check each rate against the press release of 12 Nov 2026, and take the weights from its Annexure I.',
              'Sort the divisions by rate, highest first, and show the general index as the reference.',
            ],
            nextRelease: CPI_NEXT,
          },
        },
        { text: 'Household spending determines each group’s weight in the Consumer Price Index (CPI). Food and beverages account for 36.75%, housing, water and fuels for 17.66%, and recreation, sport and culture for 1.52%.' },
        {
          chart: {
            kind: 'treemap',
            slug: 'cpi-weights-by-division',
            checked: '2026-11-27',
            title: 'What the consumer price basket is made of, India, base 2024=100',
            subtitle: 'Weight of each COICOP 2018 spending division in the Consumer Price Index, rural and urban combined, % of the basket.',
            punches: { office: 'MoSPI', unit: '% of basket', period: 'OCT 2026' },
            sources: [CPI_RELEASE_OCT],
            format: { unit: '%', decimals: 2 },
            by: 'division',
            rowHead: 'Division',
            labels: {
              'Personal care, social protection and miscellaneous goods and services': 'Personal care and miscellaneous',
              'Furnishings, household equipment and routine household maintenance': 'Furnishings and household equipment',
              'Housing, water, electricity, gas and other fuels': 'Housing, water and fuels',
              'Paan, tobacco and intoxicants': 'Paan and tobacco',
              'Restaurants and accommodation services': 'Restaurants and hotels',
              'Recreation, sport and culture': 'Recreation and culture',
            },
            colors: { 'Food and beverages': 's6' },
            series: [
              {
                key: 'weight',
                label: 'Weight in the basket',
                color: 'other',
                file: DIVISIONS_LATEST,
                y: 'weight_combined',
                where: { period: '2026-10', sector: 'combined', division_code: ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '13'] },
              },
              { key: 'all', label: 'CPI (General), as published', color: 'ink', hidden: true, file: DIVISIONS_LATEST, y: 'weight_combined', where: { period: '2026-10', sector: 'combined', division_code: '00' } },
            ],
            know: [
              'A weight is the share of household spending that a division carries in the index. The weights come from household spending in the base period and stay fixed until the next base revision.',
              'The 12 divisions add up to 100.00. The release numbers them 1 to 13 and has no division 12.',
              'Rural and urban India have their own weights. This chart shows the combined index.',
              'The divisions follow COICOP 2018 and are new with base 2024=100. They do not match the six groups of the 2012 series.',
            ],
            processing: [
              'Read the combined weight of each division from Annexure I of the CPI press release of 12 Nov 2026, as kept in the division CSV.',
              'Check that the 12 weights add up to the general index, 100.00. They do.',
              'Size each tile by its weight. Draw each division once: the general index is the whole, not a tile.',
            ],
            nextRelease: 'not announced',
          },
        },
        { text: 'Overall inflation rose every month from 2.74% in January 2026 to 6.09% in October. The new basket groups housing with water and fuels. Through December 2025, the housing index covered urban areas only and fuel and light formed a separate group.' },
        {
          chart: {
            kind: 'line',
            slug: 'cpi-inflation-by-division-2026',
            title: 'Inflation by spending division, India, January to October 2026',
            subtitle: 'Consumer prices in the four largest divisions by weight, rural and urban combined.',
            note: 'The grey line in each panel is all items.',
            tableCopy: { note: '“All items” covers the full CPI basket. The Consumer Food Price Index (CFPI) covers food only.' },
            punches: { office: 'MoSPI', unit: '% y/y', period: 'OCT 2026' },
            status: ['Provisional'],
            sources: [CPI_API, CFPI_RELEASES],
            format: { unit: '%' },
            // LATER: each panel on the board has a sub-label with the division weight ("Weight 36.75%").
            series: [
              { key: 'food', label: 'Food and beverages', color: 'ink', file: DIVISIONS_2026, where: { sector: 'combined', division_code: '01' } },
              { key: 'cfpi', label: 'Food price index (CFPI)', color: 's8', file: 'prices/cfpi-inflation-2026.csv', where: { sector: 'combined' } },
              { key: 'housing', label: 'Housing, water, electricity, gas and other fuels', color: 'ink', file: DIVISIONS_2026, where: { sector: 'combined', division_code: '04' } },
              { key: 'transport', label: 'Transport', color: 'ink', file: DIVISIONS_2026, where: { sector: 'combined', division_code: '07' } },
              { key: 'clothing', label: 'Clothing and footwear', color: 'ink', file: DIVISIONS_2026, where: { sector: 'combined', division_code: '03' } },
              { key: 'all-items', label: 'All items', color: 'other', file: DIVISIONS_2026, where: { sector: 'combined', division_code: '00' } },
            ],
            y: { step: 5 },
            panels: [
              { label: 'Food and beverages', series: ['food', 'cfpi', 'all-items'] },
              { label: 'Housing, water and fuels', series: ['housing', 'all-items'] },
              { label: 'Transport', series: ['transport', 'all-items'] },
              { label: 'Clothing and footwear', series: ['clothing', 'all-items'] },
            ],
            callouts: [
              { series: 'food', x: '2026-10' },
              { series: 'housing', x: '2026-10' },
              { series: 'transport', x: '2026-10' },
              { series: 'clothing', x: '2026-10' },
            ],
            know: [
              'Each line is the change in prices for one division on the same month a year earlier, for rural and urban India combined.',
              'The four divisions shown carry the largest weights: food and beverages (36.75%), housing, water and fuels (17.66%), transport (8.80%), and clothing and footwear (6.38%).',
              'The series starts in January 2026, the first month on base 2024=100. January to September are final, and October is provisional.',
              'All items is the general index, 6.09% in October 2026.',
              'The Consumer Food Price Index (CFPI) covers food items only, with its own weights. In October 2026 it was 8.94%, against 8.51% for the division.',
            ],
            processing: [
              'Fetch the all-India division indices and rates from the MoSPI eSankhyiki API, one request per month and sector (base 2024=100).',
              'Pick the four divisions with the largest weights in Annexure I of the press release.',
              'Draw each division with the general index in the same panel, on one shared scale.',
              'Read the CFPI from the monthly press releases: each final value from the next release, and October 2026 from the release of 12 Nov 2026.',
            ],
            nextRelease: CPI_NEXT,
          },
        },
        {
          chart: {
            kind: 'line',
            slug: 'cpi-inflation-by-group-2012',
            title: 'Inflation by group in India, 2012 to 2025 (base 2012)',
            subtitle: 'Consumer prices in four groups, all India.',
            punches: { office: 'MoSPI', unit: '% y/y', period: 'DEC 2025' },
            status: ['Method break'],
            note: 'The grey line is all items. In the 2013 band, base 2010=100 rates fill gaps in the 2012=100 series.',
            tableCopy: { note: '“All items” covers the full CPI basket. In 2013, base 2010=100 rates fill gaps in the 2012=100 series.' },
            sources: [CPI_2012_API, CPI_2010_PAPER, ...CPI_2010_LATE_RELEASES],
            format: { unit: '%' },
            series: [
              { key: 'food-back', label: 'Food and beverages', color: 'ink', file: GROUPS_2012, where: { group: 'Food and Beverages', series: 'back series' } },
              { key: 'food-2010', label: 'Food and beverages, base 2010=100', color: 'ink', file: CPI_2010, where: { group: 'Food and Beverages' } },
              { key: 'food', label: 'Food and beverages', color: 'ink', file: GROUPS_2012, where: { group: 'Food and Beverages', series: 'current series' } },
              { key: 'fuel-back', label: 'Fuel and light', color: 'ink', file: GROUPS_2012, where: { group: 'Fuel and Light', series: 'back series' } },
              { key: 'fuel-2010', label: 'Fuel and light, base 2010=100', color: 'ink', file: CPI_2010, where: { group: 'Fuel and Light' } },
              { key: 'fuel', label: 'Fuel and light', color: 'ink', file: GROUPS_2012, where: { group: 'Fuel and Light', series: 'current series' } },
              { key: 'housing-back', label: 'Housing (urban only)', color: 'ink', file: GROUPS_2012, where: { group: 'Housing', series: 'back series' } },
              { key: 'housing-2010', label: 'Housing, base 2010=100', color: 'ink', file: CPI_2010, where: { group: 'Housing' } },
              { key: 'housing', label: 'Housing (urban only)', color: 'ink', file: GROUPS_2012, where: { group: 'Housing', series: 'current series' } },
              { key: 'clothing-back', label: 'Clothing and footwear', color: 'ink', file: GROUPS_2012, where: { group: 'Clothing and Footwear', series: 'back series' } },
              { key: 'clothing-2010', label: 'Clothing, bedding and footwear, base 2010=100', color: 'ink', file: CPI_2010, where: { group: 'Clothing, Bedding and Footwear' } },
              { key: 'clothing', label: 'Clothing and footwear', color: 'ink', file: GROUPS_2012, where: { group: 'Clothing and Footwear', series: 'current series' } },
              { key: 'general-back', label: 'All items (General)', color: 'other', file: GROUPS_2012, where: { group: 'General', series: 'back series' } },
              { key: 'general-2010', label: 'All items, base 2010=100', color: 'other', file: CPI_2010, where: { sector: 'combined', group: 'General' } },
              { key: 'general', label: 'All items (General)', color: 'other', file: GROUPS_2012, where: { group: 'General', series: 'current series' } },
            ],
            y: { step: 5 },
            spans: [{ from: '2013-01', to: '2013-12', label: 'Base 2010' }],
            panels: [
              { label: 'Food and beverages', series: ['food-back', 'food-2010', 'food', 'general-back', 'general-2010', 'general'] },
              { label: 'Fuel and light', series: ['fuel-back', 'fuel-2010', 'fuel', 'general-back', 'general-2010', 'general'] },
              { label: 'Housing (urban only)', series: ['housing-back', 'housing-2010', 'housing', 'general-back', 'general-2010', 'general'] },
              { label: 'Clothing and footwear', series: ['clothing-back', 'clothing-2010', 'clothing', 'general-back', 'general-2010', 'general'] },
            ],
            callouts: [
              { series: 'food-back', x: '2012-12' },
              { series: 'food', x: '2025-10' },
              { series: 'fuel', x: '2021-10', label: '14.35%' },
              { series: 'housing', x: '2014-05' },
              { series: 'clothing', x: '2022-09', label: '10.17%' },
            ],
            know: [
              'The 2012=100 series ends in December 2025. The 2024=100 series uses new divisions and weights.',
              'The housing index covers urban areas.',
              'Base 2010=100 rates cover all of 2013 for food, fuel and clothing, and June to December 2013 for housing and all items.',
              'The base 2010=100 clothing group includes bedding.',
              'MoSPI gives no general index rate for April and May 2020, the lockdown months.',
            ],
            processing: [
              'Read the back and current series from the MoSPI eSankhyiki API on base 2012=100.',
              'Read the published base 2010=100 rates from the archived MoSPI paper and press releases.',
              'Where two bases overlap, keep the published rates of each. Draw separate lines at each change of base.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'Is inflation higher in villages or in towns?',
      lede: 'Rural inflation exceeded urban inflation every month from February to November 2026. In November it reached 6.74%, its highest since August 2023, against 5.46% in urban areas. The two indices use different spending weights.',
      blocks: [
        {
          chart: {
            kind: 'line',
            slug: 'cpi-inflation-rural-urban',
            title: 'Rural and urban inflation in India, 2012 to 2026',
            subtitle: 'Consumer prices in rural and urban India, each with its own index.',
            punches: { office: 'MoSPI', unit: '% y/y', period: 'NOV 2026' },
            status: ['Provisional', 'Method break'],
            note: 'In the 2013 band, base 2010=100 rates fill gaps in the 2012=100 series.',
            tableCopy: { note: 'In 2013, base 2010=100 rates fill gaps in the 2012=100 series.' },
            sources: [CPI_RELEASE, CPI_2012_API, CPI_API, CPI_2010_PAPER, ...CPI_2010_RURAL_RELEASES, ...CPI_2010_LATE_RELEASES],
            format: { unit: '%' },
            series: [
              { key: 'rural-back', label: 'Rural, base 2012=100', color: 's4', file: RURAL_URBAN, where: { sector: 'rural', series: 'back series' } },
              { key: 'rural-2010', label: 'Rural, base 2010=100', color: 's4', file: CPI_2010, where: { sector: 'rural', group: 'General' } },
              { key: 'rural-2012', label: 'Rural, base 2012=100', color: 's4', file: RURAL_URBAN, where: { sector: 'rural', base: '2012=100', series: 'current series' } },
              { key: 'rural-2024', label: 'Rural', color: 's4', file: RURAL_URBAN, where: { sector: 'rural', base: '2024=100' } },
              { key: 'urban-back', label: 'Urban, base 2012=100', color: 's5', file: RURAL_URBAN, where: { sector: 'urban', series: 'back series' } },
              { key: 'urban-2010', label: 'Urban, base 2010=100', color: 's5', file: CPI_2010, where: { sector: 'urban', group: 'General' } },
              { key: 'urban-2012', label: 'Urban, base 2012=100', color: 's5', file: RURAL_URBAN, where: { sector: 'urban', base: '2012=100', series: 'current series' } },
              { key: 'urban-2024', label: 'Urban', color: 's5', file: RURAL_URBAN, where: { sector: 'urban', base: '2024=100' } },
            ],
            y: { min: -2, max: 12, step: 2 },
            spans: [{ from: '2013-01', to: '2013-12', label: 'Base 2010' }],
            breaks: [{ x: '2026-01', label: 'Base 2024=100' }],
            callouts: [
              { series: 'rural-2024', x: '2026-11' },
              { series: 'urban-2024', x: '2026-11' },
            ],
            know: [
              'Rural and urban are separate price indices with their own baskets and weights. The combined index is not a simple average of the two.',
              'November 2026 is provisional. MoSPI finalises it with the December release, due on 12 January 2027.',
              'Base 2010=100 rates cover all of 2013 for rural areas and June to December 2013 for urban areas.',
              'CPI moved to base 2024=100 in January 2026. The 2012=100 series ends in December 2025, and the lines do not join across the break.',
              'MoSPI gives no rate for April and May 2020, the lockdown months.',
            ],
            processing: [
              'Read all-India rates from the MoSPI eSankhyiki API. Base 2012=100 includes a back series and a current series.',
              'Read the published base 2010=100 rates from the archived MoSPI paper and press releases.',
              'Check November 2026 against the press release of 14 Dec 2026.',
              'Keep each sector and base as a separate series. Mark each change of base.',
            ],
            checked: '2026-12-15',
            nextRelease: CPI_NEXT,
          },
        },
      ],
    },
    {
      title: 'When did the RBI start raising its lending rate again?',
      lede: 'The RBI raised its repo rate to 5.50% in October 2026, the first increase since February 2023. On 4 December 2026 it raised this lending rate for banks by 0.50 percentage points to 6.00%, the largest increase since September 2022.',
      blocks: [
        {
          chart: {
            kind: 'line',
            slug: 'repo-rate',
            title: 'RBI repo rate, April 2001 to December 2026',
            subtitle: 'RBI lending rate under the Liquidity Adjustment Facility.',
            punches: { office: 'RBI', unit: '% a year', period: '4 DEC 2026' },
            status: ['Method break'],
            note: 'The repo rate became the RBI’s sole policy rate on 3 May 2011.',
            sources: [RBI_TABLE_46, RBI_FIXED_REPO, RBI_TABLE_40, RBI_HIKE, RBI_HIKE_DEC, RBI_HOLDS],
            format: { unit: '%', decimals: 2 },
            step: true,
            breaks: [{ x: '2004-03-29', before: 'Auctions', label: 'Fixed rate' }],
            markers: [{ x: '2011-05-03', label: 'Policy rate' }],
            series: [
              { key: 'auction', label: 'Rate during variable auctions', color: 'slate', file: 'prices/repo-rate.csv', where: { regime: 'auction' }, note: 'note' },
              { key: 'repo', label: 'RBI policy repo rate', color: 'ink', file: 'prices/repo-rate.csv', where: { regime: 'fixed' }, note: 'note' },
            ],
            y: { min: 0, max: 10, step: 2 },
            callouts: [
              { series: 'repo', x: '2008-07-30', label: '9.00%' },
              { series: 'repo', x: '2020-05-22', label: '4.00%, May 2020 to May 2022' },
              { series: 'repo', x: '2023-02-08', label: '6.50%, 8 Feb 2023' },
            ],
            know: [
              'The RBI started the Liquidity Adjustment Facility in June 2000 with variable auctions. The Handbook first records a lending rate for 27 April 2001.',
              'The RBI switched from variable auctions to a fixed rate on 29 March 2004. The fixed rate holds until the next change.',
              'In October 2004 the RBI switched the names repo and reverse repo. The Handbook uses the current name for the lending rate throughout.',
              'The Monetary Policy Committee kept the rate at 5.25% in February, April, June and August 2026. It raised the rate to 5.50% in October and to 6.00% in December, the highest since June 2025.',
            ],
            processing: [
              'Compare Table 46 of the 2010-11 Handbook with Table 40 of the 2025-26 Handbook. The rates agree on all overlapping dates.',
              'Use the 2004 policy statement for the effective date of the first fixed rate.',
              'Check the 2025 and 2026 decisions against RBI statements. Check the latest rate against the RBI home page.',
            ],
            checked: '2026-12-06',
            nextRelease: '2027-02-05',
          },
        },
      ],
    },
  ],
  // LATER: the About band's side line ("How each prices figure is made, where it breaks, and what is missing.") has no field.
  about: {
    publisher: [
      ['NSO, MoSPI', "MoSPI's National Statistics Office. Compiles the Consumer Price Index (CPI)."],
      ['RBI', "Sets the repo rate. Republishes the Labour Bureau's CPI for industrial workers (CPI-IW)."],
    ],
    frequency: [
      ['CPI', 'Monthly. MoSPI released November 2026 on 14 December and expects December on 12 January 2027.'],
      ['Repo rate', 'At each Monetary Policy Committee meeting.'],
      ['CPI-IW long-run table', 'Yearly, in the RBI Handbook.'],
    ],
    revisions: [
      'The latest month is provisional. MoSPI makes November 2026 final with the December release.',
    ],
    breaks: [
      'Some months in 2013 use base 2010=100.',
      'Base 2012=100 ends in December 2025.',
      'Base 2024=100 starts in January 2026, with a new basket, new weights and 12 divisions.',
      'CPI-IW changed base in 2005-06 and 2020-21.',
    ],
    coverage: [
      ['CPI', 'All India, rural, urban and combined, and all 36 states and UTs. State indices use thinner samples than the national index.'],
      ['CPI-IW', 'Industrial workers only.'],
    ],
    missing: [
      'MoSPI gives no all-items inflation rate for April and May 2020.',
      'The RBI Handbook first records a repo rate for April 2001.',
    ],
  },
  sources: [CPI_RELEASE, CPI_RELEASE_OCT, CFPI_RELEASES, CPI_API, CPI_2010_PAPER, RBI_CPI_IW_2008, RBI_CPI_IW_2011, LABOUR_CPI_IW_2011, RBI_HANDBOOK, RBI_HIKE, RBI_HIKE_DEC, RBI_TARGET],
  related: [
    { label: 'Economy: Industrial production, month by month', href: '/charts/iip-growth/' },
    { label: 'Economy: Rupees per US dollar since 1986-87', href: '/charts/usd-inr-annual/' },
    { label: 'Economy: Quarterly GDP growth', href: '/charts/gdp-growth-quarterly/' },
    { label: 'States: Tamil Nadu profile', href: '/states/tamil-nadu/' },
    { label: 'How we check: method breaks', href: '/how-we-check/#part-3' },
  ],
}

export default topic
