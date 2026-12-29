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
    issue: 'The two lines share a base, but 11.2× and 8.0× alone cannot tell a reader what people paid.',
    decision: 'Keep all 78 months and label the lines directly. Add November totals and average payments below the plot. Comparing the same month six years apart limits seasonal differences.',
    evidence: 'Divide rupees in crore by transactions in lakh and multiply by 100. November 2020: 390,999 ÷ 22,102.28 × 100 = ₹1,769. November 2026: 3,112,917 ÷ 247,150.06 × 100 = ₹1,260.',
    card: '55-annotate-your-chart',
  },
  '170': {
    label: 'Court convictions', question: 'Do similar police charge-sheet rates go with similar conviction rates?',
    issue: 'Seven rows separate the two places. On a phone, readers lose sight of the column headings before they reach either one.',
    decision: 'Put the pair first. List the rest by conviction rate. Separate the two denominators and remove the line between police and court cases.',
    evidence: 'Puducherry and West Bengal: 91.0% and 90.6% of cases closed by police. Convictions: 320 of 364 trials (87.9%) and 2,750 of 38,632 (7.1%), a gap of 80.8 percentage points. India: 53.3%. The trials can concern older cases.',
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
    evidence: 'Central India: June 84.6 − 170.3 = −85.7 mm; July 426.8 − 321.3 = +105.5 mm. IMD prints −50.3% and +33.0%. Its season total is 952.8 mm against 978.0 mm (−2.6%). East and Northeast India was below normal all four months.',
    limit: 'Provisional. July’s rounded 33% differs from the 32.8% calculated from millimetres. Monthly percentages use different normals.',
    card: '47-reorder-your-heatmap',
  },
  '097': {
    label: 'Farm income and debt', question: 'How different were debt rates at nearly identical state incomes?',
    issue: 'The draft gives every dot the same weight. On phones most dots have no name, and readers cannot hover over a saved image to identify them.',
    decision: 'Name all 28 places and print both values for Kerala and Mizoram against the two India guides. Highlight the pair in teal and bold.',
    evidence: 'With paid expenses only, Mizoram averaged ₹17,964 and Kerala ₹17,915. Shares in debt were 8.0% and 69.9%. Tripura: ₹9,918 and 47.7%, both below India.',
    limit: 'Deducting imputed costs too widens the income gap from ₹49 to ₹2,436 (Statement 5.1B.1). State averages cannot explain household borrowing.',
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
    label: 'Goods exports', question: 'How close did electronics come to offsetting the fall in petroleum exports?',
    issue: 'The five-year gains hide a reversal. Engineering leads from 2020–21 but electronics leads from every later starting year.',
    decision: 'Keep the dashed petroleum and solid electronics lines from Iris. Add engineering on the same scale and retain all six values and the five-year gain for the ten largest named groups.',
    evidence: 'Rows 7, 17, 10 and 20: electronics gained US$9.4058 billion and petroleum lost US$9.5553 billion. Marine products gained US$2.5 billion over five years.',
    limit: 'Petroleum products still led electronics by US$5.87 billion. These are customs values, not quantities.',
    card: '25-avoid-cherry-picking',
  },
  '069': {
    label: 'Jobs by industry', question: 'Which industries gained employment share as agriculture’s share fell?',
    issue: 'Two endpoints hide the rebound in agricultural work between 2018–19 and 2020–21. Even the five dates in the Iris image miss it.',
    decision: 'Compare changes on one scale. Name the rebound before the reference panels so it is visible without hover. Keep all 16 rounds per industry at both widths. Compare levels across industries only in the summary, not on the separate history scales.',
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
    decision: 'Keep the 50% line and all states and territories. Put the survey warning first and describe the four estimates above the line, not four certain majorities.',
    evidence: 'Tripura 78.6%, West Bengal 74.6%, Odisha 57.1%, Bihar 52.5%. Manipur follows at 47.8%. India: 27.0%.',
    limit: 'The survey was not designed for state estimates. The table lacks the sample sizes needed to assess precision around 50%.',
    card: '55-annotate-your-chart',
  },
  '105': {
    label: 'Maternal mortality', reference: true, question: 'What do we know about the trend and the distance to the target?',
    issue: 'Iris joins the gap. An undated rule looks like a national cutoff for the entire series and the phone draft crosses the last points.',
    decision: 'Keep the irregular periods and gap, label 398 and the latest uncertainty, and put the global 2030 goal below the rule from 2015. We did not find 2012–14 or 2013–15 bulletins in the ORGI catalogue.',
    evidence: 'From 398 in 1997–98 to 87 in 2022–24 (95% CI 78–95, Table 1). The last three estimates are 88, 88 and 87 per 100,000 live births. The global SDG calls for below 70 by 2030.',
    limit: 'These periods overlap. The table does not establish a statistically significant fall from 88 to 87.',
    card: '36-labels-off-the-data',
  },
  '135': {
    label: 'School spending', reference: true, question: 'Can readers compare spending in their state with nearby states?',
    issue: 'The ranking makes Chandigarh look like a clear leader. Its estimate has no rural sample and a relative standard error above 25%.',
    decision: 'Keep the lookup map, its six uncertainty markers and a descriptive title. Explain the survey design and missing rural sample before the map.',
    evidence: 'Chandigarh: ₹49,711, relative standard error 25.18%. Bihar and Chhattisgarh differ by ₹188, less than either standard error (₹282 and ₹497).',
    limit: 'The survey was not designed for state estimates. The export lacks state sample sizes.',
  },
  '001': {
    label: 'Population history', reference: true, question: 'Where do census counts end and projections begin?',
    issue: 'A 215 million headline gives a projection and an observed count the same prominence. It also reduces a century of census history to one interval.',
    decision: 'Date the projected endpoint on phones and identify the interpolated totals. Keep the count and dashed projection distinct. The adjacent growth chart makes the small 1911–21 fall visible.',
    evidence: 'The projected figure is in thousands. Multiply 1,425,908 by 1,000 and subtract the 2011 count of 1,210,854,977. The difference is 215,053,023 people.',
  },
  '060': {
    label: 'Trading partners', reference: true, question: 'Which partners account for the most goods trade with India?',
    issue: 'Sorting by balance puts the two largest trading partners at opposite ends. A small balance can still mean a lot of trade.',
    decision: 'Use two aligned columns on the same scale for exports and imports. Name each flow once, put the unit in the subtitle and print the total that determines the order.',
    evidence: 'US$ billion: China traded 19.4711 + 131.6334 = 151.1045. The US traded 87.316 + 53.4887 = 140.8047. The US alone had a positive balance for India among these twelve.',
  },
}
