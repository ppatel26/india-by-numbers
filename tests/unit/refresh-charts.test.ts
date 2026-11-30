/**
 * Not a check: the chart list for the data refresh pull request (.github/workflows/refresh.yml).
 * Runs only when REFRESH_FILES names the file of changed CSVs that pipeline/refresh/refresh.py writes.
 * Lists every chart that reads a changed CSV, with its period punch and the latest period now in that CSV,
 * so the person who merges knows which copy to update.
 */
import { it } from 'vitest'
import { readFileSync, writeFileSync } from 'node:fs'
import { charts } from '~/content'
import { picksOf } from '~/lib/metadata'
import { rows } from '~/lib/data'
import { parsePeriod, yyMmOf } from '~/lib/period'

const list = process.env.REFRESH_FILES

it.runIf(!!list)('lists the charts that read a refreshed CSV', () => {
  const changed = new Set(
    readFileSync(list!, 'utf8')
      .split('\n')
      .filter(Boolean)
      .map((f) => f.replace(/^research\/data\//, '')),
  )
  const latest = (file: string): string => {
    const xs = [...new Set(rows(file).map((r) => r.period ?? r.date ?? '').filter(Boolean))]
    const kind = yyMmOf(xs)
    return xs.reduce((a, b) => (parsePeriod(b, kind).t > parsePeriod(a, kind).t ? b : a))
  }
  const lines = charts.flatMap(({ chart, topic }) => {
    const files = [...new Set(picksOf(chart).map((k) => k.file))].filter((f) => changed.has(f))
    if (files.length === 0) return []
    const now = files.map((f) => `\`${f}\` to ${latest(f)}`).join(', ')
    return [`- [ ] \`${topic.slug}\` / [${chart.slug}](https://indiabynumbers.org/charts/${chart.slug}/): punch ${chart.punches.period}; data ${now}`]
  })
  writeFileSync(process.env.REFRESH_CHARTS ?? 'refresh-charts.md', (lines.length ? lines : ['- None.']).join('\n') + '\n')
})
