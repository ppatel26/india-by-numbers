type Review = {
  label: string
  question: string
  issue: string
  decision: string
  evidence: string
  card?: string
  reference?: boolean
  limit?: string
}

export const reviews: Record<string, Review> = {
  '151': {
    label: 'Patents by field', question: 'Did similar filing counts go with similar numbers of grants?',
    issue: 'The shared scale fixes the original’s unequal bars, but all nine rows look equally important. The two fields in the headline are halfway down.',
    decision: 'Use teal only for communication and biomedicine. Keep all nine fields in filing order, with grants on the same scale.',
    evidence: 'Communication: 10,120 filings. Biomedicine: 10,316. Divide the grant counts, 6,723 by 2,701, to get 2.49. Most grants concern earlier filings.',
    card: '06-use-color-intentionally',
  },
  '050': {
    label: 'UPI payments', question: 'What happened to the average payment as UPI grew?',
    issue: 'The two lines share a starting value, but 12.3× and 8.2× alone cannot tell a reader what people paid.',
    decision: 'Keep all 77 months and label the lines directly. Add the two October totals and the average payment in rupees below the plot.',
    evidence: 'Divide rupees in crore by transactions in lakh and multiply by 100. October 2020: 386,107 ÷ 20,716.19 × 100 = ₹1,864. October 2026: 3,152,929 ÷ 254,666.92 × 100 = ₹1,238.',
    card: '55-annotate-your-chart',
  },
  '170': {
    label: 'Court convictions', question: 'Do similar police charge-sheet rates go with similar conviction rates?',
    issue: 'Seven rows separate the two places. On a phone, readers lose sight of the column headings before they reach either one.',
    decision: 'Put the pair first. List the rest by conviction rate. Separate the two denominators and remove the line between police and court cases.',
    evidence: 'Puducherry and West Bengal: 91.0% and 90.6% of cases closed by police. Convictions: 87.9% and 7.1% of trials completed, a gap of 80.8 percentage points. The trials can concern older cases.',
    card: '40-group-what-belongs-together',
  },
  '065': {
    label: 'Unpaid housework', question: 'How large was the daily housework gap in each survey?',
    issue: 'The reader has to subtract two pairs of bars. A one-minute difference cannot establish a trend.',
    decision: 'Lead with the persistent gap in hours. Keep each signed gap and both participant averages in minutes.',
    evidence: 'Women minus men: 315 − 95 = 220 minutes in 2019. In 2024, 305 − 86 = 219. Each average covers only people who did the activity.',
    limit: 'The table does not give participant counts or sampling errors. A one-minute difference need not be a real change.',
    card: '55-annotate-your-chart',
  },
  '206': {
    label: 'Monsoon rainfall', question: 'Did Central India’s dry June mean a dry season?',
    issue: 'The last column looks like one more month. The biggest reversal is buried in the fourth row.',
    decision: 'Order rows by the seasonal departure. Leave a gap before the season column. Keep the signed values so colour is optional.',
    evidence: 'Central India went from −50.3% in June to +33.0% in July. The published season figure is −2.6%. Averaging the four percentages would give −7.675% because the monthly baselines differ.',
    card: '47-reorder-your-heatmap',
  },
  '097': {
    label: 'Farm income and debt', question: 'How different were debt rates at nearly identical state incomes?',
    issue: 'The draft gives every dot the same weight. On phones most dots have no name, and readers cannot hover over a saved image to identify them.',
    decision: 'Name all 28 places. Highlight Kerala and Mizoram in teal and bold. Give the phone plot more height and use short lines to connect crowded labels to their dots.',
    evidence: 'Monthly income: ₹17,964 in Mizoram and ₹17,915 in Kerala, a ₹49 difference. Shares in debt: 8.0% and 69.9%. These are state averages.',
    limit: 'The table does not give state sample sizes. It cannot explain a household’s decision to borrow.',
    card: '36-labels-off-the-data',
  },
  '055': {
    label: 'Current account', question: 'Which flows offset the goods deficit in 2025–26?',
    issue: 'The running total crosses zero after private transfers. The draft labels the flows but leaves that turning point unmarked.',
    decision: 'Label the US$24.1 billion subtotal at the crossing. Keep the final deficit anchored to zero. Use Original for the twenty-year history.',
    evidence: 'US$ billion: −337.288 + 216.615 + 144.794 = +24.121. Subtract 48.208 and 1.278 to reach −25.365, the published balance.',
    card: '55-annotate-your-chart',
  },
  '058': {
    label: 'Goods exports', question: 'Which of the ten leading export groups added the most dollars?',
    issue: 'Sorting by the latest value puts petroleum between the two biggest gains. The bars encode gains, so the order works against them.',
    decision: 'Rank by the dollar increase and keep both years. The largest percentage increase and largest dollar gain belong to different groups.',
    evidence: 'US$ billion: engineering rose from 76.7196 to 122.4338, up 45.7142. Electronics rose from 11.0933 to 47.9623, up 36.8690 or 332%.',
    card: '01-rank-your-barplot',
  },
  '069': {
    label: 'Jobs by industry', question: 'Which industries gained employment share as agriculture’s share fell?',
    issue: 'Two endpoints hide the rebound in agricultural work between 2018–19 and 2020–21. Even the five dates in the Iris image miss it.',
    decision: 'Compare changes on one scale, then restore every survey below. The separate scales in the history show shape only. Breaks mark changes in method.',
    evidence: 'Agriculture: 64.9% to 43.0%, down 21.9 points. Construction: 3.2% to 12.0%, up 8.8. Agriculture rose from 42.5% to 46.5% during the intervening rebound.',
    limit: 'The series spans survey redesigns. The table does not give sample sizes by industry.',
    card: '25-avoid-cherry-picking',
  },
  '004': {
    label: 'Age and sex, 1961', question: 'At what ages did women outnumber men?',
    issue: 'At 60 and above both counts round to 12.36 million. The draft prints a gap of −0.00, which makes the claim of a single exception hard to check.',
    decision: 'Keep age order and use a third decimal in millions. Only the 20–24 bar goes to the right of zero.',
    evidence: 'Ages 20–24: 19,133,698 women minus 18,198,855 men = +934,843. Ages 60 and above: 12,355,422 minus 12,356,687 = −1,265.',
    card: '50-round-your-numbers',
  },
  '137': {
    label: 'Private coaching', question: 'Where did the survey put private coaching above 50%?',
    issue: 'The colours change between Bihar and Manipur, but the comparison has no visible halfway mark.',
    decision: 'Draw the 50% line and keep every state and territory. Treat the four values above it as estimates.',
    evidence: 'Tripura 78.6%, West Bengal 74.6%, Odisha 57.1%, Bihar 52.5%. Manipur follows at 47.8%. India: 27.0%.',
    limit: 'The survey was not designed for state estimates. The table lacks the sample sizes needed to assess precision around 50%.',
    card: '55-annotate-your-chart',
  },
  '105': {
    label: 'Maternal mortality', reference: true, question: 'What do we know about the trend and the distance to the target?',
    issue: 'Iris joins two missing bulletins. The draft restores the break, but on a phone the target label crosses the end of the line.',
    decision: 'Keep the reference chart and the gap. Move the target label below the rule. The original chronology matters more than a headline about the endpoints.',
    evidence: 'There are no estimates for 2012–14 or 2013–15. The last three estimates are 88, 88 and 87 deaths per 100,000 live births. The target is below 70.',
    limit: 'These periods overlap. The table does not establish a statistically significant fall from 88 to 87.',
    card: '36-labels-off-the-data',
  },
  '135': {
    label: 'School spending', reference: true, question: 'Can readers compare spending in their state with nearby states?',
    issue: 'The ranking makes Chandigarh look like a clear leader. Its estimate has no rural sample and a relative standard error above 25%.',
    decision: 'Keep the original map, its uncertainty markers and a descriptive title. The geography helps readers find their state without treating this as a league table.',
    evidence: '₹49,711 in Chandigarh divided by ₹25,720 in Haryana is 1.93. The ratio alone says nothing about the precision of either survey estimate.',
    limit: 'The survey was not designed for state estimates. The export lacks state sample sizes.',
  },
  '001': {
    label: 'Population history', reference: true, question: 'Where do census counts end and projections begin?',
    issue: 'A 215 million headline gives a projection and an observed count the same prominence. It also reduces a century of census history to one interval.',
    decision: 'Keep the original dated milestones and the dashed projection. The descriptive title suits a historical lookup.',
    evidence: 'The projected figure is in thousands. Multiply 1,425,908 by 1,000 and subtract the 2011 count of 1,210,854,977. The difference is 215,053,023 people.',
  },
  '060': {
    label: 'Trading partners', reference: true, question: 'Which partners account for the most goods trade with India?',
    issue: 'Sorting by balance puts the two largest trading partners at opposite ends. A small balance can still mean a lot of trade.',
    decision: 'Keep the original paired bars in order of total trade. Readers can compare absolute exports and imports for China and the US in adjacent rows.',
    evidence: 'US$ billion: China traded 19.4711 + 131.6334 = 151.1045. The US traded 87.316 + 53.4887 = 140.8047. The US alone had a positive balance for India among these twelve.',
  },
}
