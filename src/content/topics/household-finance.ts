import type { Series, Source, Topic } from '../types'
import { adult, findex, groups, survey } from '../findex'
import { cams2022_23, camsApi, SECTORS, sexSeries, SMALL_SAMPLE_KNOW } from './living-standards'

// The monthly releases start in June 2021 (Id 1).
// Each month comes from the latest release that prints it; the board row names the latest.
// RBI gives no release date on these pages.
const RBI_PSI: Source = {
  publisher: 'RBI',
  release: 'Payment System Indicators, November 2026 (latest of 66 monthly releases from June 2021)',
  released: 'not stated',
  url: 'https://www.rbi.org.in/Scripts/PSIUserView.aspx?Id=66',
}

const cams = [cams2022_23, camsApi('indicator 14', 14)]
const ratios = 'trade-payments/payment-ratios.csv'
const stock = 'trade-payments/payment-infrastructure-monthly.csv'
const counts = { multiply: 1e5, scale: 'crore', decimals: 2, intlDecimals: 2 } as const
const monthly = {
  checked: '2026-12-29', sources: [RBI_PSI], status: ['Provisional'], nextRelease: 'not announced',
  know: ['RBI counts domestic transactions. It excludes failures, reversals and chargebacks. Each month uses the latest release that reports it.'],
} as const
const flows = [
  { key: 'atm', label: 'ATM cash', item: 'cash-withdrawal-at-atms', color: 's6' },
  { key: 'upi', label: 'UPI', item: 'upi', color: 'ink' },
] as const
const cards = [
  { key: 'credit', label: 'Credit', item: 'credit-cards', color: 's1' },
  { key: 'debit', label: 'Debit', item: 'debit-cards', color: 's2' },
] as const

const PSI_MONTHLY = 'trade-payments/payments-monthly.csv'
const PSI_ANNUAL = 'trade-payments/payments-annual.csv'
/** The systems the by-system chart compares, in its row order. */
const SYSTEMS = ['upi', 'neft', 'imps', 'rtgs', 'credit-cards', 'debit-cards']
const PAYMENT_YEARS = ['2020-21', '2021-22', '2022-23', '2023-24', '2024-25', '2025-26']
/** Payment counts: RBI publishes lakh transactions; the site reads them in crore. */
const LAKH_COUNT = { multiply: 1e5, scale: 'crore', decimals: 2 } as const
/** Convert RBI's ₹ crore to rupees before formatting in either number system. */
const CRORE_VALUE = { unit: '₹', multiply: 1e7, scale: 'lakh crore', decimals: 2 } as const
const PSI_PROCESSING = [
  'Read Parts I and II of each monthly RBI Payment System Indicators release, June 2021 to November 2026, from the HTML tables on rbi.org.in.',
  'Each release prints the last financial year, the same month a year earlier, the month before and the release month. Take each month and year from the latest release that prints it.',
  'Compare the first and the latest print of each month. RBI revised some rows. Internet-payment values changed the most, and card values by up to 3.01%. UPI, NEFT, RTGS and IMPS do not change.',
] as const

// NSS round 77, January to December 2019; assets and debt as on 30 June 2018. The press note is
// dated 10 Sep 2021; the PDF was created on 9 Sep 2021 and last changed on 10 Mar 2023.
const aidis2019: Source = {
  publisher: 'NSO, MoSPI',
  release: 'NSS Report No. 588, All India Debt & Investment Survey - 2019 (NSS round 77)',
  released: '2021-09-10',
  url: 'https://www.mospi.gov.in/sites/default/files/publication_reports/Report_no588-AIDIS-77R-SeptFinal_0.pdf',
}

const aidisPress: Source = {
  publisher: 'NSO, MoSPI',
  release: 'Press note, All India Debt & Investment Survey, NSS 77th round (January to December 2019)',
  released: '2021-09-10',
  url: 'https://www.mospi.gov.in/sites/default/files/press_release/press_note-AIDIS-240821.pdf',
}

const BANK = 'living-standards/bank-account-by-state.csv'

const AIDIS_STATE = 'living-standards/household-assets-and-debt-by-state.csv'
const AIDIS_INDIA = 'living-standards/household-assets-and-debt-india.csv'
const AIDIS_LENDER = 'living-standards/debt-by-credit-agency-india.csv'
const AIDIS_INTEREST = 'living-standards/debt-by-interest-rate-by-state.csv'

const CHECKED = '2026-11-25'

/** The six AIDIS household types, rural then urban, as the `household` column names them. */
const HOUSEHOLDS = [
  ['rural all', 'Rural, all households'],
  ['rural cultivator', 'Rural, cultivators'],
  ['rural non-cultivator', 'Rural, non-cultivators'],
  ['urban all', 'Urban, all households'],
  ['urban self-employed', 'Urban, self-employed'],
  ['urban others', 'Urban, other households'],
] as const

