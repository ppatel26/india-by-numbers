import { createHash } from 'node:crypto'
import type { Chart } from '~/content/types'
import study from '../../../pipeline/editorial/iris/collection.json'
import { ai } from './ai-review'
import { categories } from './categories-review'
import type { Decision } from './decision'
import { renderDots } from './dots'
import { groups } from './groups-review'
import { history } from './history-review'
import { renderLine } from './line'
import { money } from './money-review'
import { paired } from './paired-review'
import { placesReview } from './places-review'
import { scatters } from './scatters-review'
import { series } from './series-review'
import { shares } from './shares-review'
import { surveys } from './surveys-review'
import { tableCsv } from './table'
import { trends } from './trends-review'

// Only fingerprints leave memory. These charts never enter the portable gallery.
const licensed = [
  { id: '187', slug: 'military-spending-comparison', sha256: 'cc117b9dcab9aac8357ebe5bd1cbf52815c9d6ac9c517c2b081bb978fe011e3e' },
  { id: '188', slug: 'military-spending-share-of-gdp', sha256: '7e3d0f3717590dff70c52a7197b045c471ae8dfbff43bc8dd9fcb72bf6958ecf' },
  { id: '189', slug: 'arms-imports-exports', sha256: '043578d8d0859a29c1aae4e57a53559181052732aac678d7e0fa550b424862a0' },
]

const entries = new Map([...study, ...licensed].map(item => [item.slug, item]))
export const decisions: Record<string, Decision> = {
  ...ai, ...categories, ...groups, ...history, ...money, ...paired, ...placesReview, ...scatters, ...series, ...shares, ...surveys, ...trends,
  '133': {
    question: 'Does working electricity mean schools are connected to the internet?',
    title: 'West Bengal schools: 20% had internet, 97% had working electricity',
    subtitle: 'Share of schools with each facility, 2025–26.',
    note: 'Electricity and toilets count only if they work.',
    decision: 'Name the contrast above the full table. A shortlist would lose the third facility and most states.', lookup: 'Meghalaya: 36.4% had internet and 28.7% had working electricity.',
  },
  '162': {
    question: 'Did similar national vote shares yield similar seat counts?',
    title: 'The DMK won 22 seats with fewer votes than the BSP, which won none',
    subtitle: 'The 2024 Lok Sabha results list parties separately if they won at least 1% of valid votes or at least five seats.',
    note: 'Vote shares use 638,990,692 valid votes in 542 constituencies, excluding NOTA. The 543 seats include Surat, won unopposed. “Derived” shares use ECI counts. ECI published the rest.',
    decision: 'Keep seats and votes side by side. A national seat bonus would obscure constituency results and the two sources for vote shares.', lookup: 'Telugu Desam won 16 seats with 2% of valid votes.',
  },
  '224': {
    question: 'What share of each state’s residents fall into its three largest Census language groups?',
    title: 'Combined share of each state’s three largest Census language groups: 33% in Nagaland, nearly 100% in Uttar Pradesh',
    subtitle: 'Share of residents by reported mother tongue (%), 2011. Combined shares use counts before rounding.',
    note: 'The ranking excludes “Others”. Hindi includes Bhojpuri. The Census counted Telangana with Andhra Pradesh and Ladakh with Jammu and Kashmir. We combined Dadra and Nagar Haveli with Daman and Diu.',
    decision: 'Print the combined share beside each name, including Nagaland (32.99%) and Uttar Pradesh (99.75%). Keep all three groups and shares. Stacking by rank would give different languages the same colour.', lookup: 'Goa: Konkani 66.11%, Marathi 10.89%, Hindi 10.29%.',
  },
  '187': {
    question: 'How did military spending compare as a share of GDP in India and Pakistan?',
    title: 'In 2025, India spent 2.3% of GDP on its military and Pakistan 2.9%',
    subtitle: 'Military spending includes pensions in both 1990 and 2025.',
    decision: 'Separate the world from the country ranking and keep paired dots for both years.', lookup: 'India was below the world figure in both years.',
    plot(chart, width) {
      if (chart.kind !== 'dots') throw new Error(chart.slug)
      return renderDots({ ...chart, pin: ['World'], focus: ['Pakistan', 'india'] }, width)
    },
  },
  '188': {
    question: 'When did military spending peak as a share of GDP?',
    title: 'The military’s share of India’s GDP fell from 4.2% in 1987 to 2.3% in 2025',
    subtitle: 'Annual spending including military pensions, 1960 to 2025.',
    decision: 'Label both peaks on the full series rather than joining two selected years.', lookup: 'The earlier peak came in 1963.',
    callouts: [{ series: 'india', x: '1963' }, { series: 'india', x: '1987' }],
  },
  '189': {
    question: 'Did export volumes ever reach the lowest annual import volume?',
    title: 'Even India’s lowest annual arms imports exceeded its peak exports',
    subtitle: 'Major arms deliveries in millions of SIPRI trend-indicator values, 1960 to 2025.',
    note: 'Values measure volume, not price.',
    decision: 'Put the two extremes on the same scale and keep the annual columns available.', lookup: 'Imports reached their low in 1962.',
    alternative: 'Annual totals',
    plot(chart, width) {
      if (chart.kind !== 'columns') throw new Error(chart.slug)
      return renderLine({ ...chart, kind: 'line', panels: undefined, callouts: [
        { series: 'imports', x: '1962', label: 'Low: 402 in 1962' }, { series: 'exports', x: '2020', label: 'High: 153 in 2020' },
      ] }, width)
    },
  },
}

/** A fixed finding is valid only for the reviewed observations, including counterexamples. */
export function reviewed(chart: Chart) {
  const item = entries.get(chart.slug)
  if (!item) return
  const edit = decisions[item.id]
  if (!edit && (!('verdict' in item) || item.verdict !== 'keep')) throw new Error(`${chart.slug}: missing editorial decision`)
  if (edit && createHash('sha256').update(tableCsv(chart)).digest('hex') !== item.sha256) {
    throw new Error(`${chart.slug}: data changed. Review the comparison and labels before publishing.`)
  }
  return { edit, reason: edit?.decision ?? ('reason' in item ? item.reason : '') }
}
