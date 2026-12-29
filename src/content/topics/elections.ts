import type { Source, Topic } from '../types'


// --- Sources (research/data/elections/README.md, rows S1 to S16) ---

// S1. URL as in the README checks of 18 Nov 2026 (the "&" is percent-encoded).
const WMI_2025: Source = {
  publisher: 'MoSPI',
  release: 'Women and Men in India 2025',
  released: '2026-04-29',
  url: 'https://www.mospi.gov.in/uploads/publications_reports/publications_reports1777367728766_db830db0-1895-4032-82fe-f6daefed0f7f_Women_%26_Men_in_India_2025__Complete_publication.pdf',
}

const withTable = (s: Source, table: string): Source => ({ ...s, release: `${s.release}, ${table}` })
const WMI_5_2 = withTable(WMI_2025, 'Table 5.2')
const WMI_5_3 = withTable(WMI_2025, 'Table 5.3')
const WMI_5_6 = withTable(WMI_2025, 'Table 5.6')
const WMI_5_7 = withTable(WMI_2025, 'Table 5.7')
const WMI_5_4 = withTable(WMI_2025, 'Table 5.4')

// The PDF file gives no release date: the Ministry's report list dates it 28 Jan 2026, and the file
// was made on 13 May 2026. Reuse: "Reproduction is permitted provided an acknowledgement of the
// source is made."
const MOPR_PRI_2025: Source = {
  publisher: 'Ministry of Panchayati Raj (MoPR)',
  release: 'Basic Statistics of Panchayati Raj Institutions 2025, Tables 3.2 and 3.5',
  released: '2026-01-28',
  url: 'https://cdnbbsr.s3waas.gov.in/s316026d60ff9b54410b3435b403afd226/uploads/2026/01/20260806496181113.pdf',
}

// S2. The file states no release date; the PDF is dated 25 Dec 2024, so the month is December 2024.
const ECI_REPORT_20: Source = {
  publisher: 'ECI',
  release: 'GE 2024 Statistical Report 20, Performance of National Parties',
  released: '2024-12',
  url: 'https://www.eci.gov.in/eci-backend/public/all_files/GE-2024-statistical-report/20-Performance-of-National-Parties.pdf',
}

// S3. The file states no release date; the PDF is dated 25 Dec 2024, so the month is December 2024.
const ECI_REPORT_33: Source = {
  publisher: 'ECI',
  release: 'GE 2024 Statistical Report 33, Constituency Wise Detailed Results',
  released: '2024-12',
  url: 'https://www.eci.gov.in/eci-backend/public/all_files/GE-2024-statistical-report/33-Constituency-Wise-Detailed-Result.pdf',
}

// S4. Page last updated 05/06/2024.
const ECI_RESULTS_JUN_2024: Source = {
  publisher: 'ECI',
  release: 'General Election to Parliamentary Constituencies: Trends and Results, June 2024',
  released: '2024-06-05',
  url: 'https://results.eci.gov.in/PcResultGenJune2024/index.htm',
}

// S5 (Delhi). Page last updated 08/02/2025.
const ECI_RESULTS_DELHI_2025: Source = {
  publisher: 'ECI',
  release: 'Trends and Results, February 2025 (NCT of Delhi)',
  released: '2025-02-08',
  url: 'https://results.eci.gov.in/ResultAcGenFeb2025/index.htm',
}

// S5 (Bihar). The page shows no update date; the board says "Nov 2025".
const ECI_RESULTS_BIHAR_2025: Source = {
  publisher: 'ECI',
  release: 'Trends and Results, November 2025 (Bihar)',
  released: 'not stated',
  url: 'https://results.eci.gov.in/ResultAcGenNov2025/index.htm',
}

// S6. Index page last updated 05/05/2026. The state pages (S03, S11, S22, S25, U07) sit under it.
const ECI_RESULTS_MAY_2026: Source = {
  publisher: 'ECI',
  release: 'Trends and Results, May 2026 (Assam, Kerala, Puducherry, Tamil Nadu, West Bengal)',
  released: '2026-05-05',
  url: 'https://results.eci.gov.in/ResultAcGenMay2026/index.htm',
}

// README check of 18 Nov 2026 (144-Falta re-poll). The page states no date. The
// README dates the declaration 24 May 2026 from Akashvani, a news source, so we do not use it here.
const ECI_RESULT_FALTA_2026: Source = {
  publisher: 'ECI',
  release: 'Trends and Results, May 2026: 144-Falta (West Bengal), re-poll result',
  released: 'not stated',
  url: 'https://results.eci.gov.in/ResultAcGenMay2026/candidateswise-S25144.htm',
}

// S7
const PIB_BIHAR_2025: Source = {
  publisher: 'ECI via PIB',
  release: 'Bihar Legislative Assembly elections: highest ever voter turnout of 67.13% (Release ID 2189428)',
  released: '2025-11-12',
  url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2189428',
}

