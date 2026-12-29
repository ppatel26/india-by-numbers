/**
 * Files made from charts: the standalone SVG (title, plot, hallmark and
 * source, so a reused image keeps its provenance), and PNG through resvg.
 * Build time only.
 */
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { Resvg } from '@resvg/resvg-js'
import type { Chart, Status } from '~/content/types'
import { presentation } from './charts/editorial'
import { WIDTH } from './charts/axes'
import { embed, svg, type Markup } from './markup'
import { SITE } from './site'
import { statusLabel, statusMark } from './status'
import { resolveVars } from './tokens'

const FONT_DIR = join(process.cwd(), 'assets/fonts')
const fontFiles = readdirSync(FONT_DIR)
  .filter((f) => f.endsWith('.ttf'))
  .map((f) => join(FONT_DIR, f))

/** Break text into lines of at most `chars` characters, at spaces. */
export function wrap(text: string, chars: number): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(/\s+/)) {
    if (line && (line + ' ' + word).length > chars) {
      lines.push(line)
      line = word
    } else line = line ? `${line} ${word}` : word
  }
  if (line) lines.push(line)
  return lines
}

/** Lines of text, one <text> each. Average glyph width is about half the font size. */
export function textBlock(text: string, x: number, y: number, width: number, size: number, attrs: Markup, lineHeight = size * 1.35, max = 4): { el: Markup; height: number } {
  const lines = wrap(text, Math.floor(width / (size * 0.5))).slice(0, max)
  return {
    el: svg`${lines.map((l, i) => svg`<text x="${x}" y="${y + size + i * lineHeight}" font-size="${size}"${attrs}>${l}</text>`)}`,
    height: lines.length * lineHeight,
  }
}

// Label advances in 14px Hanken Grotesk. SVG has no inline layout for icons and text.
const statusWidth: Record<Status, number> = {
  'Survey estimate': 101, 'Method break': 88, Projection: 63,
  Provisional: 69, Snapshot: 59, 'Modelled estimate': 117,
}

/** The same two lines carry attribution and data context on exports and social images. */
export function chartCredit(view: ReturnType<typeof presentation>, chart: Chart, left: number, right: number, y: number, table = false) {
  const period = table ? view.fullPeriod : view.period
  const unit = table ? view.tableUnit : view.unit
  const statuses = chart.status ?? []
  // A mandatory long credit can occupy the entire source line, especially with co-publishers.
  const fullCredit = view.source.length > 90
  const width = (s: Status) => {
    const qualifier = s === 'Provisional' && chart.provisionalPeriod ? 70 : (statusLabel(chart, s).length - s.length) * 7
    return 18 + statusWidth[s] + qualifier + 16
  }
  let x = right - (fullCredit ? 158 : 0) - statuses.reduce((w, s) => w + width(s), 0) + 16
  return svg`<text x="${left}" y="${y}" font-size="${fullCredit ? 14 : 15}" fill="var(--slate)">${view.sourceLabel}: <tspan fill="var(--ink)" font-weight="600">${view.source}</tspan></text>
<text x="${right}" y="${fullCredit ? y + 20 : y}" text-anchor="end" font-size="14" fill="var(--slate)">Checked ${view.checked}</text>
<text x="${left}" y="${y + 20}" font-size="14" fill="var(--slate)">${period}<tspan dx="16"> ${unit}</tspan></text>
${statuses.map(s => {
    const mark = svg`<g transform="translate(${x} ${y + 8})" color="var(--slate)">${statusMark(s)}<text x="18" y="12" font-size="14" fill="var(--slate)">${statusLabel(chart, s)}</text></g>`
    x += width(s)
    return mark
  })}`
}

export function chartSvg(chart: Chart): string {
  if (chart.kind === 'table') throw new Error(`${chart.slug}: a table has no image`)
  const view = presentation(chart)
  const pad = 40
  const W = WIDTH.wide + pad * 2
  // Balance long findings over two lines rather than leaving the last word by itself.
  const titleWidth = view.title.length > WIDTH.wide / 12 ? Math.ceil(view.title.length / 2 + 6) * 12 : WIDTH.wide
  const title = textBlock(view.title, pad, pad - 6, titleWidth, 24, svg` font-weight="600" fill="var(--ink)"`, 32, Infinity)
  const sub = textBlock(view.subtitle, pad, pad + title.height + 2, WIDTH.wide, 15, svg` fill="var(--slate)"`, 22, 4)
  const top = pad + title.height + sub.height + 24
  const plot = embed(view.plot('wide').html, pad, top, WIDTH.wide)
  const note = textBlock(view.note ?? '', pad, top + plot.height + 12, WIDTH.wide, 14, svg` fill="var(--slate)"`, 20, Infinity)
  const footY = top + plot.height + 28 + (note.height ? note.height + 12 : 0)
  const source = chart.licence ? `${chart.licence.credit} ${chart.licence.terms}` : ''
  const src = textBlock(source, pad, footY + 40, WIDTH.wide, 13, svg` fill="var(--slate)"`, 19, Infinity)
  const credit = footY + (src.height ? 40 + src.height : 30) + 22
  const H = credit + pad - 10
  // A standalone SVG cannot load the site fonts. Arial is closer to Hanken's widths than system-ui.
  return resolveVars(
    svg`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="'Hanken Grotesk', Arial, sans-serif">
<rect width="${W}" height="${H}" fill="var(--paper)"/>
${title.el}${sub.el}${plot.el}${note.el}
<line x1="${pad}" x2="${W - pad}" y1="${footY - 10}" y2="${footY - 10}" stroke="var(--rule)"/>
${chartCredit(view, chart, pad, W - pad, footY + 10)}
${src.el}
<text x="${pad}" y="${credit}" font-size="13" fill="var(--slate)"><tspan font-weight="600" fill="var(--lac)">${SITE.name}</tspan><tspan dx="16"> /charts/${chart.slug}/ · ${chart.licence ? 'Shown with permission' : 'Graphic: CC BY 4.0'}</tspan></text>
</svg>`.html,
  )
}

export function toPng(svgText: string, width: number): Buffer {
  const r = new Resvg(svgText, {
    fitTo: { mode: 'width', value: width },
    font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Hanken Grotesk' },
    background: '#FFFFFF',
  })
  return r.render().asPng()
}
