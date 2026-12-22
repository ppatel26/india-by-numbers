import { scaleLinear } from 'd3-scale'
import { both, fmt, formatNumber, type Shown } from '~/lib/format'
import { attr, svg } from '~/lib/markup'
import { frame, tipAttr, WIDTH } from './axes'
import type { Decision } from './decision'
import { ranked, statesOf } from './model'
import { wrapList } from './scatter'
import { stateTip } from './states'
import { flagged, warningKey } from './survey'

/** Measure levels from zero unless the question calls for a specific benchmark. */
function comparison(guide?: 'india' | [number, string]): NonNullable<Decision['plot']> {
  return (chart, width) => {
    if (chart.kind !== 'states') throw new Error(`${chart.slug}: expected state estimates`)
    const data = statesOf(chart)
    const narrow = width === 'narrow'
    const w = WIDTH[width]
    const election = chart.slug === 'women-mlas-by-state'
    const mortality = chart.slug === 'infant-mortality-by-state'
    const lookup = chart.slug === 'government-school-share-by-state'
    const growth = chart.slug === 'population-growth-by-state-2026'
    const duration = chart.slug === 'women-unpaid-work-by-state'
    const patents = chart.slug === 'patent-applications-by-state'
    const above = chart.slug === 'cpi-inflation-by-state' || chart.slug === 'prison-occupancy-by-state'
    const format = { ...chart.format, scale: 'none' as const, decimals: chart.format?.scale === 'lakh' ? 0 : chart.format?.decimals }
    const display = (y: number, raw: string): Shown => duration ? { text: `${Math.floor(y / 60)}h ${String(y % 60).padStart(2, '0')}m` }
      : formatNumber(y, format, raw)
    const ordered = lookup ? data.values.toSorted((a, b) => a.place.name.localeCompare(b.place.name)) : ranked(data)
    const tipData = guide === 'india' ? data : { values: data.values }
    const rows = ordered.flatMap(({ place, pt }) => {
      if (pt?.y == null) return []
      const group = election ? pt.row.election_year! : mortality ? flagged(chart, pt) ? '2022–24 pooled' : '2024' : ''
      const name = place.name.length > (narrow ? 16 : 34) ? place.short.replace('-', '') : place.name
      const label = name + (!mortality && flagged(chart, pt) ? '*' : '')
      const value = display(pt.y, pt.raw)
      let y = pt.y
      let added: Shown | undefined
      let tip = () => stateTip({ ...chart, format }, tipData, place)
      if (growth) {
        const counts = pt.note?.match(/([\d,]+) thousand/g)?.map(n => parseInt(n.replaceAll(',', '')) * 1000)
        if (counts?.length !== 2) throw new Error(`Missing population bases for ${name}`)
        y = counts[1]! - counts[0]!
        added = formatNumber(y, { scale: 'none' })
        tip = () => `${place.name}: ${fmt(y, { scale: 'none' })} people added (${value.text})\n2011 base: ${fmt(counts[0]!, { scale: 'none' })}\n2026 projection: ${fmt(counts[1]!, { scale: 'none' })}`
      }
      return [{ place, group, label, value, added, y, tip }]
    })
    if (growth) rows.sort((a, b) => b.y - a.y)
    const groups = [...Map.groupBy(rows, r => r.group)].sort(([a], [b]) => b.localeCompare(a))
    const key = mortality ? undefined : warningKey(chart)
    const india = !chart.total && !growth && data.india?.y != null ? data.india : undefined
    const national = india && both(() => `India${mortality ? ' (2024)' : ''} ${display(india.y!, india.raw).text}`)
    const benchmark = guide === 'india' ? india!.y! : guide?.[0] ?? 0
    const ref: Shown | undefined = guide === 'india' ? national : guide && { text: guide[1] }
    const left = narrow ? 128 : 268
    const addedX = w - (narrow ? 70 : 130)
    const right = growth ? addedX - 88 : w - Math.max(68, ...rows.map(r => Math.max(r.value.text.length, r.value.alt?.length ?? 0) * 8 + 12))
    const x = scaleLinear([0, Math.max(benchmark, ...rows.map(r => r.y))], [left, right])
    // The headline combines states. Use the published denominator, not the sum
    // of the plotted rows: some totals also include unallocated observations.
    const selected = chart.total ? rows.filter(r => chart.focus?.includes(r.place.slug) && (!patents || r.place.slug !== 'tamil-nadu')) : []
    const sum = selected.reduce((n, r) => n + r.y, 0)
    const summary = selected.length > 0 ? both(() => {
      const f = { ...chart.format, scale: 'none' as const, decimals: 0 }
      if (patents) return `${selected.map(r => r.label).join(' + ')}: ${fmt(sum, f)}`
      const total = data.india!.y!
      const share = fmt(100 * sum / total, { decimals: 1, unit: '%' })
      // A rounded subtotal can disagree with the sum of the printed MW figures.
      if (chart.slug === 'renewable-capacity-by-state') return `Top ${selected.length}: ${share} of India’s ${fmt(total, f)}`
      return `Top ${selected.length}: ${fmt(sum, f)} of ${fmt(total, f)} in India (${share})`
    }) : guide !== 'india' && national
    let top = key ? 34 : 8
    const head = svg`<g font-size="14" font-weight="600" fill="var(--ink)">
      ${key && svg`<text y="15">* ${key}</text>`}
      ${summary && svg`<text y="${top + 12}"${attr('data-alt', summary.alt)}>${summary.text}</text>`}
      ${ref && svg`<text x="${Math.max(left + 25, x(benchmark))}" y="${top + 12}" text-anchor="middle"${attr('data-alt', ref.alt)}>${ref.text}</text>`}
      ${growth && svg`<text x="${addedX}" y="${top + 12}" text-anchor="end">People added</text>
        <text x="${w - 2}" y="${top + 12}" text-anchor="end">Growth</text>`}
    </g>`
    if (ref || summary || growth) top += 24
    const body = groups.map(([group, entries]) => {
      const heading = group && svg`<text x="0" y="${top + 16}" font-weight="600">${group}</text>`
      if (group) top += 29
      const start = top
      const marks = entries.map(r => {
        const cy = top + 11
        top += 23
        const focus = chart.focus?.includes(r.place.slug) ?? (above && r.y > benchmark)
        const accent = above ? r.y > benchmark : focus
        const counterpart = patents ? r.place.slug !== 'tamil-nadu'
          : chart.slug === 'urban-share-by-state-2026' && r.y < benchmark
        const ring = focus && counterpart
        const color = !accent ? 'var(--slate)' : ring ? 'var(--s7)' : 'var(--s2)'
        return svg`<g class="row" data-geo="${r.place.slug}" font-weight="${focus ? 600 : 400}"${tipAttr(r.tip)}>
          <rect width="${w}" y="${cy - 11}" height="23" fill="transparent"/>
          <a href="/states/${r.place.slug}/"><text class="name" y="${cy + 5}">${r.label}</text></a>
          <path d="M${x(benchmark)} ${cy}H${x(r.y)}" stroke="${accent ? color : 'var(--other-line)'}" stroke-width="${accent ? 2 : 1}"/>
          <circle class="bar" cx="${x(r.y)}" cy="${cy}" r="${ring ? 4 : focus ? 5 : 3.5}" fill="${ring ? 'var(--paper)' : color}"${ring && svg` stroke="${color}" stroke-width="2"`}/>
          ${r.added && svg`<text text-anchor="end" x="${addedX}" y="${cy + 5}"${attr('data-alt', r.added.alt)}>${r.added.text}</text>`}
          <text text-anchor="end" x="${w - 2}" y="${cy + 5}"${attr('data-alt', r.value.alt)}>${r.value.text}</text>
        </g>`
      })
      const rule = svg`<path d="M${x(benchmark)} ${start}V${top}" stroke="var(--ink)"/>`
      return svg`${heading}${rule}${marks}`
    })
    const missing = data.values.filter(r => r.pt?.y == null).map(r => r.place.name)
    const lines = wrapList(election ? 'No assembly:' : 'No data:', missing, narrow ? 45 : 118)
    const foot = lines.map((line, i) => svg`<text y="${top + 20 + i * 18}" fill="var(--slate)">${line}</text>`)
    return frame(width, top + 12 + lines.length * 18, chart.title, svg`${head}<g font-size="14" fill="var(--ink)">${body}${foot}</g>`)
  }
}