/** Interest bands of Summary Statement 10, as the CSV writes them. */
const INTEREST_BANDS = [
  ['nil', 'No interest'],
  ['less than 6', 'Under 6%'],
  ['6 to 10', '6% to 10%'],
  ['10 to 15', '10% to 15%'],
  ['15 to 20', '15% to 20%'],
  ['20 to 25', '20% to 25%'],
  ['25 to 30', '25% to 30%'],
  ['30 to 50', '30% to 50%'],
  ['50 to 100', '50% to 100%'],
  ['100 or more', '100% or more'],
] as const

const AIDIS_DATE_KNOW =
  'Values are as on 30 June 2018. The survey visited households from January to August 2019 and asked about their assets and debt on that date.'

const AIDIS_COMPARE_KNOW =
  'AIDIS counts all households, rural and urban. The NSS survey of agricultural households (NSS Report No. 587) counts only rural agricultural households. MoSPI says that the two debt figures are not comparable.'

/** Rural and urban debt by interest band for one kind of lender. The panel label names the lender. */
const interestSeries = (agency: string): Series[] =>
  SECTORS.map(([sector, label, color]) => ({
    key: `${sector}-${agency}`,
    label,
    color,
    file: AIDIS_INTEREST,
    where: { geography: 'india', sector, credit_agency: agency, interest_rate_band: INTEREST_BANDS.map(([b]) => b) },
    x: 'interest_rate_band',
  }))

const rbi = {
  publisher: 'RBI', release: 'Bulletin, Table 52(a), household financial assets and liabilities',
  released: '2026-11-25', url: 'https://www.rbi.org.in/',
}
const bis = {
  publisher: 'BIS', release: 'Total credit statistics, India', released: '2026-12-07',
  url: 'https://data.bis.org/topics/TOTAL_CREDIT',
}
const annual = {
  checked: '2026-12-29', sources: [rbi], status: ['Provisional'], provisionalPeriod: '2025-26', nextRelease: 'not announced',
  know: ['RBI Bulletin, November 2026, Table 52(a). RBI revised the first three financial years. Its figures for 2025–26 are preliminary. The series excludes land, housing and other physical assets.'],
} as const
const instruments = {
  'bank-deposits': 'Bank deposits', 'provident-and-pension': 'Provident and pension funds',
  'life-insurance': 'Life insurance', 'mutual-funds': 'Mutual funds', currency: 'Currency',
  'small-savings': 'Small savings', 'other-investments': 'Other investments', 'non-bank-deposits': 'Non-bank deposits', equity: 'Equity',
}
const years = ['2022-23', '2023-24', '2024-25', '2025-26']
const surveyNote = 'In 2024: 3,086 interviews, national margin ±2.1 percentage points.'

