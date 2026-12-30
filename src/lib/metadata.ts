/** What a chart is, where it comes from and how to cite it: the chart page and its JSON file. */
import type { Placed } from '~/content'
import type { Chart, Pick, Source } from '~/content/types'
import { byState, drawn, ranked, show, statesOf } from './charts/model'
import { scatterData } from './charts/scatter'
import { stateTableTimeline, tableOf } from './charts/table'
import { latest, select, type Point } from './data'
import { INDIA, isPlace, places, type Place } from './geography'
import { formatDate, parsePeriod, yyMmOf } from './period'
import { SITE, checkedOf } from './site'
import { newer, releasedText } from './sources'

/** Every pick a chart reads. */
export function picksOf(chart: Chart): Pick[] {
  const history = stateTableTimeline(chart)
  if (history.length) return history.map(s => s.chart.data)
  if (chart.kind === 'states' || chart.kind === 'table' || chart.kind === 'sankey') return [chart.data]
  if (chart.kind === 'pyramid') return [chart.left, chart.right]
  if (chart.kind === 'scatter') return [chart.x, chart.y]
  return [...chart.series]
}

/** The periods a chart covers, from the period column of every row it reads. */
export function dateRange(p: { chart: Chart }): string {
  return observationRange(p.chart).label
}

export function observationRange(chart: Chart) {
  const rows = picksOf(chart).flatMap((k) => select(k))
  const periods = [...new Set(rows.map((r) => chart.slug === 'court-pendency-india'
    ? r.period?.slice(0, 4) : r.period ?? r.date ?? r.effective_date ?? r.election_year).filter((x): x is string => !!x))]
  if (periods.length === 0) return { count: 0, label: chart.punches.period }
  // A month such as 2006-07 looks like a financial year in isolation.
  const kind = yyMmOf(periods)
  const sorted = periods.map((x) => ({ x, t: safeT(x, kind) })).sort((a, b) => a.t - b.t)
  const label = (x: string) => (Number.isNaN(safeT(x, kind)) ? x : parsePeriod(x, kind).label)
  return {
    count: sorted.length,
    label: sorted.length <= 3 ? sorted.map((s) => label(s.x)).join(', ') : `${label(sorted[0]!.x)} to ${label(sorted.at(-1)!.x)}`,
  }
}

const safeT = (x: string, kind?: 'month' | 'span'): number => {
  try {
    return parsePeriod(x, kind).t
  } catch {
    return NaN
  }
}

const geosOf = (chart: Chart): Set<string> => new Set(picksOf(chart).flatMap((k) => select(k).map((r) => r.geography ?? '')))

/** The states and UTs in the geography column of every row the chart reads. */
export const placesOf = (chart: Chart): Place[] => {
  const geos = geosOf(chart)
  return places.filter((pl) => geos.has(pl.slug))
}

/** A map can include blank tiles, and a source row can describe a subdivision rather than a state. */
export function comparisonStates(chart: Chart): string[] {
  if (chart.kind === 'states') return statesOf(chart).values.filter(v => v.pt?.y != null).map(v => v.place.slug)
  if (chart.kind === 'scatter') return scatterData(chart).pts.map(p => p.place.slug)
  if (chart.kind === 'bars' && chart.by === 'name') return placesOf(chart).map(p => p.slug)
  if (chart.kind !== 'slope' && chart.kind !== 'dots' && chart.kind !== 'bars' && chart.kind !== 'table') return []
  if (chart.kind !== 'slope' && (chart.by ?? 'geography') !== 'geography') return []
  return tableOf(chart).rows.filter(r => isPlace(r.key) && r.cells.some(c => !c.empty)).map(r => r.key)
}

/** "36 states and UTs, and India": counted from the geography column of every row the chart reads. */
export function geographyOf(p: Placed): string {
  if (p.chart.geography) return p.chart.geography
  const n = placesOf(p.chart).length
  if (n === 0) return 'India'
  return `${n} states and UTs${geosOf(p.chart).has(INDIA) ? ', and India' : ''}`
}

/** "14 Dec 2026", "17 Dec 2026 (estimated)" or "Not announced". */
export function nextReleaseText(chart: Chart): string {
  const m = chart.nextRelease?.match(/^(\d{4}-\d{2}-\d{2})( \(estimated\))?$/)
  return m ? `${formatDate(m[1]!)}${m[2] ?? ''}` : 'Not announced'
}

