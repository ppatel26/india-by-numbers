import assert from 'node:assert/strict'
import { scaleLinear } from 'd3-scale'
import { line } from 'd3-shape'
import { WIDTH, frame, type Width } from '~/lib/charts/axes'
import { svg, type Markup } from '~/lib/markup'
import { textOn, type Token } from '~/lib/tokens'
import { value, type Rows } from './data'

export type Pair = { name: string; a: number; b: number }
export const change = (p: Pair) => p.b - p.a
export const sign = (n: number, places = 1) => (n < 0 ? '−' : n > 0 ? '+' : '') + Math.abs(n).toFixed(places)

export function pairs(rows: Rows, first: string, second: string): Pair[] {
  return [...new Set(rows.map(r => r.entity!))].map(name => ({ name, a: value(rows, name, first), b: value(rows, name, second) }))
}

export function columns(data: Pair[], labels: string[], focus: string[], rates = false) {
  const max = rates ? 100 : Math.max(...data.flatMap(p => [p.a, p.b]))
  return svg`<table class="paired"><thead><tr>${labels.map(label => svg`<th>${label}</th>`)}</tr></thead><tbody>
    ${data.map(({ name, a, b }) => svg`<tr class="${focus.includes(name) ? 'focus' : ''}"><td>${name}</td>
      ${[a, b].map(n => svg`<td><div class="measure"><i style="width:${100 * n / max}%"></i><span>${rates ? n.toFixed(1) + '%' : n.toLocaleString('en-US')}</span></div></td>`)}</tr>`)}
  </tbody></table>`
}

/** A single signed change scale, with the two levels retained for lookup. */
export function differences(data: Pair[], labels: string[], focus: string[], digits = 1) {
  const lo = Math.min(0, ...data.map(change))
  const hi = Math.max(0, ...data.map(change))
  const position = scaleLinear([lo, hi], [0, 100])
  return svg`<table class="changes"><thead><tr>${labels.map(label => svg`<th>${label}</th>`)}</tr></thead>
    <tbody>${data.map(p => {
      const d = change(p)
      return svg`<tr class="${focus.includes(p.name) ? 'focus' : ''}"><td>${p.name}</td><td>${p.a.toFixed(digits)}</td><td>${p.b.toFixed(digits)}</td>
      <td><div class="delta"><div><b style="left:${position(0)}%"></b><i style="margin-left:${position(Math.min(d, 0))}%;width:${Math.abs(position(d) - position(0))}%"></i></div><span>${sign(d, digits)}</span></div></td></tr>`
    })}</tbody></table>`
}

export function timeUse(rows: Rows) {
  const activities = ['Unpaid housework', 'Unpaid care', 'Paid work']
  const periods = ['2019', '2024']
  return svg`<table class="time"><thead><tr><th>Activity</th><th>Year</th><th>Women</th><th>Men</th></tr></thead>
    ${activities.map(activity => svg`<tbody>${periods.map(year => {
      const [w, m] = ['Women', 'Men'].map(sex => value(rows, activity, `${sex} aged 15-59: ${sex}, ${year}`, year)) as [number, number]
      return svg`<tr class="${activity === activities[0] ? 'focus' : ''}"><td>${year === '2019' ? activity : ''}</td><td>${year}</td>
        ${[w, m].map(n => svg`<td>${n}<i style="width:${n / 5}%"></i></td>`)}</tr>`
    })}</tbody>`)}</table>`
}