// S10. Also gives Kerala.
const PIB_ASSAM_KERALA_PUDUCHERRY_2026: Source = {
  publisher: 'ECI via PIB',
  release: 'Assam and Puducherry record highest-ever poll participation (Release ID 2250605)',
  released: '2026-04-09',
  url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2250605&reg=48&lang=2',
}

// S11
const PIB_TN_WB1_2026: Source = {
  publisher: 'ECI via PIB',
  release: 'Tamil Nadu and West Bengal (Phase I) poll participation (Release ID 2255010)',
  released: '2026-04-23',
  url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2255010&reg=3&lang=2',
}

// S12. Also the source of "previous highest 84.72% (2011)".
const PIB_WB2_2026: Source = {
  publisher: 'ECI via PIB',
  release: 'West Bengal records highest-ever poll-participation since Independence (Release ID 2256756)',
  released: '2026-04-29',
  url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2256756&reg=3&lang=1',
}

// S14
const PIB_ECINET_2026: Source = {
  publisher: 'ECI via PIB',
  release: 'Index Cards and Statistical Reports published on ECINET, re-poll in 144-Falta, West Bengal (Release ID 2258991)',
  released: '2026-05-08',
  url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2258991&reg=3&lang=1',
}

// --- Picks ---

const STATES_AND_UTS = [
  'andhra-pradesh', 'arunachal-pradesh', 'assam', 'bihar', 'chhattisgarh', 'goa', 'gujarat', 'haryana',
  'himachal-pradesh', 'jharkhand', 'karnataka', 'kerala', 'madhya-pradesh', 'maharashtra', 'manipur',
  'meghalaya', 'mizoram', 'nagaland', 'odisha', 'punjab', 'rajasthan', 'sikkim', 'tamil-nadu', 'telangana',
  'tripura', 'uttar-pradesh', 'uttarakhand', 'west-bengal', 'andaman-nicobar', 'chandigarh', 'dnh-dd',
  'delhi', 'jammu-kashmir', 'ladakh', 'lakshadweep', 'puducherry',
] as const

// The board starts chart 2.1 at 1957: there is no sex break-up for 1951-52.
const ELECTIONS_FROM_1957 = [
  '1957', '1962', '1967', '1971', '1977', '1980', '1984', '1989', '1991', '1996', '1998', '1999',
  '2004', '2009', '2014', '2019', '2024',
] as const

const TURNOUT_BY_SEX = 'elections/lok-sabha-turnout-by-sex.csv'
const ELECTORS = 'elections/lok-sabha-electors.csv'
const WOMEN_CANDIDATES = 'elections/lok-sabha-women-candidates-and-mps.csv'
const TURNOUT_BY_STATE = 'elections/lok-sabha-2024-turnout-by-state.csv'
const SEATS_BY_STATE = 'elections/lok-sabha-2024-seats-and-women-mps-by-state.csv'
const NOTA_BY_STATE = 'elections/lok-sabha-2024-nota-by-state.csv'
const PARTY_RESULTS = 'elections/lok-sabha-2024-party-results.csv'
const ASSEMBLY_SEATS = 'elections/assembly-2025-2026-seats-by-party.csv'
const PANCHAYATS = 'elections/panchayat-representatives-by-state-2025.csv'
const MLAS = 'elections/women-mlas-by-state.csv'

/** Why a place has no panchayat value on 31 Mar 2025 (MoPR Table 3.5, remarks). */
const NO_PANCHAYAT: Readonly<Record<string, string>> = {
  manipur: 'Panchayats dissolved in Oct 2022, elections not held yet',
  'tamil-nadu': 'Panchayats dissolved in Dec 2024, elections not held yet',
  telangana: 'Panchayats dissolved in May 2024, elections not held yet',
  uttarakhand: 'No value on 31 Mar 2025, though MoPR says the election has since been held',
  'jammu-kashmir': 'Panchayats dissolved in Dec 2023, elections not held yet',
  ladakh: 'Panchayats dissolved in Dec 2023, elections not held yet',
  lakshadweep: 'Panchayats dissolved in Dec 2022, elections not held yet',
  puducherry: 'Panchayats dissolved in Jul 2011, elections not held yet',
  meghalaya: 'Not covered by Part IX of the Constitution',
  mizoram: 'Not covered by Part IX of the Constitution',
  nagaland: 'Not covered by Part IX of the Constitution',
  chandigarh: 'Not in the MoPR table',
  delhi: 'Not in the MoPR table',
}

/** UTs with no legislative assembly. */
const NO_ASSEMBLY: Readonly<Record<string, string>> = {
  'andaman-nicobar': 'No legislative assembly',
  chandigarh: 'No legislative assembly',
  'dnh-dd': 'No legislative assembly',
  ladakh: 'No legislative assembly',
  lakshadweep: 'No legislative assembly',
}

const assembly = (geography: string, label: string) => ({
  key: geography,
  label,
  color: 'other' as const,
  file: ASSEMBLY_SEATS,
  where: { geography },
  x: 'party_abbr',
  // Seats as a share of the assembly, so assemblies of 30 and 294 seats share one scale.
  y: 'seat_share_pct',
  note: 'seats_label',
})