/** The latest release among a chart's sources. */
export const latestSource = (chart: Chart): Source | undefined =>
  chart.sources.reduce<Source | undefined>((a, s) => (!a || newer(s, a) ? s : a), undefined)

/** A row's own period ("2024", "2022-24"), as a label. */
const periodLabel = (p: string | undefined): string | undefined => {
  if (!p) return undefined
  try {
    return parsePeriod(p).label
  } catch {
    return p
  }
}

const DESC_MAX = 160
const ANSWER_MAX = 115

const joinBudget = (parts: readonly string[], sep: string, budget: number): string => {
  let out = parts[0] ?? ''
  for (let i = 1; i < parts.length; i++) {
    const next = `${out}${sep}${parts[i]}`
    if (next.length > budget) break
    out = next
  }
  return out
}

const trimAtWord = (text: string, max: number): string => {
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  const sp = cut.lastIndexOf(' ')
  return `${(sp > 0 ? cut.slice(0, sp) : cut).replace(/[,;:\s]+$/, '')}…`
}

/**
 * The chart's latest figures in one line, for search snippets and answer engines: "India 917,
 * highest Kerala 966, lowest Haryana 870 (2022-24)." or "Women 30.2, Men 29.8 (2023-24)."
 * Undefined for chart kinds with no single latest value.
 */
export function answerOf(chart: Chart): string | undefined {
  if (chart.kind === 'states' && chart.noRank) return undefined
  if (byState(chart)) {
    // Each measure a by-state chart draws, keeping only the chronologically latest period.
    const series = chart.kind === 'dots' || chart.kind === 'bars' ? chart.series.filter((s) => !s.hidden) : [undefined]
    const measures = series.flatMap((s) => {
      const st = byState(chart, s?.key)!
      const data = statesOf(st)
      const has = ranked(data).filter((v) => v.pt?.y != null)
      const top = has[0]
      const bottom = has.at(-1)
      if (!top || !bottom || top === bottom) return []
      const rawPeriod = top.pt!.row.period
      return [{ st, s, data, top: top.place.name, topPt: top.pt!, bottom: bottom.place.name, bottomPt: bottom.pt!, period: periodLabel(rawPeriod), t: safeT(rawPeriod ?? '') }]
    })
    const ts = measures.map((m) => m.t).filter((t) => !Number.isNaN(t))
    const end = ts.length > 0 ? measures.find((m) => m.t === Math.max(...ts))?.period : measures.at(-1)?.period
    const now = measures.filter((m) => m.period === end)
    if (now.length === 0) return undefined
    const suffix = end ? ` (${end}).` : '.'
    const fullLines = now.map(({ st, s, data, top, topPt, bottom, bottomPt }) => {
      const v = (pt: Point) => show(st, pt, s).text
      const india = data.india?.y != null ? `India ${v(data.india)}, ` : ''
      return `${now.length > 1 ? `${st.short}: ` : ''}${india}highest ${top} ${v(topPt)}, lowest ${bottom} ${v(bottomPt)}`
    })
    const full = `${fullLines.join('; ')}${suffix}`
    if (now.length === 1 || full.length <= ANSWER_MAX) return full
    // Multi-measure state charts overflow a search snippet if each repeats highest/lowest; show India's value per measure.
    const concise = now.every((m) => m.data.india?.y != null)
      ? now.map(({ st, s, data }) => `${st.short}: India ${show(st, data.india!, s).text}`)
      : fullLines
    return `${joinBudget(concise, '; ', ANSWER_MAX - suffix.length)}${suffix}`
  }
  if (chart.kind !== 'line' && chart.kind !== 'columns' && chart.kind !== 'area') return undefined
  // Only the series that reach the latest period: an old base or a finished projection would mislead.
  const lasts = drawn(chart).flatMap((s) => {
    const pt = latest(s.points)
    return pt && pt.y !== null ? [{ s, pt }] : []
  })
  const end = Math.max(...lasts.map((l) => l.pt.t))
  // Panels repeat labels (women in towns, women in villages): keep the first panel's.
  const now = lasts.filter((l, i) => l.pt.t === end && lasts.findIndex((x) => x.s.label === l.s.label) === i).slice(0, 4)
  if (now.length === 0) return undefined
  const suffix = ` (${now[0]!.pt.label}).`
  const values = now.map(({ s, pt }) => (now.length === 1 ? show(chart, pt, s).text : `${s.label} ${show(chart, pt, s).text}`))
  const panel = chart.kind !== 'area' && chart.panels?.find(p => now.every(l => p.series.includes(l.s.key)))
  const prefix = panel && lasts.length > now.length ? `${panel.label}: ` : ''
  return `${prefix}${joinBudget(values, ', ', ANSWER_MAX - suffix.length - prefix.length)}${suffix}`
}