export function rainfall(rows: Rows) {
  const bands: Token[] = ['div-7', 'div-6', 'div-5', 'div-mid', 'div-3', 'div-2', 'div-1']
  const periods = ['06', '07', '08', '09', '06/2026-09'].map(p => `2026-${p}`)
  const data = [...Map.groupBy(rows, r => r.series!).entries()].map(([name, group]) => ({
    name, values: periods.map(p => value(rows, group[0]!.entity!, name, p)),
  }))
  return svg`<table class="rain"><thead><tr><th>Region</th><th>Jun</th><th>Jul</th><th>Aug</th><th>Sep</th><th>Season</th></tr></thead>
    <tbody>${data.map(({ name, values }) => svg`<tr><td>${name}</td>${values.map(n => {
      const band = bands[3 + Math.sign(n) * [5, 20, 40].filter(x => Math.abs(n) >= x).length]!
      return svg`<td style="background:var(--${band});color:${textOn(band)}">${sign(n)}</td>`
    })}</tr>`)}</tbody></table>`
}

export function upi(rows: Rows, width: Width) {
  const count = 'Number of payments, crore: UPI'
  const amount = 'Value of payments, ₹ lakh crore: UPI'
  const months = rows.filter(r => r.series === count).map(r => r.period!).sort()
  const start = months.indexOf('2020-10')
  const end = months.length - 1
  const total = (series: string, i: number) => value(rows, 'India', series, months[i])
  const right = WIDTH[width] - 97
  const x = scaleLinear([0, end], [36, right])
  const y = scaleLinear([0, 14], [299, 12])
  const body: Markup[] = [0, 3, 6, 9, 12].map(n => svg`<path d="M36 ${y(n)}H${right}" stroke="var(--grid)"/><text x="28" y="${y(n) + 5}" text-anchor="end">${n}×</text>`)
  for (let i = start; i <= end; i += width === 'wide' ? 12 : 24) {
    body.push(svg`<text x="${x(i)}" y="324" text-anchor="middle">Oct ${months[i]!.slice(0, 4)}</text>`)
  }
  for (const series of [amount, count]) {
    const multiple = months.map((_, i) => total(series, i) / total(series, start))
    const path = line<number>().x((_, i) => x(i)).y(n => y(n))(multiple)
    const last = multiple[end]!
    const ink = series === count ? 'var(--year3)' : 'var(--ink)'
    body.push(svg`<path d="${path}" stroke="${ink}" stroke-width="2.5" fill="none"/><circle cx="${right}" cy="${y(last)}" r="4" fill="${ink}"/>
      <text x="${right + 9}" y="${y(last) + 5}" fill="${ink}" font-weight="600">${series === count ? 'Count' : 'Value'} ${last.toFixed(1)}×</text>`)
  }
  return frame(width, 334, 'UPI growth since October 2020', svg`<g font-size="14" fill="var(--ink)">${body}</g>`)
}

export function waterfall(rows: Rows, width: Width) {
  const names = ['Goods', 'Services', 'Private transfers', 'Income', 'Official transfers', 'Current account balance']
  const right = WIDTH[width] - 52
  const x = scaleLinear([-350, 50], [111, right])
  let balance = 0
  const bars = names.map((name, i) => {
    const n = value(rows, 'India', name, '2025-26') / 1000
    const net = i === names.length - 1
    if (net) assert(Math.abs(balance - n) < 0.001, 'Current account does not reconcile')
    const start = net ? 0 : balance
    balance = start + n
    const y = 12 + i * 52
    const fill = net ? 'ink' : n < 0 ? 'div-6' : 'div-2'
    return svg`<text x="0" y="${y + 17}">${net ? 'Net balance' : name}</text>
      <rect x="${x(Math.min(start, balance))}" y="${y}" width="${Math.abs(x(balance) - x(start))}" height="24" fill="var(--${fill})"/>
      <text x="${right + 51}" y="${y + 17}" text-anchor="end">${sign(n)}</text>
      ${i < 4 && svg`<path d="M${x(balance)} ${y + 24}v28" stroke="var(--slate)" stroke-dasharray="3 2"/>`}`
  })
  return frame(width, 315, 'Current account, US$ billion', svg`<g font-size="14" fill="var(--ink)"><path d="M${x(0)} 4V300" stroke="var(--other-line)"/><text x="${x(0)}" y="314" text-anchor="middle">0</text>${bars}</g>`)
}