export const placesReview: Record<string, Decision> = {
  '017': {
    title: 'Uttar Pradesh is projected to add the most people, though Bihar grows faster',
    subtitle: 'Projected population growth from the 2011 census to 1 March 2026.',
    note: 'The source reports population in thousands. Both years use the same boundaries, with separate figures for Telangana and Ladakh.',
    question: 'Does the fastest growth add the most people?', decision: 'Plot people added and print the rate alongside. One territory’s 162.52% growth compresses all the other rates on a linear scale.',
    focus: ['uttar-pradesh', 'bihar'], plot: comparison(), lookup: 'Delhi: 34.26% growth, or 5,752,000 more people.',
  },
  '020': {
    title: 'Four states have projected urban shares within a percentage point of 50%',
    subtitle: 'Percentage of people living in urban areas on 1 March 2026.',
    question: 'Which states are close to half urban?', decision: 'Mark all four projections near half rather than treating a fraction of a point as a clear urban majority.',
    focus: ['gujarat', 'nagaland', 'telangana', 'maharashtra'], plot: comparison([50, '50%']), lookup: 'Punjab: 42.9% urban.',
  },
  '028': {
    title: 'Inflation exceeded the national rate in 10 states and UTs in November 2026',
    subtitle: 'Provisional year-on-year change in consumer prices, rural and urban combined.',
    note: 'Chandigarh has only an urban price index.',
    question: 'Where did consumer prices rise faster than in India overall?', decision: 'Mark every rate above India and measure the gap from the national line. Keep the monthly map for looking up other dates.',
    plot: comparison('india'), lookup: 'Tamil Nadu: 7.41%, 1.24 percentage points above India.',
  },
  '038': {
    title: 'Income per person in Sikkim and Goa exceeded three times the national figure',
    subtitle: 'Net state domestic product per person at current prices, 2024–25.',
    note: 'The India figure is net national income per person. Neither measure is household income.',
    question: 'How far above India are the two highest incomes?', decision: 'Show the national benchmark beside each state value. The map rounds amounts to fit the tiles.',
    focus: ['sikkim', 'goa'], plot: comparison('india'), lookup: 'Delhi comes next at ₹492,592.',
  },
  '043': {
    title: 'Four states accounted for about half of India’s registered factory jobs', subtitle: 'Estimated number of people working in registered factories, including unpaid workers and working owners, 2024–25.',
    note: 'Registration thresholds vary by state. Only the India total includes Lakshadweep.',
    question: 'How concentrated are registered factory jobs?', decision: 'Mark the first four in order and show every other state. An abbreviated ranking loses small states.',
    focus: ['tamil-nadu', 'maharashtra', 'gujarat', 'uttar-pradesh'], plot: comparison(), lookup: 'Haryana comes fifth with 1,353,042 jobs.',
  },
  '044': {
    title: 'Three states accounted for 34% of workers in unincorporated non-farm firms', subtitle: 'Paid and unpaid workers in manufacturing, trade and other services, January to December 2025.',
    note: 'The survey excludes construction and factories covered by the Annual Survey of Industries.',
    question: 'Where are these workers concentrated?', decision: 'Line up the counts and mark the three leaders. Circle area makes similar counts harder to separate.',
    focus: ['uttar-pradesh', 'west-bengal', 'maharashtra'], plot: comparison(), lookup: 'Tamil Nadu follows with 8,989,567 workers.',
  },
  '067': {
    title: 'Women and girls averaged about 90 minutes more unpaid work in Uttar Pradesh than in Tamil Nadu',
    subtitle: 'Estimated daily housework and care in 2024, ages six and over, including those who did none.',
    note: 'Small samples make some state and UT estimates less reliable. Chandigarh covers urban areas only.',
    question: 'How far apart are the daily averages in Uttar Pradesh and Tamil Nadu?', decision: 'Compare two large states on opposite sides of the national average instead of ranking small samples.',
    focus: ['uttar-pradesh', 'tamil-nadu'], plot: comparison('india'), lookup: 'Delhi: 319 minutes, or 5h 19m.',
  },
  '082': {
    title: 'Clean cooking fuel use in Jharkhand was half the national rate', subtitle: 'Share of households with cooking arrangements that mainly used clean fuel, 2022–23.',
    question: 'Where is clean cooking least common?', decision: 'Keep the labelled map to show neighbouring states and mark the comparison with India in the title.', lookup: 'Punjab: 74.1%.',
    note: 'Clean fuels include LPG, natural gas, biogas, electricity and solar. Small states and UTs have small samples.',
  },
  '095': {
    title: 'Average farm household income in Punjab was over five times Jharkhand’s', subtitle: 'Estimated monthly income from all sources per rural farm household, 2018–19, in current rupees.',
    note: 'The survey deducts only expenses households paid. Samples are small in some states. Jammu and Kashmir includes Ladakh.',
    question: 'How far apart are the two estimates?', decision: 'Measure from zero so the lengths compare Punjab’s monthly income with Jharkhand’s, not their differences from India.',
    focus: ['punjab', 'jharkhand'], plot: comparison(), lookup: 'Haryana: ₹22,841 a month.',
  },
  '121': {
    title: 'Government was the main source of help for 57% in Telangana and 22% nationally', subtitle: 'Estimated share of all people with a disability, July to December 2018.',
    note: 'Estimates for small states and UTs can be imprecise. Goa’s sample included just 137 people with a disability.',
    question: 'How does Telangana compare with India?', decision: 'Measure from the national share rather than ranking two close estimates with no published margins. Retain the small-sample flags.',
    focus: ['telangana'], plot: comparison('india'), lookup: 'Goa: 49.7%, based on 137 people.',
  },
  '123': {
    title: 'Households paid over half the health bill in 6 of 21 states', subtitle: 'Out-of-pocket payments as a share of total health spending, 2023–24.',
    note: 'Only 21 states had large enough samples in the underlying 2017–18 survey. Jammu and Kashmir includes Ladakh. A high share alone does not show financial hardship.',
    question: 'Where did households pay most of the bill directly?', decision: 'Measure from half and give the national share separately. An India line alone misses the majority threshold.',
    focus: ['uttar-pradesh', 'kerala', 'west-bengal', 'punjab', 'jharkhand', 'andhra-pradesh'], plot: comparison([50, '50%']), lookup: 'Bihar was below half at 47%.',
  },
  '124': {
    title: 'Infant mortality in 2024: 36 per 1,000 in Chhattisgarh, 8 in Kerala', subtitle: 'Deaths before age one per 1,000 live births in 2024 or pooled across 2022–24.',
    note: 'The two periods are not directly comparable. Manipur’s estimates rest on just 130 SRS sample units.',
    question: 'Which rates cover the same years?', decision: 'Group places by reporting period. A single ranking mixes annual and pooled estimates.',
    focus: ['chhattisgarh', 'kerala'], plot: comparison(), lookup: 'Goa: 7 per 1,000 in the 2022–24 pool.',
  },
  '130': {
    title: 'Karnataka’s dropout rate was nearly twice the national rate', subtitle: 'Share of pupils in classes 9 and 10 who left school during 2025–26.',
    question: 'How far above India was Karnataka?', decision: 'Show the distance to India directly. The top map band also includes Gujarat.',
    focus: ['karnataka'], plot: comparison('india'), lookup: 'Gujarat: 15.7%.',
  },
  '131': {
    title: 'Only Chandigarh’s gross enrolment ratio exceeded 100 in classes 11 and 12', subtitle: 'Students of any age per 100 residents of the official age for these classes, 2025–26.',
    question: 'Where does enrolment exceed the size of the age group?', decision: 'Use 100 students per 100 residents of official age as the guide instead of the national average.',
    focus: ['chandigarh'], plot: comparison([100, '100']), lookup: 'Puducherry: 95.1 per 100.', note: 'Students from outside the territory count towards enrolment but not the projected resident population.',
  },
  '136': {
    title: 'An estimated 56% of India’s pupils attended government schools', subtitle: 'The 2025 household survey covered pupils from pre-primary to class 12.',
    question: 'What share of pupils attended government schools?', decision: 'Lead with the national estimate and retain state values for lookup. The survey was not designed for state estimates.',
    plot: comparison(), lookup: 'Meghalaya: 50.0%. Uttarakhand: 49.1%.', note: 'Government schools exclude privately run schools that receive government aid. MoSPI did not design this survey for state estimates.',
  },
  '141': {
    title: 'In Kerala, women’s college enrolment ratio was 46% higher than men’s', subtitle: 'Women’s gross enrolment ratio divided by men’s, 2023–24.',
    note: 'Each ratio counts students of any age where they study, per 100 residents aged 18 to 23 of the same sex. A few students can shift the index in small UTs.',
    question: 'How far is each place from equal enrolment ratios?', decision: 'Measure Kerala’s gap from parity rather than highlighting the volatile ratios in small UTs.',
    focus: ['kerala'], plot: comparison([1, '1 = equal ratios']), lookup: 'Andhra Pradesh and Madhya Pradesh: 1.00.',
  },
  '146': {
    title: 'Tamil Nadu nearly matched Karnataka and Maharashtra combined in patent filings', subtitle: 'Number of applications by Indian residents across all filing routes, FY 2024–25.',
    note: 'The applicant’s address may differ from where the research took place. The patent office lists no filings from Lakshadweep.',
    question: 'How close is one state to the next two combined?', decision: 'Compare Tamil Nadu’s solid dot with matching plum rings for the two states whose counts add up to nearly the same figure.',
    focus: ['tamil-nadu', 'karnataka', 'maharashtra'], plot: comparison(), lookup: 'Uttar Pradesh: 5,703 applications.',
  },
  '164': {
    title: 'Women held 60% of elected panchayat seats in Assam and 41% in Uttar Pradesh', subtitle: 'Village, block and district panchayats on 31 March 2025.',
    note: 'Figures exclude dissolved panchayats and three north-eastern states outside Part IX of the Constitution.',
    question: 'How far apart are the reported shares?', decision: 'Keep the map so places without figures remain visible. The title identifies the endpoints.', lookup: 'Punjab: 44.37%.',
  },
  '165': {
    title: 'Women won 21% of assembly seats in Chhattisgarh and 3% in Nagaland in 2023', subtitle: 'Women’s share of seats at the last election MoSPI lists for each assembly, 2014 to 2025.', note: 'MoSPI rounds state shares to whole percentages and omits some later elections.',
    question: 'Which assemblies were elected in the same year?', decision: 'Group by election year. Map tiles alone make a decade of elections look simultaneous.',
    focus: ['chhattisgarh', 'nagaland'], plot: comparison(), lookup: 'Tripura: 15% in 2023.',
  },
  '166': {
    subtitle: 'Cognizable crimes registered under the IPC, BNS and special and local laws, per lakh people.',
    question: 'Where are registered crime rates available?', decision: 'Keep the map and neutral title. Police registration practices differ and NCRB cautions against state rankings.', lookup: 'Punjab recorded 222.5 cases per lakh.',
  },
  '169': {
    subtitle: 'Cases registered under the IPC, BNS and special and local laws, per lakh women.',
    question: 'How do reported rates vary by place?', decision: 'Retain the map for lookup. A ranking would conflate reporting and registration with prevalence.', lookup: 'Odisha recorded 118.3 per lakh women.',
  },
  '172': {
    title: 'Delhi’s prisons held nearly twice as many people as they had places for', subtitle: 'Prisoners per 100 places on 31 December 2024.', note: '',
    question: 'How far above capacity were prisons?', decision: 'Mark every state or UT above capacity and give Delhi the largest dot. Measure from 100% rather than national occupancy.',
    focus: ['delhi'], plot: comparison([100, 'Full 100%']), lookup: 'Punjab: 115.5% occupancy.',
  },
  '173': {
    title: 'Undertrials made up a majority of prisoners in 34 states and UTs', subtitle: 'Share of prisoners under investigation or on trial, 31 December 2024.',
    question: 'Where did undertrials make up half or less?', decision: 'Mark half explicitly to distinguish Sikkim from a majority.',
    focus: ['sikkim', 'andaman-nicobar'], plot: comparison([50, '50%']), lookup: 'Madhya Pradesh: 51.3%.',
  },
  '175': {
    title: 'Four states accounted for 52% of pending district court cases', subtitle: 'Cases pending in district and subordinate courts on 30 July 2026.',
    note: 'Publisher and copyright holder: Department of Justice, Ministry of Law and Justice. Reproduced with its permission, from its answers in Parliament.',
    question: 'Where was the backlog concentrated?', decision: 'Mark the four largest caseloads together and keep the smaller totals for lookup.',
    focus: ['uttar-pradesh', 'maharashtra', 'west-bengal', 'bihar'], plot: comparison(), lookup: 'Rajasthan: 2,761,162 cases.',
  },
  '176': {
    subtitle: 'Cases registered by police per lakh Scheduled Caste residents counted in the 2011 Census.',
    note: 'Mizoram’s high rate rests on two cases. NCRB cautions against comparing states on recorded crime alone.',
    question: 'How do zero and missing rates differ?', decision: 'Keep the labelled, hatched map. Small 2011 denominators can inflate rates, and NCRB advises against ranking.', lookup: 'Tripura recorded zero. Punjab reported 1.9 per lakh.',
  },
  '181': {
    title: 'Telangana and Maharashtra registered 760 of India’s 2,135 trafficking cases', subtitle: 'Cases registered by anti-human trafficking units in 2024.',
    note: 'Counts reflect reporting and population size. NCRB cautions against comparing states on crime figures alone.',
    question: 'How many cases did these units register?', decision: 'Keep proportional symbols and printed counts to distinguish a zero from missing data without ranking prevalence.', lookup: 'Andhra Pradesh: 159 cases.',
  },
  '182': {
    title: 'Odisha and Punjab traced fewer than 30% of missing children', subtitle: 'Share of missing children under 18 traced in 2024, including cases open at the start of the year.',
    note: 'Mizoram and Lakshadweep had no recorded missing children. NCRB cautions against comparing states on crime figures alone.',
    question: 'Where did the share fall below 30%?', decision: 'Keep the map to show the two missing observations alongside the reported rates.', lookup: 'Kerala: 95.0%.',
  },
  '191': {
    title: 'Tamil Nadu recorded nearly twice India’s road death rate', subtitle: 'Police-recorded deaths per lakh people in 2024, within 30 days of a crash.', note: 'A low rate can mean fewer deaths or fewer records.',
    question: 'How far above the national rate was Tamil Nadu?', decision: 'Use a distance from India. The map groups four places in one band.',
    focus: ['tamil-nadu'], plot: comparison('india'), lookup: 'Chhattisgarh: 22.8 per lakh.',
  },
  '192': {
    title: 'Bihar recorded 81 deaths per 100 road accidents, against 36 nationally', subtitle: 'Deaths within 30 days per 100 police-recorded road accidents, 2024.', note: 'Recording fewer minor accidents can raise this rate. Mizoram recorded just 118 accidents.',
    question: 'How does Bihar compare with India?', decision: 'Use the national line to compare Bihar’s rate, based on 11,610 recorded accidents, rather than leading with Mizoram’s small denominator.',
    focus: ['bihar'], plot: comparison('india'), lookup: 'Punjab: 78.5 deaths per 100 reported accidents.',
  },
  '201': {
    title: 'Nearly half of households in Rajasthan and Tamil Nadu reported an overnight trip', subtitle: 'Estimated share of all households reporting at least one trip, July 2025 to June 2026.', note: 'The survey covered 365 days for holidays, pilgrimages, health and shopping, and 30 days for other trips. Samples were smallest in Lakshadweep and Ladakh.',
    question: 'How common were overnight trips compared with India overall?', decision: 'Compare two large states with the national estimate rather than counting small samples above half.', lookup: 'India: 36.1%.',
  },
  '212': {
    title: 'Gujarat and Rajasthan held 35% of India’s renewable power capacity', subtitle: 'Installed capacity in megawatts, including large hydro, 30 November 2026.',
    note: 'Plants count where they stand. The India total includes 49.31 MW not assigned to a state or UT.',
    question: 'How far ahead were the two largest totals?', decision: 'Compare positions on one scale and use the reported national total, since the state sum differs.',
    focus: ['gujarat', 'rajasthan'], plot: comparison(), lookup: 'Maharashtra: 34,886 MW, third.',
  },
  '216': {
    title: 'Assam had about twice as many places of worship per person as India overall', subtitle: 'Census houses used solely for worship per lakh people, 2011.',
    question: 'How far above the national rate was Assam?', decision: 'Compare the rate for a large state with India rather than extrapolating from 466 places of worship in Lakshadweep.',
    focus: ['assam'], plot: comparison('india'), lookup: 'Bihar: 160 per lakh.',
  },
}