/** Search description: the latest figures, then what the chart shows, capped for SERP snippets. */
export const descriptionOf = (chart: Chart): string => {
  if (chart.seoDescription) return trimAtWord(chart.seoDescription, DESC_MAX)
  const a = answerOf(chart)
  if (!a) return trimAtWord(chart.subtitle, DESC_MAX)
  const lead = `${a.charAt(0).toUpperCase()}${a.slice(1)}`
  const full = `${lead} ${chart.subtitle}`
  if (full.length <= DESC_MAX) return full
  const firstSentence = chart.subtitle.match(/^[^.!?]+[.!?]/)?.[0]
  if (firstSentence && `${lead} ${firstSentence}`.length <= DESC_MAX) return `${lead} ${firstSentence}`
  return trimAtWord(full, DESC_MAX)
}

/** Schema.org Dataset and breadcrumbs for a chart page, so search engines can list it as data. */
export function structuredData(p: Placed, origin: string) {
  const { chart, topic } = p
  const url = `${origin}/charts/${chart.slug}/`
  const files = chart.licence ? [] : [...new Set(picksOf(chart).map((k) => k.file))]
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Dataset',
        name: chart.title,
        description: descriptionOf(chart),
        url,
        identifier: chart.slug,
        keywords: [topic.name, 'India', ...placesOf(chart).map((pl) => pl.name)],
        isAccessibleForFree: true,
        license: chart.licence?.terms ?? 'https://creativecommons.org/licenses/by/4.0/',
        creator: [...new Set(chart.sources.map((s) => s.publisher))].map((name) => ({ '@type': 'Organization', name })),
        isBasedOn: chart.sources.map((s) => s.url),
        dateModified: checkedOf(chart),
        spatialCoverage: { '@type': 'Place', name: chart.geography ?? 'India' },
        includedInDataCatalog: { '@type': 'DataCatalog', name: SITE.name, url: `${origin}/` },
        distribution: [
          ...files.map((f) => ({ '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: `${origin}/data/${f}` })),
          { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `${origin}/charts/${chart.slug}.json` },
        ],
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: SITE.name, item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: topic.name, item: `${origin}/${topic.slug}/` },
          { '@type': 'ListItem', position: 3, name: chart.title, item: url },
        ],
      },
    ],
  }
}

export function citation(p: Placed, origin: string): { inline: string; full: string } {
  const src = p.chart.sources[0]
  const url = `${origin}/charts/${p.chart.slug}/`
  return {
    inline: `${src?.publisher ?? ''}, ${src?.release ?? ''}; ${SITE.name}.`,
    full: `${src?.publisher ?? ''}. “${src?.release ?? ''}” (${src ? releasedText(src) : ''}). Processed by ${SITE.name}. “${p.chart.title}”, ${url}, checked ${formatDate(checkedOf(p.chart))}.`,
  }
}

export function metadataOf(p: Placed) {
  const { chart } = p
  return {
    slug: chart.slug,
    title: chart.title,
    subtitle: chart.subtitle,
    topic: p.topic.slug,
    section: p.number,
    unit: chart.punches.unit,
    period: dateRange(p),
    geography: geographyOf(p),
    status: chart.status ?? [],
    note: chart.note ?? null,
    whatYouShouldKnow: chart.know ?? [],
    processing: chart.processing ?? [],
    sources: chart.sources,
    checked: checkedOf(chart),
    nextRelease: nextReleaseText(chart),
    licence: chart.licence
      ? `${chart.licence.credit} Shown with the publisher's permission, under its terms (${chart.licence.terms}). Not under CC BY, and the data is not offered for download.`
      : 'CC BY 4.0 for our charts and text. Publisher data stays under each publisher’s terms.',
    files: {
      ...(chart.licence ? {} : { csv: `/charts/${chart.slug}.csv` }),
      ...(chart.kind === 'table' ? {} : { png: `/charts/${chart.slug}.png`, svg: `/charts/${chart.slug}.svg` }),
    },
  }
}