const topic: Topic = {
  slug: 'elections',
  name: 'Elections',
  seoTitle: 'Elections in India: voters, turnout and seats',
  seoDescription:
    'In the 542 constituencies that held a poll in 2024, 66.10% of {{978000000 crore 2 1}} electors voted. The BJP won 240 Lok Sabha seats and Congress 99.',
  hindi: 'चुनाव',
  question: 'Who votes in India, and who wins seats?',
  standfirst:
    'In the 2024 Lok Sabha election, turnout was 66.10% including postal ballots and 65.7% without them. The Election Commission of India (ECI) counts 542 constituencies for turnout. Surat’s candidate won unopposed.',
  figures: [
    { chart: 'lok-sabha-electors', series: 'total', x: '2024', label: 'Electors in the 542 constituencies polled', period: '2024 general election' },
    { chart: 'lok-sabha-turnout-by-state', label: 'Electors who voted', period: '2024 general election' },
    {
      chart: 'women-candidates-and-mps',
      series: 'elected',
      x: '2024',
      label: 'Seats won by women, 13.63%',
      period: '2024 general election',
      format: { decimals: 0, suffix: ' of 543' },
    },
  ],
  nextRelease: 'not announced',
  parts: [
    {
      title: 'When did women’s turnout overtake men’s?',
      lede: 'In the series from India’s statistics ministry (MoSPI), women’s turnout first exceeded men’s in 2019. In 2024, turnout fell for both groups, to 65.8% for women and 65.6% for men.',
      blocks: [
        {
          chart: {
            kind: 'line',
            slug: 'lok-sabha-turnout-by-sex',
            title: 'Lok Sabha turnout, women and men, 1952 to 2024',
            subtitle: 'Women, men and all electors who voted at each general election.',
            punches: { office: 'MoSPI', unit: '% of electors', period: '1952-2024' },
            status: ['Method break'],
            note: 'MoSPI gives no split by sex for 1952, 1957 or 1971. The first two totals count valid votes only. The 2024 total excludes postal ballots, unlike 2019.',
            sources: [WMI_5_6],
            format: { decimals: 1, unit: '%' },
            y: { min: 40, max: 80, step: 10 },
            spans: [
              { from: '1952', to: '1957', label: 'No sex split: 1952, 1957, 1971' },
              { from: '1971', to: '1971', label: '' },
            ],
            series: [
              { key: 'women', label: 'Women', color: 's3', file: TURNOUT_BY_SEX, where: { series: 'women' } },
              { key: 'valid', label: 'All electors', color: 'ink', file: TURNOUT_BY_SEX, where: { series: 'total', period: ['1952', '1957'] } },
              { key: 'including-postal', label: 'All electors', color: 'ink', file: TURNOUT_BY_SEX, where: { series: 'total', period: ELECTIONS_FROM_1957.slice(1, -1) } },
              { key: 'total', label: 'All electors', color: 'ink', file: TURNOUT_BY_SEX, where: { series: 'total', period: '2024' } },
              { key: 'men', label: 'Men', color: 's2', file: TURNOUT_BY_SEX, where: { series: 'men' } },
            ],
            callouts: [
              { series: 'women', x: '1962' },
              { series: 'men', x: '1962' },
              { series: 'women', x: '2019' },
              { series: 'men', x: '2019' },
            ],
            know: [
              'Turnout is the share of electors on the roll who voted. MoSPI compiles these figures from Election Commission of India (ECI) data.',
              'MoSPI Table 5.6 matches ECI’s turnout excluding postal votes in 2024 (65.66%, rounded to 65.7%). Table 5.7 matches turnout including postal votes (66.10%). Both exclude Surat.',
              'MoSPI gives no split by sex for 1952, 1957 or 1971. ECI’s 2024 election atlas reports 49.1% for women and 60.9% for men in 1971. We do not splice those figures into MoSPI’s series.',
              'The totals for 1952 and 1957 are calculated on valid votes polled, not on all votes.',
              'The first general election ran from October 1951 to February 1952. MoSPI dates it 1952.',
            ],
            processing: [
              'Take every value from Table 5.6 of MoSPI, Women and Men in India 2025.',
              'Type the values from the page (the table has no text layer) and check doubtful digits at a higher zoom.',
              'Keep the values as published, to one decimal place. Do not estimate the years with no figures by sex.',
            ],
            nextRelease: 'not announced',
          },
        },
        { text: 'Even as turnout fell, the electoral roll grew from {{911900000 crore 2 1}} people in 2019 to {{978000000 crore 2 1}} in 2024.' },
        {
          chart: {
            kind: 'line',
            slug: 'lok-sabha-electors',
            title: 'Number of electors, 1952 to 2024',
            subtitle: 'Electors on the roll at each Lok Sabha general election.',
            tableCopy: { unit: 'electors' },
            punches: { office: 'MoSPI', unit: 'crore', period: '1952-2024' },
            note: 'The 1991 figure excludes Punjab, which voted in 1992. The 2024 figure excludes Surat, where no poll took place.',
            sources: [WMI_5_6],
            // The CSV holds million electors (978.0); the chart prints crore (97.80 crore).
            format: { decimals: 1, scale: 'crore', multiply: 1e6 },
            y: { min: 0, max: 1000, step: 200 },
            series: [{ key: 'total', label: 'All electors', color: 'ink', file: ELECTORS, where: { series: 'total' } }],
            callouts: [
              { series: 'total', x: '1952' },
              { series: 'total', x: '2024' },
            ],
            know: [
              'An elector is a person on the electoral roll, and so can vote. MoSPI compiles the counts from Election Commission of India data.',
              'The first general election ran from October 1951 to February 1952. MoSPI dates it 1952.',
              'Totals for 2014, 2019 and 2024 include third-gender electors.',
              'For 1991, the published counts of men and women add up to less than the published total. We show the values as published.',
              'ECI’s 1991–92 electorate minus Punjab’s 1992 electorate matches MoSPI’s 1991 total after rounding. Comparing it with 1989 would suggest a decline that disappears when Punjab is included.',
              'The 2024 total covers the 542 constituencies in ECI Report 2. ECI’s full electoral roll also includes Surat.',
              'There is no count of electors by sex for 1952 and 1957.',
            ],
            processing: [
              'Take the totals from Table 5.6 of MoSPI, Women and Men in India 2025.',
              'Type the values from the page (the table has no text layer) and check doubtful digits at a higher zoom.',
              'Convert the counts from units of 10 lakh (as MoSPI gives them) to crore.',
              'Keep the values as published and do not correct the 1991 totals.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How many women stand for the Lok Sabha, and how many win?',
      lede: 'In 2024, women made up 9.6% of candidates in the 542 constituencies that went to the polls. Of the 800 women who stood, 9.3% won, compared with 6.2% of men who stood.',
      blocks: [
        {
          chart: {
            kind: 'columns',
            slug: 'women-candidates-and-mps',
            title: 'Women candidates and women MPs, 1957 to 2024',
            subtitle: 'Women who stood and women elected, each Lok Sabha election. Panels have different scales.',
            punches: { office: 'MoSPI', unit: 'people', period: '1957-2024' },
            note: 'MoSPI gives no split by sex for 1951–52. Its earlier counts differ from ECI’s election atlas, including 52 women elected in 1999 against ECI’s 49.',
            tableCopy: {
              subtitle: 'Women who stood and women elected at each Lok Sabha election.',
            },
            sources: [WMI_5_2],
            format: { decimals: 0 },
            panels: [
              { label: 'Women candidates', series: ['candidates'], own: true },
              { label: 'Women MPs elected', series: ['elected'], own: true },
            ],
            series: [
              {
                key: 'candidates',
                label: 'Women candidates',
                color: 's3',
                file: WOMEN_CANDIDATES,
                where: { series: 'candidates_women', period: ELECTIONS_FROM_1957 },
              },
              {
                key: 'elected',
                label: 'Women MPs elected',
                color: 's3',
                file: WOMEN_CANDIDATES,
                where: { series: 'elected_women', period: ELECTIONS_FROM_1957 },
              },
            ],
            know: [
              'The counts come from the Election Commission of India and the Lok Sabha Secretariat, compiled by MoSPI.',
              'There is no break-up of candidates by sex for the first general election, in 1951-52.',
              'For 1999 the source gives 494 men and 52 women elected, 546 in all, more than the 543 seats. We keep the values as published.',
              'The 2024 counts cover the 542 seats that went to a poll. Surat was won unopposed.',
              'ECI’s 2024 election atlas, Table 41.2, gives 22 women elected in 1957 rather than 27, and 284 women candidates and 49 winners in 1999 rather than 296 and 52. The two sources agree from 2004 onwards.',
            ],
            processing: [
              'Take the counts from Table 5.2 of MoSPI, Women and Men in India 2025.',
              'Type the values from the page (the table has no text layer) and check doubtful digits at a higher zoom.',
              'Check the 2024 counts against ECI Report 33. Both give 800 women candidates and 74 women elected.',
              'Keep the counts as published, including the 1999 values.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How did the 2024 Lok Sabha election differ across states?',
      lede: 'Across states and union territories, turnout ranged from 56.28% in Bihar to 84.98% in Lakshadweep. MoSPI’s state table puts India at 66.10%.',
      blocks: [
        {
          chart: {
            kind: 'states',
            slug: 'lok-sabha-turnout-by-state',
            title: 'Turnout by state and UT, 2024 general election',
            subtitle: 'Share of registered electors who voted.',
            punches: { office: 'MoSPI', unit: '% of electors', period: '2024' },
            note: 'Turnout includes postal ballots. Gujarat and India exclude Surat, where no poll took place.',
            sources: [WMI_5_7],
            format: { decimals: 2, unit: '%' },
            data: { file: TURNOUT_BY_STATE, where: { series: 'turnout_total' }, x: 'geography' },
            open: 'map',
            scale: 'seq',
            short: 'Lok Sabha turnout',
            know: [
              'Turnout is the share of electors on the roll who voted. MoSPI compiles it from ECI data for the 18th Lok Sabha election.',
              'India and Gujarat exclude Surat, where the seat was won unopposed and no poll was held.',
              'MoSPI’s Table 5.7 matches ECI’s turnout including postal ballots. The 65.7% in Table 5.6 matches turnout without them.',
              'Lakshadweep counts are rounded to thousands in the source, so its rate is less exact than the others.',
              'The chart uses 2024 boundaries: Jammu and Kashmir and Ladakh are separate, and Dadra and Nagar Haveli and Daman and Diu are one UT.',
            ],
            processing: [
              'Take the published turnout for India and all 36 states and UTs from Table 5.7 of MoSPI, Women and Men in India 2025.',
              'Type the values from the page (the table has no text layer) and check doubtful digits at a higher zoom.',
              'Recompute voters divided by electors for every row. All 37 rows agree with the published rate within 0.6 points.',
              'Show the published rate, to two decimal places.',
            ],
            nextRelease: 'not announced',
          },
        },
        { text: 'In the 2024 general election, 14 states and UTs elected no women to the Lok Sabha. Kerala, with 20 seats, was one of them.' },
        {
          chart: {
            kind: 'bars',
            slug: 'lok-sabha-seats-women-mps-by-state',
            title: 'Lok Sabha seats won by women by state and UT, 2024 general election',
            subtitle: 'Total seats and seats won by women at the general election, before any by-elections.',
            punches: { office: 'MoSPI', unit: 'seats', period: '2024' },
            note: 'Women won 74 of 543 seats (13.63%). The total includes Surat, won unopposed.',
            sources: [WMI_5_3],
            format: { decimals: 0 },
            by: 'name',
            highlight: 'Tamil Nadu',
            // LATER: the board overlays the women bar on the seats bar and adds SEATS, WOMEN and SHARE
            // columns (series 'women_share'); bars are grouped here, sorted by seats.
            series: [
              {
                key: 'seats',
                label: 'Seats',
                color: 'other',
                file: SEATS_BY_STATE,
                where: { series: 'seats', geography: STATES_AND_UTS },
                x: 'name',
              },
              {
                key: 'women',
                label: 'Won by women',
                color: 's3',
                file: SEATS_BY_STATE,
                where: { series: 'women_mps', geography: STATES_AND_UTS },
                x: 'name',
              },
            ],
            know: [
              'MoSPI dates Table 5.3 to 20 December 2024, but its counts match the general election results in ECI’s 2024 election atlas, Table 41.1. They do not reflect the November by-election in Wayanad, Kerala.',
              'They include Surat, won unopposed, so India has 543 seats here, not the 542 seats polled.',
              'Dividing 74 by 543 gives 13.63% rounded to two decimal places. MoSPI prints 13.62%.',
            ],
            processing: [
              'Take seats and women MPs for India and all 36 states and UTs from Table 5.3 of MoSPI, Women and Men in India 2025.',
              'Check that the state rows sum to the published India totals: 74 women MPs and 543 seats.',
              'Check the seat counts for all 36 states and UTs against ECI’s general election results. Calculate the national share from the counts.',
            ],
            nextRelease: 'not announced',
          },
        },
        { text: '{{6371839 lakh 2}} voters chose "None of the above" (NOTA) in 2024, 0.99% of votes counted.' },
        {
          chart: {
            kind: 'states',
            slug: 'nota-share-by-state',
            title: 'NOTA share by state and UT, 2024 general election',
            subtitle: '“None of the above” as a share of valid votes plus NOTA votes.',
            punches: { office: 'ECI', unit: '% of votes counted', period: '2024' },
            note: 'Gujarat excludes Surat, where no poll was held.',
            sources: [ECI_REPORT_33],
            format: { decimals: 2, unit: '%' },
            data: { file: NOTA_BY_STATE, where: { series: 'nota_share' }, x: 'geography' },
            open: 'chart',
            scale: 'seq',
            short: 'NOTA share',
            know: [
              'Voters can choose "None of the above" (NOTA) instead of a candidate. NOTA votes do not change who wins.',
              'The share is NOTA votes divided by votes counted: valid votes for candidates plus NOTA, including postal votes.',
              'ECI does not count NOTA in valid votes, so this denominator is larger than the one used for party vote shares.',
              'India and Gujarat exclude Surat, where no poll was held.',
              'We compute these shares. ECI publishes the constituency counts, not a state table.',
            ],
            processing: [
              'Read every candidate row and NOTA row for the 542 constituencies in ECI Report 33.',
              'Check that the candidate votes in each constituency sum to the published total.',
              'Add up NOTA votes and votes counted for each state. Divide NOTA votes by votes counted.',
              'Round the share to two decimal places.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'Which parties won seats in the Lok Sabha and state assemblies?',
      lede: 'Party vote shares exclude NOTA. In 2024, the Bharatiya Janata Party (BJP) won 36.93% of valid votes and 240 Lok Sabha seats. The Indian National Congress came second with 99 seats.',
      blocks: [
        {
          chart: {
            kind: 'table',
            slug: 'lok-sabha-party-results-2024',
            title: 'Seats and vote share by party, 2024 general election',
            subtitle: 'Parties with at least 1% of valid votes or 5 seats, then all others.',
            punches: { office: 'ECI', unit: 'seats · %', period: '2024' },
            note: 'Basis: "ECI" shares are as published. "Derived" shares are our calculation from ECI vote counts.',
            sources: [ECI_RESULTS_JUN_2024, ECI_REPORT_20, ECI_REPORT_33],
            data: { file: PARTY_RESULTS },
            by: 'party_name',
            rowHead: 'Party',
            // LATER: the board draws bars in the seats and share cells, a rule above the last two rows,
            // and "Independents" for the IND row.
            columns: [
              { key: 'seats', label: 'Seats, of 543', y: 'seats_won', format: { decimals: 0 } },
              { key: 'share', label: 'Vote share', y: 'vote_share_pct', format: { unit: '%', decimals: 2 } },
              {
                key: 'basis',
                label: 'Basis',
                y: 'notes',
                text: { 'Vote share published in ECI Report 20': 'ECI', 'Vote share computed from ECI Report 33': 'Derived' },
              },
            ],
            know: [
              'Seats are from the final ECI results page. They include Surat, won unopposed, so the BJP has 240 here and 239 in ECI Report 20.',
              'Vote shares are of valid votes. NOTA is not a valid vote, so ECI leaves it out of the denominator.',
              'ECI Report 20 gives vote shares for the six national parties. For other parties, we divide votes in Report 33 by 63.90 crore valid votes.',
              'The chart names each party with at least 1% of valid votes or 5 seats. The other 725 parties are one row, and independents another.',
              'Party names are as ECI prints them, including spelling.',
            ],
            processing: [
              'Take seats from the ECI results page for June 2024.',
              'Take votes from ECI Report 33 and check the national totals and the six national parties against ECI Report 20.',
              'Compute the shares that ECI does not publish and mark them "Derived".',
              'Check the seats against a second ECI results capture, of 10 June 2024. All 18 named parties and independents match.',
            ],
            nextRelease: 'not announced',
          },
        },
        { text: 'In Bihar’s 2025 assembly election, the BJP won more seats than any other party, but its 89 of 243 seats fell short of a majority.' },
        {
          chart: {
            kind: 'bars',
            slug: 'assembly-elections-2025-2026',
            title: 'State assembly elections, 2025 and 2026',
            subtitle: 'Share of assembly seats won by party, seven states and UTs.',
            tableCopy: { subtitle: 'Share of assembly seats won by each party, with seats won in brackets.' },
            punches: { office: 'ECI', unit: '% of seats', period: '2025-2026' },
            // Board note said "West Bengal: results for 293 of 294 seats; ECI ordered a re-poll in
            // 144-Falta for 21 May 2026." The data now includes the Falta result (README check,
            // 18 Nov 2026: BJP 208, all 294 seats), so that sentence is rewritten from the data.
            note: 'West Bengal includes the 144-Falta re-poll of 21 May 2026.',
            sources: [
              ECI_RESULTS_DELHI_2025,
              ECI_RESULTS_BIHAR_2025,
              ECI_RESULTS_MAY_2026,
              ECI_RESULT_FALTA_2026,
              PIB_BIHAR_2025,
              PIB_ASSAM_KERALA_PUDUCHERRY_2026,
              PIB_TN_WB1_2026,
              PIB_WB2_2026,
            ],
            format: { unit: '%', decimals: 1 },
            by: 'party_abbr',
            axis: { min: 0, max: 100 },
            // One colour per party, the same in every panel, and never two alike in one panel. Parties
            // under 5% of the seats in every assembly, and independents, stay grey.
            colors: {
              BJP: 's8',
              INC: 's5',
              TVK: 's6',
              'JD(U)': 's4',
              AITC: 's4',
              DMK: 's1',
              ADMK: 's3',
              'CPI(M)': 's7',
              RJD: 's1',
              IUML: 's4',
              AAAP: 's2',
              LJPRV: 's2',
              AINRC: 's2',
              BOPF: 's1',
              AGP: 's2',
              CPI: 's2',
              KEC: 's3',
            },
            // One scale for every assembly, with the seats needed for a majority as a share of its seats.
            panels: [
              { label: 'Delhi 2025, 70 seats', series: ['delhi'], refs: [{ value: 51.43, label: 'Majority 36' }] },
              { label: 'Bihar 2025, 243 seats', series: ['bihar'], refs: [{ value: 50.21, label: 'Majority 122' }] },
              { label: 'Assam 2026, 126 seats', series: ['assam'], refs: [{ value: 50.79, label: 'Majority 64' }] },
              { label: 'Kerala 2026, 140 seats', series: ['kerala'], refs: [{ value: 50.71, label: 'Majority 71' }] },
              { label: 'Puducherry 2026, 30 seats', series: ['puducherry'], refs: [{ value: 53.33, label: 'Majority 16' }] },
              { label: 'Tamil Nadu 2026, 234 seats', series: ['tamil-nadu'], refs: [{ value: 50.43, label: 'Majority 118' }] },
              { label: 'West Bengal 2026, 294 seats', series: ['west-bengal'], refs: [{ value: 50.34, label: 'Majority 148' }] },
            ],
            series: [
              assembly('delhi', 'Delhi'),
              assembly('bihar', 'Bihar'),
              assembly('assam', 'Assam'),
              assembly('kerala', 'Kerala'),
              assembly('puducherry', 'Puducherry'),
              assembly('tamil-nadu', 'Tamil Nadu'),
              assembly('west-bengal', 'West Bengal'),
            ],
            know: [
              'Delhi and Bihar held assembly elections in 2025, and Assam, Kerala, Puducherry, Tamil Nadu and West Bengal in 2026. Most polls ran from February 2025 to April 2026.',
              'Only ECI seat results enter these shares. The accompanying poll-day releases on PIB concern turnout, not seats.',
              'West Bengal includes the result of the re-poll in 144-Falta, held on 21 May 2026.',
              'Puducherry has 30 elected seats. Nominated members are not counted.',
            ],
            processing: [
              'Take seats for every party that won one from the ECI results pages for each election.',
              'Check that the parties in each state sum to the assembly size.',
              'Divide each party’s seats by the elected seats in the assembly. Round the result once, to one decimal place in the chart and two in the table.',
              'Keep party names and short names as ECI prints them.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'What share of panchayat and assembly seats did women win?',
      lede: 'The Ministry of Panchayati Raj (MoPR) reports women’s shares for 23 states and union territories. Its table is dated 31 March 2025, but it lists Assam’s panchayat elections in May.',
      blocks: [
        {
          chart: {
            kind: 'states',
            slug: 'women-in-panchayats-by-state',
            checked: '2026-11-27',
            title: 'Women in elected panchayat seats by state, 2025 report',
            subtitle: 'Women’s share of elected representatives in village, block and district panchayats.',
            punches: { office: 'MoPR', unit: '% of seats', period: '2025 report' },
            note: 'The table is dated 31 March 2025 but includes Assam, where elections took place in May. The India share uses totals for the 23 reporting states and UTs, including Assam.',
            tableCopy: {
              footnotes: {
                ...Object.fromEntries(Object.values(NO_PANCHAYAT).filter(reason => reason.startsWith('Panchayats dissolved')).map(reason => [reason, 'Panchayats dissolved, elections pending'])),
                [NO_PANCHAYAT.uttarakhand!]: 'Election held after 31 Mar 2025',
              },
            },
            sources: [MOPR_PRI_2025],
            format: { unit: '%', decimals: 2 },
            data: { file: PANCHAYATS, where: { measure: 'women share' }, x: 'geography' },
            open: 'map',
            scale: 'seq',
            noRank: true,
            short: 'Women in panchayat seats',
            missing: NO_PANCHAYAT,
            know: [
              'The Constitution reserves at least one third of the seats in each panchayat for women (Article 243D). Many states reserve half.',
              'MoPR’s election calendar lists May 2025 for all three tiers in Assam. We cannot confirm the date of Assam’s figures in Table 3.5, so the India total is not a verified count on 31 March.',
              'A panchayat is a rural local government: the village, block and district levels. Cities have municipal bodies, which are not here.',
              'MoPR lists seven places with dissolved panchayats and no election yet, and says Uttarakhand voted later. Part IX of the Constitution does not cover Meghalaya, Mizoram or Nagaland. MoPR omits Chandigarh and Delhi.',
              'Rajasthan shows 11,590 elected representatives, far fewer than its size suggests. The terms of most of its gram panchayats ended between January and March 2025, MoPR says.',
            ],
            processing: [
              'Read Table 3.5 of MoPR, Basic Statistics of Panchayati Raj Institutions 2025: elected representatives, women elected representatives and the share of women, as on 31 Mar 2025.',
              'Check that the states add up to the national totals in Table 3.2: 24,14,943 elected representatives and 11,69,896 women. They do.',
              'Print MoPR shares as published (MoPR rounds some shares and cuts others to two decimals).',
              'Work out the India share from the Table 3.2 totals: MoPR prints none. This is a derived value.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'MoSPI lists one election per assembly, from 2014 to 2025. In 2023, women won 19 of 90 seats in Chhattisgarh and 2 of 60 in Nagaland.',
        },
        {
          chart: {
            kind: 'states',
            slug: 'women-mlas-by-state',
            checked: '2026-11-27',
            title: 'Women MLAs by state and election year, 2014 to 2025',
            subtitle: 'Women’s share of seats at one election per assembly, not current membership.',
            punches: { office: 'MoSPI', unit: '% of MLAs', period: '2014-2025' },
            note: 'MoSPI omits nine later elections and rounds shares to whole percentages. For Jammu and Kashmir in 2014 it lists 90 seats, but ECI lists 87.',
            sources: [WMI_5_4],
            format: { unit: '%', decimals: 0 },
            data: { file: MLAS, where: { measure: 'women share', geography: STATES_AND_UTS }, x: 'geography', note: 'note' },
            open: 'map',
            scale: 'seq',
            noRank: true,
            short: 'Women MLAs',
            missing: NO_ASSEMBLY,
            know: [
              'Each row is the latest assembly election in the table: from 2014 in Jammu and Kashmir to 2025 in Bihar and Delhi. The rows do not describe one date.',
              'ECI’s October 2014 election schedule lists 87 constituencies for the former state of Jammu and Kashmir. MoSPI’s three women make up 3% after rounding with either 87 or 90 seats.',
              'The table does not include the assembly elections of 2024 in Haryana, Jammu and Kashmir, Jharkhand and Maharashtra, or of 2026 in Assam, Kerala, Puducherry, Tamil Nadu and West Bengal.',
              'MoSPI takes the counts from the Election Commission of India and rounds each share to a whole number. The India share, 9.46%, has two decimals.',
              'No assembly seats are reserved for women yet. The Constitution (One Hundred and Sixth Amendment) Act, 2023 reserves one third of them, from the delimitation that follows the next census.',
            ],
            processing: [
              'Read Table 5.4 of MoSPI, Women and Men in India 2025. Type the values from the page, because the table is an image.',
              'Check that men plus women equal the total in every row, and that the rows add up to the printed Total row: 3,721 men, 389 women and 4,110 seats. They do.',
              'Check each printed share against women divided by the total, rounded half up. All agree.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
  ],
  // LATER: the About band's side line ("How each election figure is made, where it breaks, and what is missing.") has no field.
  about: {
    intro:
      "ECI's reports are the source. We read archived copies of the original ECI pages.",
    publisher: [
      ['ECI', 'The Election Commission of India. Runs elections and publishes the results.'],
      ['MoSPI', 'Republishes the Lok Sabha series by sex and the women elected to state assemblies.'],
      ['Lok Sabha Secretariat', 'Counts women MPs.'],
      ['MoPR', 'The Ministry of Panchayati Raj. Counts elected panchayat representatives.'],
    ],
    frequency: [
      ['Lok Sabha', 'Elections every five years. Most recent in 2024.'],
      ['State assemblies', 'Each has its own five-year term.'],
      ['Women and Men in India', 'Yearly. The 2025 edition came out on 29 April 2026.'],
    ],
    revisions: [
      'Results are final when ECI declares them.',
      'Poll-day turnout for assembly elections is provisional: it excludes postal ballots and service voters.',
      'The Lok Sabha counts on this page are final.',
    ],
    breaks: [
      'Counts have no base year.',
      'The Lok Sabha state charts use 2024 boundaries. Assembly results use different election years.',
      'MoSPI dates the first general election, held October 1951 to February 1952, as 1952.',
    ],
    coverage: [
      ['Lok Sabha', 'All 543 seats. Surat was won unopposed in 2024, so turnout and votes cover 542 constituencies.'],
      ['Assembly elections', 'Delhi and Bihar (2025), and Assam, Kerala, Puducherry, Tamil Nadu and West Bengal (2026).'],
    ],
    missing: [
      'MoSPI gives no turnout or electors by sex for 1952 and 1957, and no turnout by sex for 1971.',
      'No assembly vote shares, and no Delhi 2025 turnout.',
      'No women in the Union Council of Ministers: MoSPI Table 5.1 does not add up (it gives 1 woman minister and a total of 0 for 1996).',
      'No comparison of women in parliaments: the World Bank series comes from the IPU, whose terms do not allow commercial reuse.',
      'No figures on how Parliament works: the Ministry of Parliamentary Affairs and sansad.in ask for permission before reuse.',
      'No ECI or MoSPI file states a reuse licence. MoPR allows reproduction with acknowledgement.',
    ],
  },
  // The board has six rows; rows that name two releases are split so each has its own link and date.
  sources: [
    { ...WMI_2025, release: 'Women and Men in India 2025, chapter 5, Tables 5.2, 5.3, 5.4, 5.6 and 5.7' },
    MOPR_PRI_2025,
    ECI_REPORT_20,
    ECI_REPORT_33,
    ECI_RESULTS_JUN_2024,
    ECI_RESULTS_DELHI_2025,
    ECI_RESULTS_BIHAR_2025,
    ECI_RESULTS_MAY_2026,
    ECI_RESULT_FALTA_2026,
    PIB_BIHAR_2025,
    PIB_ASSAM_KERALA_PUDUCHERRY_2026,
    PIB_TN_WB1_2026,
    PIB_WB2_2026,
    PIB_ECINET_2026,
  ],
  related: [
    { label: 'States: Tamil Nadu profile', href: '/states/tamil-nadu/' },
    { label: 'Population: Population growth by state', href: '/charts/population-growth-by-state/' },
    { label: 'How we check: derived figures', href: '/how-we-check/#hallmark' },
  ],
}

export default topic
