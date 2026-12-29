import type { Color, Series } from './types'

export const findex = {
  publisher: 'World Bank', release: 'Global Findex 2025, India', released: '2025-07-16',
  url: 'https://www.worldbank.org/en/publication/globalfindex/download-data',
}

export const survey = {
  checked: '2026-12-29', sources: [findex], status: ['Survey estimate'], nextRelease: 'not announced',
  punches: { office: 'World Bank', unit: '% of people aged 15+', period: '2024' },
  format: { unit: '%', decimals: 1 },
  know: [
    'The World Bank interviewed 3,086 people in India in 2024. The national margin of error was ±2.1 percentage points. It does not apply to subgroups.',
    'Earlier samples and national margins of error in percentage points: 2011, 3,518 (±2.0); 2014, 3,000 (±2.5); 2017, 3,000 (±2.2); 2021, 3,000 (±2.1).',
    'The 2024 sample excluded the northeast states, remote islands and Jammu and Kashmir. Coverage varies by round. Each survey interviews a new sample.',
  ],
} as const

export const groups = {
  ...survey, kind: 'dots', by: 'group2', rowHead: 'Group',
  order: ['all', 'women', 'men', 'ages 15-24', 'age 25+', 'poorest 40%', 'richest 60%', 'prim edu or less', 'secondary edu or more', 'in laborforce', 'out of laborforce', 'rural', 'urban'],
  labels: {
    all: 'All adults', women: 'Women', men: 'Men', 'ages 15-24': 'Ages 15–24', 'age 25+': 'Ages 25+',
    'poorest 40%': 'Poorest 40%', 'richest 60%': 'Richest 60%', 'prim edu or less': 'Primary or less',
    'secondary edu or more': 'Secondary or more', 'in laborforce': 'In labour force',
    'out of laborforce': 'Outside labour force', rural: 'Rural', urban: 'Urban',
  },
  note: '3,086 interviews. The national margin of ±2.1 percentage points does not apply to subgroups.',
  processing: ['Use the published 2024 India total and each group’s own estimate. Multiply proportions by 100. Income groups refer to household income within India. Groups overlap across categories.'],
} as const

export function adult(measure: string, label: string, color: Color, byGroup = false): Series {
  return { file: 'findex/india.csv', key: measure, label, color, where: {
    measure, status: 'estimate', ...(byGroup ? { period: '2024' } : { group: 'all' }),
  } }
}