const topic: Topic = {
  slug: 'household-finance', name: 'Household finance', hindi: 'घरेलू वित्त',
  inspiration: { label: 'India Dispatch Research', href: 'https://data.indiadispatch.com/' },
  question: 'How do people in India pay, save and borrow?',
  standfirst: 'In 2024, nearly nine in ten people aged 15 and over in India had an account at a financial institution. About half made or received a digital payment. More people borrowed money than set any aside.',
  figures: [
    { chart: 'accounts-and-digital-payments', series: 'g20_any', label: 'Made or received a digital payment' },
    { chart: 'saving-money-in-india', series: 'save_any_t_d', label: 'Saved money in the past year' },
    { chart: 'borrowing-money-in-india', series: 'borrow_any_t_d', label: 'Borrowed money in the past year' },
  ],
  nextRelease: 'RBI publishes payment figures monthly. BIS plans to release debt figures on 15 March 2027.',
  parts: [
    {
      title: 'Who uses an account to pay or get paid?',
      lede: 'A salary paid into an account counts as a digital payment, even if the worker takes it all out in cash. The World Bank asks about the previous 12 months.',
      blocks: [
        { chart: {
          ...survey, kind: 'line', joined: true, slug: 'accounts-and-digital-payments', title: 'Account ownership and digital payments in India',
          subtitle: 'People aged 15 and over with a financial institution account or reporting a digital payment in the past year.',
          series: [adult('fiaccount_t_d', 'Account', 'slate'), adult('g20_any', 'Made or received', 's4')],
          note: 'Digital payments include transfers into accounts. In 2024: 3,086 interviews, margin ±2.1 percentage points.',
          processing: ['Compare accounts at banks or similar institutions across all five surveys. Use the published share making or receiving digital payments from 2014. Multiply both proportions by 100.'],
          related: ['digital-payments-made-and-received', 'rural-urban-accounts-by-state'],
        } },
        { chart: {
          ...survey, kind: 'line', joined: true, slug: 'digital-payments-made-and-received', title: 'Digital payments made and received in India',
          subtitle: 'People aged 15 and over who made or received digital payments in the past year. Groups overlap.',
          series: [adult('g20_made', 'Made', 's4'), adult('g20_received', 'Received', 's6'), adult('merchant_pay', 'Paid a merchant', 's2')],
          note: 'The merchant question began in 2021. In 2024: 3,086 interviews, margin ±2.1 percentage points.',
          processing: ['Multiply the three national proportions by 100. Merchant payments include digital payments in shops and online purchases paid for online. Do not add the shares.'],
        } },
        { chart: {
          ...survey, kind: 'line', joined: true, slug: 'accounts-and-payments-by-gender', title: 'Accounts and digital payments among women and men in India',
          subtitle: 'People aged 15 and over with a financial institution account, who made or received a digital payment, or who paid a merchant digitally in the past year.',
          tableCopy: {
            subtitle: 'Payments cover the past year. Gaps show men’s rates minus women’s, in percentage points.',
            note: 'The survey first asked about digital payments made or received in 2014 and merchant payments in 2021. Gaps use unrounded estimates. Subgroup margins of error are unavailable.',
          },
          series: (['women', 'men'] as const).flatMap(group2 => [
            ['fiaccount_t_d', 'Account'], ['g20_any', 'Digital payment'], ['merchant_pay', 'Paid a merchant'],
          ].map(([measure, name]): Series => ({
            key: `${group2}-${measure}`, label: `${group2 === 'women' ? 'Women' : 'Men'}: ${name}`,
            file: 'findex/india.csv', where: { measure: measure!, group2, status: 'estimate' }, color: group2 === 'women' ? 's2' : 's1',
          }))),
          note: 'Different samples each round. In 2024: 3,086 interviews. The national margin of error does not apply to either group.',
          processing: ['Multiply each estimate by 100. Use all women or all men aged 15 and over as the denominator. Subtract the estimate for women from the estimate for men before rounding. Digital payments include incoming transfers. The merchant question began in 2021.'],
          related: ['digital-merchant-payments-by-group', 'bank-accounts-women-and-men'],
        } },
        { chart: {
          ...groups, slug: 'digital-merchant-payments-by-group', title: 'Account ownership and digital payments to merchants by group in India, 2024',
          subtitle: 'People aged 15 and over with a financial institution account or who paid a merchant digitally in the past year.',
          series: [adult('fiaccount_t_d', 'Account', 'slate', true), adult('merchant_pay', 'Paid a merchant', 's2', true)], hollow: ['fiaccount_t_d'],
          related: ['accounts-and-digital-payments', 'saving-and-borrowing-by-group'],
        } },
      ],
    },
    {
      title: 'How does account ownership vary by state?',
      lede: 'India’s 2022–23 survey starts at age 18 and includes mobile money accounts. Its figures cannot be compared directly with the World Bank estimates above.',
      blocks: [
        { chart: {
          kind: 'dots', slug: 'rural-urban-accounts-by-state', title: 'Rural and urban account ownership by state, 2022-23',
          subtitle: 'Adults aged 18 and over with an account, alone or jointly.',
          punches: { office: 'NSO', unit: '% of adults', period: '2022-23' }, sources: cams, checked: '2026-12-29',
          status: ['Survey estimate'], format: { unit: '%', decimals: 1 }, axis: { min: 50, max: 100 },
          note: 'Some states and territories had small samples.',
          series: SECTORS.map(([sector, label, color]): Series => ({
            key: sector, label, color, file: BANK, where: { sex: 'person', sector }, x: 'geography',
          })),
          map: { series: 'rural', scale: 'seq' },
          know: ['The survey covered July 2022 to June 2023. An account need not be active. The urban sample included only 80 households in Chandigarh.'],
          processing: ['Use the published estimates for all adults in each sector in NSS Report 590, Table 12. Keep the national estimate separate from the state and territory rows.'],
          related: ['bank-accounts-women-and-men', 'internet-use-women-and-men'],
        } },
        {
          chart: {
            kind: 'dots',
            slug: 'bank-accounts-women-and-men',
            checked: CHECKED,
            title: 'Bank and mobile money accounts by state, women and men, 2022-23',
            subtitle: 'Share of people aged 18 and over with an account, alone or jointly, by state and UT.',
            punches: { office: 'MoSPI', unit: '% aged 18+', period: '2022-23' },
            status: ['Survey estimate'],
            note: 'Accounts in a bank, another financial institution or with a mobile money provider. Small states and UTs have small samples.',
            sources: cams,
            format: { unit: '%', decimals: 1 },
            by: 'geography',
            pin: ['india'],
            sortBy: 'female',
            axis: { min: 50, max: 100 },
            map: { series: 'female', scale: 'seq', better: 'high' },
            series: sexSeries(BANK, { measure: 'has a bank or mobile money account', age_group: '18+' }),
            know: [
              'An account counts if the person holds it alone or jointly with someone else.',
              'The share of women with an account was lowest in Manipur (78.9%) and Meghalaya (80.3%).',
              SMALL_SAMPLE_KNOW,
            ],
            processing: [
              'Read indicator 14 of NSS round 79, survey code 1, from the eSankhyiki API.',
              'Check every value in Table 12 of NSS Report No. 590. All 333 agree.',
              'Match state names to the site geography table.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'How does UPI compare with other ways to pay?',
      lede: 'The Reserve Bank of India (RBI) counts transactions, including business payments. One person can make many transfers on the Unified Payments Interface (UPI). Real Time Gross Settlement (RTGS) handles large transfers.',
      blocks: [
        {
          chart: {
            kind: 'bars',
            slug: 'digital-payments-by-system',
            checked: '2026-12-29',
            title: 'Digital payments by system, India, 2020-21 to 2025-26',
            subtitle: 'Domestic payment counts and values at current prices, April to March.',
            punches: { office: 'RBI', unit: 'crore · ₹ lakh crore', period: '2025-26' },
            status: ['Provisional'],
            note: 'Each panel has its own scale.',
            tableCopy: { unit: 'payments · ₹', subtitle: 'Domestic payments from April to March. Values in ₹ trillion (lakh crore) at current prices.', note: '' },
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
            series: ['volume', 'value'].flatMap(measure => PAYMENT_YEARS.map(period => ({
              key: `${measure}-${period}`, label: period, color: period === '2025-26' ? 'ink' as const : 'other' as const,
              hidden: period !== '2020-21' && period !== '2025-26', file: PSI_ANNUAL, where: { item: SYSTEMS, measure, period },
              format: measure === 'volume' ? LAKH_COUNT : CRORE_VALUE,
            }))),
            panels: [
              { label: 'Number of payments', tableLabel: 'Payments', series: PAYMENT_YEARS.map(year => `volume-${year}`), own: true },
              { label: 'Value of payments', tableLabel: 'Value', series: PAYMENT_YEARS.map(year => `value-${year}`), own: true },
            ],
            know: [
              'UPI and IMPS are instant transfers between bank accounts. NEFT settles transfers in batches through the day. RTGS settles each transfer at once, one by one, and carries large sums.',
              'Card payments cover cards issued by scheduled commercial banks (without regional rural banks) and payments banks.',
              'The financial year runs April to March. RBI marks every Payment System Indicators release as provisional.',
              'RBI counts only domestic financial transactions.',
            ],
            processing: [
              ...PSI_PROCESSING,
              'Check UPI volume and RTGS value for 2025-26 against the November 2026 release.',
              'Show the number in crore and the value in ₹ lakh crore. RBI publishes lakh transactions and ₹ crore.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          chart: {
            kind: 'line',
            slug: 'upi-transactions',
            editorial: { form: 'payments', reason: 'Index both series to the same month and keep rupee amounts for context.' },
            checked: '2026-12-29',
            title: 'UPI payments in India, June 2020 to November 2026',
            subtitle: 'Number and value of Unified Payments Interface (UPI) transactions each month, all India. Value at current prices.',
            tableCopy: { unit: 'payments · ₹', subtitle: 'Monthly domestic UPI payments at current prices, June 2020 to November 2026.' },
            punches: { office: 'RBI', unit: 'crore · ₹ lakh crore', period: 'NOV 2026' },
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
              'Check both November totals against the November 2026 release. Compare each month with November 2020, six years before the latest reading.',
              'Show the number in crore and the value in ₹ lakh crore. RBI publishes lakh transactions and ₹ crore.',
            ],
            nextRelease: 'not announced',
          },
        },
        { chart: {
          ...monthly, kind: 'line', slug: 'upi-and-atm-withdrawals', title: 'UPI transactions and ATM withdrawals in India',
          subtitle: 'Domestic transactions each month. UPI includes transfers between people.',
          punches: { office: 'RBI', unit: 'transactions', period: 'Nov 2026' }, format: counts,
          series: flows.map(({ item, ...s }) => ({ ...s, file: PSI_MONTHLY, where: { item, measure: 'volume' } })),
          processing: ['Take UPI transactions and all ATM withdrawals from RBI’s monthly totals. Multiply counts in lakh by 100,000. Divide each count by the same month a year earlier, subtract one and multiply by 100.'],
          related: ['upi-transactions', 'digital-payments-by-system', 'average-transaction-size'],
        } },
        { chart: {
          ...monthly, kind: 'line', slug: 'payment-qr-codes-and-terminals', title: 'Payment QR codes and card terminals in India',
          subtitle: 'Static UPI codes, Bharat QR codes and point-of-sale terminals at month end.',
          punches: { office: 'RBI', unit: 'codes or terminals', period: 'Nov 2026' }, format: counts,
          series: [
            { key: 'pos', label: 'Terminals', color: 's1', file: stock, where: { item: 'pos-terminals' } },
            { key: 'bharat', label: 'Bharat QR', color: 's2', file: stock, where: { item: 'bharat-qr' } },
            { key: 'upi', label: 'UPI QR', color: 'ink', file: stock, where: { item: 'upi-qr' } },
          ],
          note: 'RBI began counting static UPI codes in September 2020. A shop can have several codes.',
          processing: ['Read end-of-month stocks from part III. Leave the first three UPI observations blank. Exclude codes generated for a single payment.', 'Add the three largest monthly increases in static UPI codes and divide by the increase from September 2020 to November 2026.'],
        } },
      ],
    },
    {
      title: 'How do credit and debit card payments differ?',
      lede: 'People can hold several cards and leave some unused. The average per card includes those unused cards. The average per payment counts only transactions.',
      blocks: [
        {
          chart: {
            kind: 'line',
            slug: 'card-payments',
            checked: '2026-12-29',
            title: 'Credit and debit card payments in India, June 2020 to November 2026',
            subtitle: 'Number and value of credit and debit card payments each month, all India. Value at current prices.',
            tableCopy: { unit: 'payments · ₹' },
            punches: { office: 'RBI', unit: 'crore · ₹ lakh crore', period: 'NOV 2026' },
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
              'Check credit and debit card volumes against the November 2026 release.',
              'Show the number in crore and the value in ₹ lakh crore. RBI publishes lakh transactions and ₹ crore.',
            ],
            nextRelease: 'not announced',
          },
        },
        { chart: {
          ...monthly, kind: 'line', slug: 'payments-per-card', title: 'Cards outstanding and payments per card in India',
          subtitle: 'Domestic card payments exclude ATM withdrawals.',
          punches: { office: 'RBI', unit: 'cards · payments per card', period: 'Nov 2026' },
          series: [
            ...cards.map(({ item, ...s }) => ({ ...s, key: `${s.key}-count`, file: stock, where: { item }, format: counts })),
            ...cards.map(({ item, ...s }) => ({ ...s, file: ratios, where: { item, measure: 'frequency' }, format: { decimals: 4 } })),
          ],
          panels: [{ label: 'Cards outstanding', series: ['credit-count', 'debit-count'], own: true }, { label: 'Payments per card', series: ['credit', 'debit'], own: true }],
          processing: ['Divide domestic payments in the month by cards outstanding at month end for each card type. Both counts are in lakh. The denominator includes inactive cards.'],
          related: ['card-payments', 'average-transaction-size'],
        } },
        { chart: {
          ...monthly, kind: 'line', slug: 'average-transaction-size', title: 'Average amounts per payment and ATM withdrawal in India',
          subtitle: 'Rupees per domestic transaction at current prices.',
          punches: { office: 'RBI', unit: '₹ per transaction', period: 'Nov 2026' }, format: { unit: '₹', decimals: 0 },
          series: [...cards, ...flows].map(({ item, ...s }) => ({ ...s, label: item.endsWith('-cards') ? `${s.label} card` : s.label, file: ratios, where: { item, measure: 'mean' } })),
          processing: ['Divide the total rupees by the transaction count for each month and method. Multiply the ratio of crore to lakh by 100. Round to the nearest paise.'],
          related: ['card-payments', 'upi-and-atm-withdrawals'],
        } },
      ],
    },
    {
      title: 'Who saves and who borrows?',
      lede: 'The same person can do both in a year. In the World Bank survey, putting cash aside at home counts as saving. A loan from a relative counts as borrowing.',
      blocks: [
        { chart: {
          ...survey, kind: 'line', joined: true, slug: 'saving-money-in-india', title: 'Saving money in India, by method',
          subtitle: 'People aged 15 and over who set money aside in the past year.', note: `The survey first asked about saving by any method in 2014. ${surveyNote}`,
          series: [adult('save_any_t_d', 'Any method', 's2'), adult('fin17a', 'At an institution', 'slate')],
          processing: ['Use the national estimates for saving by any method and at banks or similar financial institutions. Exclude the separate mobile money criterion introduced in 2021. Multiply proportions by 100.'],
          related: ['borrowing-money-in-india', 'household-financial-saving'],
        } },
        { chart: {
          ...survey, kind: 'line', joined: true, slug: 'borrowing-money-in-india', title: 'Borrowing money in India, by source',
          subtitle: 'People aged 15 and over who borrowed in the past year.', note: `Credit card use counts even if repaid in full. ${surveyNote}`,
          series: [adult('borrow_any_t_d', 'Any source', 's1'), adult('fin22a_22g', 'Institution or card', 'slate')],
          processing: ['Multiply the national proportions by 100. The narrower series covers borrowing from a financial institution or using a credit card. Keep that definition in all rounds, excluding the mobile money criterion added in 2021.'],
          related: ['household-debt-by-state', 'household-and-company-debt'],
        } },
        { chart: {
          ...groups, slug: 'saving-and-borrowing-by-group', title: 'Saving and borrowing by group in India, 2024',
          subtitle: 'People aged 15 and over in the past year. The same person can appear in both groups.',
          series: [adult('save_any_t_d', 'Saved', 's2', true), adult('borrow_any_t_d', 'Borrowed', 's1', true)], hollow: ['borrow_any_t_d'],
        } },
      ],
    },
    {
      title: 'Where do households invest their savings?',
      lede: 'RBI measures how much money households put into financial assets each year. These totals exclude land and housing. They do not tell us how many people invested.',
      blocks: [
        { chart: {
          ...annual, kind: 'line', slug: 'household-financial-saving', title: 'Household financial saving in India',
          subtitle: 'Net additions to financial assets and liabilities during each financial year, as a share of GDP.',
          punches: { office: 'RBI', unit: '% of GDP', period: '2025-26' }, format: { unit: '%', decimals: 1 },
          series: ([
            { key: 'assets', label: 'Assets', color: 's2', measure: 'assets' },
            { key: 'liabilities', label: 'Liabilities', color: 's1', measure: 'liabilities' },
            { key: 'net', label: 'Net saving', color: 'ink', measure: 'net-saving' },
          ] as const).map(({ measure, ...s }) => ({ ...s, file: 'savings/household-financial-flows.csv', where: { measure, unit: 'percent of GDP' } })),
          processing: ['Read annual shares of GDP from rows I, II and III. Use the revised GDP base of 2022–23 throughout. Check that assets less liabilities match net saving within rounding.'],
          related: ['household-investments', 'household-and-company-debt'],
        } },
        { chart: {
          ...annual, kind: 'dots', by: 'instrument', rowHead: 'Asset', labels: instruments, order: Object.keys(instruments),
          slug: 'household-investments', title: 'Household investment by financial asset in India',
          subtitle: 'Net additions each financial year at current prices.',
          tableCopy: { subtitle: 'Net additions at current prices in ₹ trillion (lakh crore).', unit: '₹ trillion (lakh crore)' },
          punches: { office: 'RBI', unit: '₹', period: '2025-26' }, format: { unit: '₹', multiply: 1e7, scale: 'lakh crore', decimals: 2 },
          series: years.map((period, i): Series => ({ key: period, label: period, color: (['other', 's4', 's6', 'ink'] as const)[i]!, file: 'savings/household-investments.csv', where: { period } })),
          note: 'Negative values mean net withdrawals or sales, not investment losses.',
          processing: ['Use nine non-overlapping components of financial assets. Subtract mutual funds and equity from investments to obtain other investments. Include the Public Provident Fund with provident and pension funds only. Check the sum against total financial assets.', 'Divide net additions to mutual funds by net additions to bank deposits in the same year and multiply by 100. This compares two flows across all households, not how one household invests.'],
        } },
      ],
    },
    {
      title: 'How much do households owe?',
      lede: 'A loan can stay on the books for years. The Bank for International Settlements (BIS) compares the amount still owed at the end of each quarter with India’s output over the previous four quarters.',
      blocks: [
        { chart: {
          kind: 'line', slug: 'household-and-company-debt', title: 'Household and non-financial company debt in India',
          subtitle: 'Debt outstanding at quarter-end as a share of GDP. Companies exclude financial firms.',
          checked: '2026-12-29', nextRelease: '2027-03-15', sources: [bis], status: ['Modelled estimate'],
          punches: { office: 'BIS', unit: '% of GDP', period: 'Apr-Jun 2026' }, format: { unit: '%', decimals: 1 },
          series: [
            { key: 'companies', label: 'Companies', color: 's4', file: 'savings/private-debt-quarterly.csv', where: { sector: 'non-financial-companies' } },
            { key: 'households', label: 'Households', color: 'ink', file: 'savings/private-debt-quarterly.csv', where: { sector: 'households' } },
          ],
          note: 'Households include nonprofits serving them. Companies include public enterprises.',
          know: ['BIS uses bank lending to estimate the quarterly path between annual observations and to extend recent estimates. These ratios do not measure repayments or the share of households with debt.'],
          processing: ['Use BIS total credit statistics for India, all lenders, at market value, adjusted for breaks. Start in the last quarter of 2011, when financial accounts replaced personal loans as the basis for household debt.'],
          related: ['household-debt-by-state', 'household-financial-saving'],
        } },
        { text: 'For a state breakdown, India’s debt survey takes us back to 30 June 2018. It counted households with unpaid loans on that date. A family that borrowed and repaid a loan before then would not count as being in debt.' },
        {
          chart: {
            kind: 'dots',
            slug: 'household-debt-by-state',
            checked: CHECKED,
            title: 'Households in debt by state, rural and urban, 2018',
            subtitle: 'Share of households with any outstanding cash debt on 30 June 2018, by state and UT.',
            punches: { office: 'MoSPI', unit: '% households', period: '30 Jun 2018' },
            status: ['Survey estimate'],
            note: 'All households, as on 30 June 2018. Jammu and Kashmir includes Ladakh. Small states and UTs have small samples.',
            sources: [aidis2019, aidisPress],
            format: { unit: '%', decimals: 1 },
            by: 'geography',
            pin: ['india'],
            sortBy: 'rural',
            axis: { min: 0, max: 70 },
            map: { series: 'rural', scale: 'seq' },
            missing: { ladakh: 'Part of Jammu and Kashmir in 2018', 'dnh-dd': 'Two separate UTs in 2018' },
            series: SECTORS.map(([sector, label, color]) => ({
              key: sector,
              label,
              color,
              file: AIDIS_STATE,
              where: { sector, household_type: 'all', measure: 'incidence of indebtedness' },
              x: 'geography',
            })),
            know: [
              AIDIS_DATE_KNOW,
              'A household counts as in debt if it owed any cash loan, to a bank, a moneylender, relatives or anyone else. Loans in kind and unpaid bills do not count.',
              AIDIS_COMPARE_KNOW,
              'In villages, 40.3% of cultivator households and 28.2% of other households were in debt. A cultivator household operated at least 0.002 hectare of land in the last year.',
              'MoSPI gives relative standard errors for 18 major states only. For the rural share, the error was 2.89% for India, but 24.02% for Chhattisgarh and 19.27% for Haryana.',
              'In 2018, Dadra and Nagar Haveli and Daman and Diu were two UTs, so the chart has no value for the merged UT. Jammu and Kashmir includes Ladakh.',
            ],
            processing: [
              'Read Summary Statement 2 of NSS Report No. 588 from the PDF text: all households, rural and urban.',
              'Check every value against the "All" column of Summary Statement 7, and the India values against Statement 3.8 and the press note. All agree.',
              'Leave out Dadra and Nagar Haveli and Daman and Diu, two UTs in 2018. Match state names to the site geography table.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          chart: {
            kind: 'bars',
            slug: 'household-assets-and-debt',
            checked: CHECKED,
            title: 'Household assets and debt in India by type of household, 2018',
            subtitle: 'Average value of assets and average outstanding cash debt per household on 30 June 2018, rupees.',
            punches: { office: 'MoSPI', unit: '₹ per household', period: '30 Jun 2018' },
            status: ['Survey estimate'],
            note: 'Rupees at the values of 30 June 2018. Debt per indebted household counts only households in debt.',
            sources: [aidis2019, aidisPress],
            format: { unit: '₹' },
            by: 'household',
            rowHead: 'Household',
            order: HOUSEHOLDS.map(([h]) => h),
            labels: Object.fromEntries(HOUSEHOLDS),
            series: [
              { key: 'assets', label: 'Average value', color: 'ink', file: AIDIS_INDIA, where: { measure: 'average value of assets' } },
              { key: 'debt', label: 'Average per household', color: 's3', file: AIDIS_INDIA, where: { measure: 'average debt' } },
              { key: 'debt-indebted', label: 'Average per household in debt', color: 's2', file: AIDIS_INDIA, where: { measure: 'average debt per indebted household' } },
            ],
            panels: [
              { label: 'Assets', series: ['assets'], own: true },
              { label: 'Debt', series: ['debt', 'debt-indebted'], own: true },
            ],
            know: [
              AIDIS_DATE_KNOW,
              'Assets include land, buildings, livestock, farm and business equipment, vehicles, and financial assets such as deposits, shares and loans given. Standing crops and stocks of goods are not assets.',
              'Debt is outstanding cash loans, with the interest due. Loans in kind are not counted.',
              'Rural households are cultivators, who operated at least 0.002 hectare of land in the last year, or non-cultivators. Urban households are self-employed or other households.',
              'Debt was 3.8% of the value of assets for rural households and 4.4% for urban households.',
              AIDIS_COMPARE_KNOW,
            ],
            processing: [
              'Read average debt and debt per indebted household from Statement 3.8 of NSS Report No. 588.',
              'Read the average value of assets from the press note of 10 Sep 2021, which gives it in rupees. The report gives it in thousand rupees.',
              'Check that each value rounds to the thousand-rupee value in Summary Statement 2. All agree.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          text: 'The next two charts count rupees owed. A large loan carries more weight than a small one.',
        },
        {
          chart: {
            kind: 'bars',
            slug: 'household-debt-by-lender',
            checked: CHECKED,
            title: 'Household debt by type of lender in India, 2018',
            subtitle: 'Share of outstanding cash debt on 30 June 2018, by household type.',
            punches: { office: 'MoSPI', unit: '% of debt', period: '30 Jun 2018' },
            status: ['Survey estimate'],
            note: 'Banks and self-help groups are institutional lenders. Moneylenders, relatives and friends are non-institutional.',
            sources: [aidis2019, aidisPress],
            format: { unit: '%', decimals: 1 },
            by: 'household',
            rowHead: 'Household',
            stacked: true,
            order: HOUSEHOLDS.map(([h]) => h),
            labels: Object.fromEntries(HOUSEHOLDS),
            series: [
              { key: 'institutional', label: 'Institutional lenders', color: 's2', file: AIDIS_LENDER, where: { credit_agency: 'all institutional agencies' } },
              { key: 'non-institutional', label: 'Non-institutional lenders', color: 's3', file: AIDIS_LENDER, where: { credit_agency: 'all non-institutional agencies' } },
            ],
            know: [
              AIDIS_DATE_KNOW,
              'Institutional lenders are banks, co-operative societies and banks, insurance companies, provident funds, employers, financial institutions, NBFCs including microfinance institutions, and self-help and joint liability groups.',
              'Non-institutional lenders are landlords, agricultural and professional moneylenders, input suppliers, relatives and friends, chit funds, and market commission agents and traders.',
              'In villages, scheduled commercial banks held 41.9% of household debt and professional moneylenders 16.5%. In towns, banks held 68.4%.',
              'The two shares may not add up to 100% because of rounding.',
            ],
            processing: [
              'Read Statement 3.12 of NSS Report No. 588 from the PDF text.',
              'Check that the lenders add up to each total, and that the totals equal the India row of Summary Statement 8. All agree.',
            ],
            nextRelease: 'not announced',
          },
        },
        {
          chart: {
            kind: 'bars',
            slug: 'household-debt-by-interest-rate',
            checked: CHECKED,
            title: 'Household debt by rate of interest in India, 2018',
            subtitle: 'Share of outstanding cash debt in each band of annual interest on 30 June 2018, by type of lender, rural and urban.',
            punches: { office: 'MoSPI', unit: '% of debt', period: '30 Jun 2018' },
            status: ['Survey estimate'],
            note: 'Each lender type has separate rural and urban totals. NSO does not say which band includes a rate of exactly 20% or 25%. A share of 0.0% means a negligible amount.',
            sources: [aidis2019, aidisPress],
            format: { unit: '%', decimals: 1 },
            by: 'interest_rate_band',
            rowHead: 'Interest a year',
            order: INTEREST_BANDS.map(([b]) => b),
            labels: Object.fromEntries(INTEREST_BANDS),
            series: [...interestSeries('institutional'), ...interestSeries('non-institutional')],
            panels: [
              { label: 'Institutional lenders', series: ['rural-institutional', 'urban-institutional'] },
              { label: 'Non-institutional lenders', series: ['rural-non-institutional', 'urban-non-institutional'] },
            ],
            know: [
              AIDIS_DATE_KNOW,
              'MoSPI groups each loan by its actual annual rate of interest, in the bands of the chart.',
              'Across all lenders, 16.5% of rural household debt was in the band of 20% to 25% a year.',
              'Institutional and non-institutional lenders are defined as in the chart of debt by lender.',
            ],
            processing: [
              'Read the India rows of Summary Statement 10 of NSS Report No. 588 from the PDF text.',
              'Check them against Statement 3.15, and check that each row adds up to 100% within rounding. All agree.',
            ],
            nextRelease: 'not announced',
          },
        },
      ],
    },
    {
      title: 'Who could raise money in an emergency?',
      lede: 'In 2024, three in ten people told the World Bank they could raise the money within a month with some or no difficulty. They could draw on savings, ask for help or take a loan.',
      blocks: [{ chart: {
        ...groups, slug: 'emergency-money', title: 'Access to emergency money in India by group',
        subtitle: 'People aged 15 and over who could raise the money in 30 days with some or no difficulty.',
        hollow: ['2021'],
        series: ['2021', '2024'].map((period): Series => ({
          file: 'findex/india.csv', key: period, label: period, color: period === '2021' ? 'slate' : 's4',
          where: { period, status: 'estimate', measure: 'fin24aSD_ND' },
        })),
        note: 'The amount is 5% of gross national income per person. No rural or urban split in 2021. Subgroup margins of error are unavailable.',
        processing: ['Use the published 30-day measure for each group, including “somewhat difficult” and “not difficult at all”. Multiply proportions by 100. Earlier surveys asked a different question.'],
      } }],
    },
  ],
  about: {
    publisher: [
      ['World Bank', 'Global Findex surveys of people aged 15 and over.'],
      ['NSO, MoSPI', 'Account ownership by state and the All India Debt and Investment Survey.'],
      ['RBI', 'Domestic payments, cards, payment infrastructure and household financial assets and liabilities.'],
      ['BIS', 'Outstanding household and company debt.'],
    ],
    frequency: [
      ['World Bank', 'Five surveys between 2011 and 2024.'],
      ['NSO', 'Account ownership in 2022–23. The 2019 debt survey asked about 30 June 2018.'],
      ['RBI', 'Monthly payments and annual financial flows.'],
      ['BIS', 'Quarterly.'],
    ],
    revisions: [
      'RBI marks payments as provisional. We use the latest figures for each month. RBI revised household flows through 2024–25. The 2025–26 figures are preliminary.',
      'BIS may revise quarterly estimates as financial accounts arrive.',
    ],
    breaks: [
      'RBI changed how it counted card payments in November 2019. The monthly series starts in June 2020. Annual household flows use the 2022–23 GDP base.',
      'The BIS household measure changed in late 2011. We start with the new definition.',
    ],
    coverage: [
      ...survey.know,
      'NSO counts bank and mobile money accounts from age 18. Its debt survey covers all households, unlike the separate survey of agricultural households.',
      'RBI excludes failed payments, chargebacks and reversals. Financial saving excludes physical assets.',
    ],
    missing: [
      'Findex first asked the current emergency question in 2021. The rural and urban breakdown starts in 2024.',
      'RBI did not report static UPI codes before September 2020.',
      'In 2018, Jammu and Kashmir included Ladakh. Dadra and Nagar Haveli and Daman and Diu were separate territories with no combined debt estimate.',
    ],
  },
  sources: [findex, ...cams, RBI_PSI, rbi, bis, aidis2019, aidisPress],
  related: [
    { label: 'Living standards: household spending', href: '/living-standards/' },
    { label: 'Economy: income per person', href: '/charts/income-per-person-by-state/' },
    { label: 'Agriculture: farm household debt', href: '/charts/farm-households-in-debt-by-state/' },
  ],
}

export default topic
