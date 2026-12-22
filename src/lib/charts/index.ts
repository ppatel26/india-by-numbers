/** One entry point for every chart view. */
import type { Chart } from '~/content/types'
import type { Markup } from '~/lib/markup'
import { renderArea } from './area'
import type { Width } from './axes'
import { renderBars } from './bars'
import { renderColumns } from './columns'
import { renderDots } from './dots'
import { renderLine } from './line'
import { renderPanels } from './panels'
import { renderPyramid } from './pyramid'
import { renderRanked, renderTiles } from './states'
import { asStates } from './model'
import { renderSankey } from './sankey'
import { renderScatter } from './scatter'
import { renderSlope } from './slope'
import { renderTreemap } from './treemap'

export type View = 'chart' | 'map' | 'table' | 'original'

/** Views in tab order. Every chart has a table; by-state charts add a map. */
export function viewsOf(chart: Chart, alternative = chart.editorial?.alternative): View[] {
  if (chart.kind === 'table') return ['table']
  const views: View[] = ['chart']
  if (alternative) views.push('original')
  views.push('table')
  if (chart.kind === 'states' || (chart.kind === 'dots' && chart.map)) views.push('map')
  return views
}

export function openView(chart: Chart): View {
  return chart.kind === 'states' && chart.open === 'map' ? 'map' : viewsOf(chart)[0]!
}

/** The SVG for a chart or map view. The table view is HTML (see ChartTable.astro). */
export function renderPlot(chart: Chart, view: Exclude<View, 'table'>, width: Width): Markup {
  switch (chart.kind) {
    case 'line':
      return renderLine(chart, width)
    case 'columns':
      return chart.panels ? renderPanels(chart, width, renderColumns) : renderColumns(chart, width)
    case 'area':
      return renderArea(chart, width)
    case 'states':
      return view === 'map' ? renderTiles(chart, width) : renderRanked(chart, width)
    case 'dots':
      if (view === 'map') return renderTiles(asStates(chart), width)
      return chart.panels ? renderPanels(chart, width, renderDots) : renderDots(chart, width)
    case 'bars':
      return chart.panels ? renderPanels(chart, width, renderBars) : renderBars(chart, width)
    case 'pyramid':
      return renderPyramid(chart, width)
    case 'scatter':
      return renderScatter(chart, width)
    case 'slope':
      return renderSlope(chart, width)
    case 'treemap':
      return renderTreemap(chart, width)
    case 'sankey':
      return renderSankey(chart, width)
    case 'table':
      throw new Error(`${chart.slug}: a table chart has no plot`)
  }
}
