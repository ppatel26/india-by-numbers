import { fmt, formatNumber } from '~/lib/format'
import { attr, embed, svg } from '~/lib/markup'
import { fillVar, textOn, type Token } from '~/lib/tokens'
import { frame, WIDTH, tipAttr } from './axes'
import { renderBars } from './bars'
import type { Decision } from './decision'
import { renderDots } from './dots'
import { renderLine } from './line'
import { drawn, seriesOf } from './model'

const countryPanels: Decision['plot'] = (chart, width) => {
  if (chart.kind !== 'line') throw new Error(chart.slug)
  return renderLine({ ...chart, panelEndLabels: true }, width)
}

const countryTrends: Decision['plot'] = (chart, width) => {
  if (chart.kind !== 'line') throw new Error(chart.slug)
  const series = drawn(chart)
  const rows = chart.panels!.map(panel => {
    const [india, us] = panel.series.map(key => series.find(s => s.key === key)!)
    const points = india!.points.map(p => {
      const other = us!.points.find(q => q.x === p.x)!.y!
      return { label: p.label, period: p.x, india: p.y!, us: other, ratio: p.y! / other }
    })
    return { name: panel.label, points, last: points.at(-1)! }
  }).sort((a, b) => b.last.ratio - a.last.ratio)
  const narrow = width === 'narrow', w = WIDTH[width]
  const left = narrow ? 32 : 192, right = narrow ? 302 : 550
  const col = (i: number) => w - 2 - (1 - i) * (narrow ? 84 : 145)
  const step = narrow ? 124 : 94
  return frame(width, 29 + step * rows.length, chart.title, svg`<g fill="var(--ink)" font-size="${narrow ? 14 : 16}">
    <g font-weight="600"><text y="16">Q2 2026 contributors</text>
      <g text-anchor="end"><text x="${col(0)}" y="16">India</text><text x="${col(1)}" y="16">US</text></g></g>
    ${rows.map(({ name, points, last }, j) => {
      const y = 25 + step * j, mid = y + (narrow ? 68 : 39)
      const first = points.findIndex(p => p.ratio > 1)
      const lead = points[first]?.period.split('-')
      const dx = (right - left) / (points.length - 1)
      const x = (i: number) => left + i * dx
      const at = (ratio: number) => mid + 29 * (1 - ratio)
      return svg`<path d="M0 ${y}H${w}" stroke="var(--rule)"/>
        <text y="${narrow ? y + 18 : mid - 5}" font-weight="600">${name}</text>
        ${lead && svg`<text x="${narrow ? left + 8 : 0}" y="${narrow ? y + 38 : mid + 17}" fill="var(--lac)">First lead: ${lead[1]} ${lead[0]}</text>`}
        ${[0, 8, 16, 25].map(i => svg`<text x="${x(i)}" y="${mid + 48}" text-anchor="${i === 0 ? 'start' : 'middle'}" fill="var(--slate)">${i === 0 ? 'Q1 2020' : i === 25 ? 'Q2 2026' : points[i]!.period.slice(0, 4)}</text>`)}
        ${[0, 1, 2].map(r => svg`<text x="${left - 5}" y="${at(r) + 5}" fill="var(--slate)" text-anchor="end">${r * 100}</text>`)}
        <path d="M${left} ${mid}H${right}" stroke="var(--slate)" stroke-width="1.5" stroke-dasharray="4 3"/>
        <text x="${right + 9}" y="${at(last.ratio) + 5}" font-weight="600">${(last.ratio * 100).toFixed(1)}</text>
        <path d="M${points.map((p, i) => `${x(i)},${at(p.ratio)}`).join('L')}" stroke="var(--ink)" stroke-width="2.4" fill="none"/>
        <circle cx="${right}" cy="${at(last.ratio)}" r="4" fill="var(--ink)"/>
        ${lead && svg`<circle cx="${x(first)}" cy="${at(points[first]!.ratio)}" r="4.5" fill="var(--lac)" stroke="var(--paper)"/>`}
        ${points.map((p, i) => svg`<rect x="${Math.max(left, x(i) - dx / 2)}" y="${mid - 32}" width="${dx}" height="64" fill="transparent"${tipAttr(() => `${name} · ${p.label}\nIndia: ${fmt(p.india, chart.format)}\nUS: ${fmt(p.us, chart.format)}\n${(100 * p.ratio).toFixed(1)} per 100 US`)} />`)}
        ${[last.india, last.us].map((v, i) => {
          const n = formatNumber(v, chart.format)
          return svg`<text x="${col(i)}" y="${narrow ? y + 18 : mid + 5}" text-anchor="end" font-weight="${(i === 0) === (last.ratio > 1) ? 600 : 400}"${attr('data-alt', n.alt)}>${n.text}</text>`
        })}`
    })}</g>`)
}

/** Read an absolute gap and a multiple together, with both source counts in reach. */
const gapLedger: Decision['plot'] = (chart, width) => {
  const series = drawn(chart)
  if (chart.kind !== 'line') throw new Error(chart.slug)
  const rows = chart.panels!.map(panel => {
    const pair = panel.series.map(key => series.find(s => s.key === key)!)
    const counts = ['2026-Q1', '2026-Q2'].flatMap(q => pair.map(s => s.points.find(p => p.x === q)?.y))
    const india = counts[2]!, us = counts[3]!
    return { name: panel.label, counts, gap: us - india, ratio: us / india }
  }).sort((a, b) => b.gap - a.gap)
  const narrow = width === 'narrow', w = WIDTH[width], step = narrow ? 65 : 46
  const left = narrow ? 0 : 486, right = narrow ? 168 : 658
  const col = (i: number) => (narrow ? 135 : 210) + i * (narrow ? 47 : 76) + (i > 1 ? 9 : 0)
  const maxRatio = Math.max(...rows.map(r => r.ratio))
  return frame(width, 54 + step * rows.length, chart.title, svg`<g fill="var(--ink)" font-size="${narrow ? 14 : 16}">
    <g font-weight="600"><text y="38">Tool tag</text>
      <g text-anchor="end"><text x="${col(1)}" y="16">Q1 2026</text><text x="${col(3)}" y="16">Q2 2026</text>
        ${['India', 'US', 'India', 'US'].map((c, i) => svg`<text x="${col(i)}" y="38">${c}</text>`)}
        ${!narrow && svg`<text x="${right + 126}" y="38">US lead: Q1 to Q2</text>`}
        <text x="${w - 2}" y="16">Q2</text><text x="${w - 2}" y="38">US/India</text></g></g>
    <path d="M0 46H${w}" stroke="var(--rule)"/>
    ${rows.map(({ name, counts, gap, ratio }, j) => {
      const y = 70 + j * step, barY = narrow ? y + 19 : y - 5
      const length = (right - left) * gap / rows[0]!.gap
      const previous = counts[0] == null ? '–' : fmt(counts[1]! - counts[0])
      return svg`<g${tipAttr(() => `${name} · Q2 2026\nIndia: ${fmt(counts[2]!)}\nUS: ${fmt(counts[3]!)}\nDifference: ${fmt(gap)}`)}>
        <text y="${y}">${name}</text>
        <g text-anchor="end">${counts.map((v, i) => svg`<text x="${col(i)}" y="${y}" fill="${i < 2 ? 'var(--slate)' : 'var(--ink)'}">${v == null ? '–' : fmt(v)}</text>`)}
          <text x="${w - 2}" y="${y}" font-weight="${ratio === maxRatio ? 700 : 400}">${ratio.toFixed(2)}×</text></g>
        <rect x="${left}" y="${barY - 6}" height="12" width="${length}" fill="${fillVar('s7')}"/>
        <text x="${narrow ? w - 2 : right + 126}" text-anchor="end" y="${barY + 5}" font-weight="${j ? 400 : 700}">${narrow ? 'US lead ' : ''}${previous} → ${fmt(gap)}</text></g>`
    })}</g>`)
}

const staffBalance: Decision['plot'] = (chart, width) => {
  const firms = drawn(chart)
  const narrow = width === 'narrow', w = WIDTH[width]
  const years = firms[0]!.points.map(p => p.x)
  const rows = firms.map(s => ({ name: s.label, values: years.map(year => s.points.find(p => p.x === year)!.y!) }))
    .sort((a, b) => a.values.at(-1)! - b.values.at(-1)!)
  const total = years.map((_, i) => rows.reduce((sum, row) => sum + row.values[i]!, 0))
  const max = Math.max(...total.map(Math.abs), ...rows.flatMap(row => row.values.map(Math.abs)))
  const columns = narrow ? 3 : years.length, step = (w - (narrow ? 106 : 150)) / columns
  const col = (i: number) => w - step * (columns - i - .5)
  return frame(width, narrow ? 504 : 248, chart.title, svg`<g fill="var(--ink)" font-size="${narrow ? 14 : 16}">
    ${(narrow ? [0, 3] : [0]).map((start, k) => svg`<g transform="translate(0,${k * 256})">
      <text y="18" font-weight="600">World staff</text>
      ${years.slice(start, start + columns).map((year, i) => svg`<text x="${col(i)}" y="18" text-anchor="middle">${year.replace('-', '–')}</text>`)}
      <path d="M0 26H${w}M0 204H${w}" stroke="var(--rule)"/>
      ${[...rows, { name: 'Combined', values: total }].map(({ name, values }, j) => {
        const sum = j === rows.length, y = sum ? 230 : 49 + j * 35
        return svg`<g font-weight="${sum ? 600 : 400}"><text y="${y}">${name}</text>
          ${values.slice(start, start + columns).map((v, i) => {
            const n = formatNumber(v, chart.format)
            return svg`<rect x="${col(i) - step / 2 + 2}" y="${y - 20}" width="${step - 4}" height="30" fill="${fillVar(v < 0 ? 's1' : 's4')}" fill-opacity="${.06 + .46 * Math.sqrt(Math.abs(v) / max)}"/>
              <text x="${col(i)}" y="${y}" text-anchor="middle"${attr('data-alt', n.alt)}>${n.text}</text>`
          })}</g>`
      })}</g>`)}</g>`)
}

const tagLeaders: Decision['plot'] = (chart, width) => {
  if (chart.kind !== 'bars') throw new Error(chart.slug)
  const series = seriesOf(chart)
  const periods = [...new Set(series.map(s => s.points[0]!.row.period!))]
  const rows = series[0]!.points.map(({ x }) => {
    const values = periods.map(period => {
      const value = (country: string) => series.find(s => s.key === `${period}-${country}`)!.points.find(p => p.x === x)!.y!
      const india = value('india'), us = value('US')
      return { india, us, lead: india > us }
    })
    return { name: chart.labels![x]!, values, last: values.at(-1)! }
  }).sort((a, b) => b.last.india / b.last.us - a.last.india / a.last.us)
  const narrow = width === 'narrow'
  const w = WIDTH[width], step = narrow ? 27 : 30
  const x = (i: number) => narrow ? 126 + i * 26 : 245 + i * 88
  const count = (i: number) => w - 2 - (1 - i) * (narrow ? 55 : 142)
  const h = 82 + rows.length * step
  return frame(width, h, chart.title, svg`<g fill="var(--ink)" font-size="${narrow ? 14 : 16}">
    <g font-weight="600"><text y="39">Project tag</text>
      <g text-anchor="middle"><text x="${x(1)}" y="16">2025</text><text x="${x(3.5)}" y="16">2026</text>
        ${periods.map((p, i) => svg`<text x="${x(i)}" y="39">${p.slice(-2)}</text>`)}</g>
      <g text-anchor="end"><text x="${w - 2}" y="16">Apr–Jun 2026</text>
        <text x="${count(0)}" y="39">India</text><text x="${count(1)}" y="39">US</text></g>
    </g>
    <path d="M0 47H${w} M${x(2.5)} 2V${h - 4}" stroke="var(--rule)"/>
    ${rows.map(({ name, values, last }, j) => {
      const y = 48 + (j + .5) * step
      return svg`<g><text y="${y + 5}">${name}</text>
        ${values.map(({ india, us, lead }, i) => {
          const cell = narrow ? 23 : 80
          return svg`<g${tipAttr(() => `${name} · ${periods[i]}\nIndia: ${fmt(india, chart.format)}\nUS: ${fmt(us, chart.format)}`)}>
            <rect x="${x(i) - cell / 2}" y="${y - 11}" width="${cell}" height="22" fill="${fillVar(lead ? 'ink' : 's7')}" fill-opacity="${lead ? 1 : .12}"/>
            <text text-anchor="middle" x="${x(i)}" y="${y + 5}" fill="${lead ? 'var(--paper)' : 'var(--s7)'}" font-weight="600">${lead ? narrow ? 'IN' : 'India' : 'US'}</text></g>`
        })}
        ${[last.india, last.us].map((v, i) => svg`<text x="${count(i)}" text-anchor="end" y="${y + 5}" font-weight="${last.lead === (i === 0) ? 600 : 400}">${fmt(v, chart.format)}</text>`)}
      </g>`
    })}
    <path d="M0 ${h - 32}H${w}" stroke="var(--rule)"/>
    <g font-weight="600"><text y="${h - 10}">India ahead</text>${periods.map((_, i) => svg`<text text-anchor="middle" x="${x(i)}" y="${h - 10}">${rows.filter(r => r.values[i]!.lead).length}</text>`)}</g>
  </g>`)
}

function strip(y: number, w: number, shares: number[], colors: Token[]) {
  let left = 0
  return shares.map((share, i) => {
    const x = left, width = w * share / 100
    left += width
    const color = colors[i]!
    return svg`<rect x="${x}" y="${y}" width="${width}" height="35" fill="${fillVar(color)}" stroke="var(--paper)"/>
      <text x="${x + width / 2}" y="${y + 22}" text-anchor="middle" fill="${textOn(color)}" font-weight="600">${share.toFixed(1)}%</text>`
  })
}

const purpose: Decision['plot'] = (chart, width) => {
  const w = WIDTH[width], narrow = width === 'narrow'
  const labels = ['Work', 'Personal', 'Coursework']
  const colors: Token[] = ['ink', 's4', 's6']
  return frame(width, 177, chart.title, svg`<g font-size="${narrow ? 14 : 16}" fill="var(--ink)">
    ${labels.map((label, i) => svg`<g transform="translate(${i * w / 3},4)"><rect width="13" height="13" fill="${fillVar(colors[i]!)}"/><text x="19" y="12">${label}</text></g>`)}
    ${drawn(chart).map((s, i) => {
      const shares = labels.map(label => s.points.find(p => p.x === label)!.y!)
      const y = 48 + 69 * i
      return svg`<text y="${y - 5}" font-weight="600">${s.label}</text>
        <g${tipAttr(() => [s.label, ...shares.map((v, j) => `${labels[j]}: ${v.toFixed(2)}%`)].join('\n'))}>${strip(y, w, shares, colors)}</g>`
    })}</g>`)
}

const requests: Decision['plot'] = (chart, width) => {
  if (chart.kind !== 'bars') throw new Error(chart.slug)
  const [india, us] = drawn(chart)
  const rows = india!.points.map(p => {
    const a = p.y!, b = us!.points.find(q => q.x === p.x)!.y!
    return { name: chart.labels![p.x]!, a, b, gap: a - b }
  }).sort((a, b) => b.gap - a.gap)
  const w = WIDTH[width], narrow = width === 'narrow', step = narrow ? 38 : 29
  const zero = narrow ? 128 : 630, half = narrow ? 123 : 193
  const col = (i: number) => (narrow ? 356 : 408) - (1 - i) * (narrow ? 67 : 84)
  const h = 36 + rows.length * step
  return frame(width, h, chart.title, svg`<g font-size="${narrow ? 14 : 16}" fill="var(--ink)">
    <g font-weight="600"><text y="17">Request</text><text x="${col(0)}" y="17" text-anchor="end">India</text>
      <text x="${col(1)}" y="17" text-anchor="end" fill="var(--s7)">US</text>
      <text x="${zero - 6}" y="17" text-anchor="end" fill="var(--s7)">US higher</text><text x="${zero + 6}" y="17">India higher</text></g>
    <path d="M0 25H${w}" stroke="var(--rule)"/>
    ${rows.map(({ name, a, b, gap }, i) => {
      const y = 44 + i * step, mid = narrow ? y + 14 : y - 5
      const end = zero + gap * half / 8
      return svg`<g${tipAttr(() => `${name}\nIndia: ${a.toFixed(2)}%\nUS: ${b.toFixed(2)}%`)}>
        <text y="${y}">${name}</text>
        ${[a, b].map((v, j) => svg`<text x="${col(j)}" y="${y}" text-anchor="end">${v.toFixed(2)}%</text>`)}
        <path d="M${zero} ${mid - 7}v14" stroke="var(--slate)"/>
        <rect x="${Math.min(zero, end)}" y="${mid - 4}" width="${Math.abs(end - zero)}" height="8" fill="${fillVar(gap > 0 ? 'ink' : 's7')}"/>
        <text x="${w - 2}" y="${mid + 5}" text-anchor="end" font-weight="600" fill="${gap > 0 ? 'var(--ink)' : 'var(--s7)'}">${narrow ? (gap > 0 ? 'India ' : 'US ') : ''}${fmt(narrow ? Math.abs(gap) : gap, { signed: !narrow, decimals: 2 })}${narrow ? ' pp' : ''}</text></g>`
    })}</g>`)
}

const exposure: Decision['plot'] = (chart, width) => {
  const w = WIDTH[width], narrow = width === 'narrow'
  const value = (key: string) => drawn(chart)[0]!.points.find(p => p.x === key)!.y!
  const more = value('Complementary'), less = value('Substitutable'), low = value('Low exposure')
  const high = more + less
  return frame(width, 227, chart.title, svg`<g fill="var(--ink)" font-size="${narrow ? 14 : 16}">
    <text y="17" font-weight="600">All jobs in India</text>
    <text y="41">Low exposure</text><text x="${w}" y="41" text-anchor="end">High exposure</text>
    ${strip(49, w, [low, high], ['slate', 's6'])}
    <path d="M${w * low / 100} 85L1 139H${w - 1}V85Z" fill="var(--s6)" fill-opacity=".12"/>
    <text y="119" font-weight="600">Within high exposure</text>
    ${strip(139, w, [100 * more / high, 100 * less / high], ['s2', 's3'])}
    <text y="195">More human input</text><text x="${w}" y="195" text-anchor="end">Less human input</text>
    <text y="216">${more.toFixed(2)}% of all jobs</text><text x="${w}" y="216" text-anchor="end">${less.toFixed(2)}% of all jobs</text>
  </g>`)
}

const modelSupport: Decision['plot'] = (chart, width) => {
  if (chart.kind !== 'bars') throw new Error(chart.slug)
  const series = drawn(chart), w = WIDTH[width], narrow = width === 'narrow'
  const teams = series[0]!.points.toSorted((a, b) => b.y! - a.y!)
  const step = narrow ? 41 : 34, bottom = 31 + teams.length * step
  const end = (i: number) => w - 2 - (1 - i) * (narrow ? 102 : 175)
  const amount = (value: number, i: number, y: number) => svg`<text x="${end(i)}" y="${y}" text-anchor="end"${attr('data-alt', fmt(value, { decimals: 2 }))}>${fmt(value * 10, { decimals: 1 })}</text>`
  return frame(width, bottom + 36, chart.title, svg`<g font-size="${narrow ? 14 : 16}" fill="var(--ink)">
    <g font-weight="600"><text y="17" data-alt="₹ crore">₹ million</text>
      ${series.map((s, i) => svg`<rect x="${end(i) - (narrow ? 90 : 105)}" y="7" width="10" height="10" fill="${fillVar(s.color)}"/><text x="${end(i)}" y="17" text-anchor="end">${s.label}</text>`)}</g>
    <path d="M0 25H${w}M0 ${bottom}H${w}" stroke="var(--rule)"/>
    ${teams.map(({ x }, j) => {
      const y = 48 + j * step, left = narrow ? 0 : 180
      return svg`<text y="${y}">${chart.labels?.[x] ?? x}</text>${series.map((s, i) => {
        const value = s.points.find(p => p.x === x)!.y!
        const length = value / teams[0]!.y! * (end(0) - left - (narrow ? 78 : 110))
        return svg`<rect x="${left}" y="${y + (narrow ? 5 : -13) + i * 7}" width="${length}" height="6" fill="${fillVar(s.color)}"/>${amount(value, i, y)}`
      })}`
    })}
    <g font-weight="600"><text y="${bottom + 23}">Total</text>
      ${series.map((s, i) => amount(s.points.reduce((sum, p) => sum + p.y!, 0), i, bottom + 23))}</g>
  </g>`)
}

const tradeRatios: Decision['plot'] = (chart, width) => {
  if (chart.kind !== 'bars') throw new Error(chart.slug)
  const series = drawn(chart), w = WIDTH[width], narrow = width === 'narrow'
  const rows = series.at(-1)!.points.toSorted((a, b) => b.y! - a.y!)
  const cell = narrow ? w / 4 : 146, step = narrow ? 64 : 45
  const left = w - 4 * cell, col = (i: number) => left + cell * (i + .5)
  return frame(width, 32 + step * rows.length, chart.title, svg`<g fill="var(--ink)" font-size="${narrow ? 14 : 16}">
    ${series.map((s, i) => svg`<text x="${col(i)}" y="17" text-anchor="middle" font-weight="600">${s.label}</text>`)}
    ${rows.map(({ x }, j) => {
      const y = 27 + j * step, name = chart.labels![x]!
      return svg`<text y="${y + 19}">${name}</text>${series.map((s, i) => {
        const value = s.points.find(p => p.x === x)!.y!, cy = y + (narrow ? 42 : 15)
        return svg`<g${tipAttr(() => `${name} · ${s.label}\nUS$${value.toFixed(2)} per US$100 imported`)}>
          <rect x="${col(i) - cell / 2 + 2}" y="${cy - 15}" width="${cell - 4}" height="30" fill="var(--s4)" fill-opacity="${value / 65}"${attr('stroke', i === 3 && value < 1 ? 'var(--ink)' : undefined)}/>
          <text x="${col(i)}" y="${cy + 5}" text-anchor="middle" font-weight="${i === 3 ? 600 : 400}">${value.toFixed(2)}</text></g>`
      })}`
    })}</g>`)
}

export const ai: Record<string, Decision> = {
  '225': {
    question: 'Did India pass the US on both GitHub tags?',
    title: 'India passed the US in machine learning contributors in Q1 2026, but trailed on language models',
    note: 'GitHub estimates location from IP addresses. A developer can count under both tags.',
    decision: 'Keep the two lines on a shared scale in both panels. Use solid ink for India and a dashed line for the US. A final ranking would lose the reversal.',
    lookup: 'In April–June 2026, the US led India 10,386 to 6,214 on large language models.',
    callouts: [
      { series: 'machine-learning-india', x: '2026-Q1', label: 'India 5,326' },
      { series: 'machine-learning-US', x: '2026-Q1', label: 'US 4,766' },
    ],
    plot: countryPanels,
  },
  '226': {
    question: 'Did India catch up as more developers worked on AI agents?',
    title: 'AI agent contributors in India nearly doubled from Q1 to Q2 2026, yet the US lead grew',
    note: 'GitHub estimates location from IP addresses. The tags describe projects, not deployed agents.',
    decision: 'Use the same two country lines as the previous panels. Label both quarters so the widening gap is visible even where paired column labels collide.',
    lookup: 'The US count rose from 3,591 to 7,464 in the first two quarters of 2026.',
    callouts: [
      { series: 'ai-agents-india', x: '2026-Q1', label: 'India 1,628' },
      { series: 'ai-agents-US', x: '2026-Q1', label: 'US 3,591' },
    ],
    plot(chart, width) {
      if (chart.kind !== 'columns') throw new Error(chart.slug)
      return renderLine({ ...chart, kind: 'line', panels: undefined,
        series: chart.series.map(s => ({ ...s, dash: s.key === 'ai-agents-US' })),
      }, width)
    },
  },
  '227': {
    question: 'How did generative AI use in India compare with the typical economy?',
    title: 'In April–June 2026, an estimated 18.5% of working-age people in India used generative AI',
    subtitle: 'The median was 15.4% that quarter, giving each of 147 economies equal weight.',
    decision: 'The two quarterly dots overlap on phones. Print both estimates, compare the latest levels from zero and mark the median across all rows. Accent India, not the fastest increase.',
    lookup: 'China rose from 16.4% to 17.5%.',
    plot(chart, width) {
      const [first, last] = drawn(chart)
      const rows = last!.points.toSorted((a, b) => b.y! - a.y!)
      const median = rows.find(p => p.x === 'Median')!.y!
      const w = WIDTH[width]
      const left = width === 'wide' ? 160 : 100
      const step = width === 'wide' ? 110 : 63
      const length = (value: number) => value / rows[0]!.y! * (w - left - step * 2 - 10)
      const height = 28 + rows.length * 32
      return frame(width, height, chart.title, svg`<g fill="var(--ink)" font-size="${width === 'wide' ? 16 : 14}">
        <g font-weight="600"><text y="17">Economy</text><text x="${left}" y="17">Apr–Jun share</text>
        <text x="${w - step - 2}" y="17" text-anchor="end">Jan–Mar</text><text x="${w - 2}" y="17" text-anchor="end">Apr–Jun</text></g>
        <path d="M0 25H${w}" stroke="var(--rule)"/>
        ${rows.map((p, i) => {
          const previous = first!.points.find(q => q.x === p.x)!.y!
          const y = 44 + i * 32
          const ref = p.x === 'Median'
          const india = p.x === 'India'
          return svg`<g font-weight="${india || ref ? 600 : 400}"${tipAttr(() => `${p.x}\nJan–Mar: ${fmt(previous, chart.format)}\nApr–Jun: ${fmt(p.y!, chart.format)}`)}>
            ${ref && svg`<rect y="${y - 16}" width="${w}" height="32" fill="var(--band)"/>`}
            <text y="${y + 5}">${p.x}</text>
            ${!ref && svg`<rect x="${left}" y="${y - 6}" width="${length(p.y!)}" height="12" fill="${fillVar(india ? 'ink' : 'other')}"/>`}
            <text x="${w - step - 2}" y="${y + 5}" text-anchor="end">${fmt(previous, chart.format)}</text>
            <text x="${w - 2}" y="${y + 5}" text-anchor="end">${fmt(p.y!, chart.format)}</text></g>`
        })}
        <path d="M${left + length(median)} 26V${height}" stroke="var(--ink)" stroke-dasharray="4 3"/>
      </g>`)
    },
  },
  '228': {
    question: 'Did AI research grow faster than research overall?',
    title: 'AI’s share of research with an Indian affiliation more than doubled',
    subtitle: 'OpenAlex counts works with at least one author at an Indian institution and classifies each by its main topic.',
    note: 'OpenAlex counts computer vision separately and can add works to earlier years.',
    decision: 'Keep one line for the share and label 2020 as well as the endpoints. Two lines for counts would hide the change in the share.',
    lookup: 'AI accounted for 2.12% in 2020.',
    callouts: [{ series: 'ai', x: '2010' }, { series: 'ai', x: '2020' }],
  },
  '229': {
    question: 'How close were the two business categories together to government approvals?',
    title: 'IndiaAI approved 78 projects for government bodies and 76 for startups and smaller businesses',
    subtitle: 'Of 190 approvals, 30 went to early-stage startups and 46 to other startups and micro, small and medium enterprises (MSMEs).',
    decision: 'Group the two business rows in gold. Keep government in ink and researchers and students in grey. All six counts share one baseline.',
    lookup: 'Researchers or academia had 27 projects, plus four in the early-stage researcher group.',
    colors: { 'Government entities': 'ink', 'Startups & MSMEs': 's6', 'early-stage startups': 's6' },
  },
  '230': {
    question: 'Did the same country lead on both project tags?',
    title: 'India led the US on TensorFlow projects, but trailed on PyTorch in Q2 2026',
    note: 'These tags include projects that use the tools. They do not measure work on the core libraries alone.',
    decision: 'Group by tool so the two countries meet on each plot. Keep the country colours, line patterns and shared scale from the opening comparison. The close finishes in 2025 rule out a lasting lead.',
    lookup: 'On PyTorch the US led India by 2,183 to 1,740 in April–June 2026.',
    plot: countryPanels,
  },
  '231': {
    question: 'When did Wikipedia traffic from India turn down across languages?',
    title: 'Views from India fell year on year for ten straight months across four Wikipedia editions',
    subtitle: 'Monthly pageviews in millions. Red shows May 2024–February 2025. Dashes show the same months a year earlier. Percentages compare the totals.',
    unit: 'million pageviews',
    note: 'Wikimedia rounds counts up to the next thousand. Gaps mark bot filter changes in March 2025 and June 2026. Pageviews cannot show whether readers switched to AI.',
    decision: 'Trace all 59 months per edition on separately labelled scales. Compare the highlighted stretch with the same months one year earlier, before either method break. A single November exaggerated the annual decline.',
    lookup: 'Tamil pageviews fell 29.7% over the highlighted months compared with a year earlier.',
    plot(chart, width) {
      const narrow = width === 'narrow', cols = narrow ? 1 : 2
      const w = narrow ? WIDTH.narrow : 438, h = narrow ? 171 : 210
      return frame(width, h * 4 / cols, chart.title, svg`<g fill="var(--ink)" font-size="14">
        ${drawn(chart).map(({ label, points }, j) => {
          const total = (start: number) => points.slice(start, start + 10).reduce((n, p) => n + p.y!, 0)
          const change = 100 * (total(28) / total(16) - 1)
          const max = Math.max(...points.map(p => p.y!)) / 1e6
          const step = max > 100 ? 200 : max > 20 ? 20 : 4
          const ceiling = Math.ceil(max / step) * step
          const dx = (w - 54) / (points.length - 1), x = (i: number) => 43 + i * dx
          const y = (v: number) => h - 36 - v / ceiling * (h - 73)
          return svg`<g transform="translate(${(j % cols) * (w + 36)},${Math.floor(j / cols) * h})">
            <g font-size="16" font-weight="600"><text y="17">${label}</text>
              <text x="${w - 2}" y="17" text-anchor="end" fill="var(--s1)">${change.toFixed(1).replace('-', '−')}%</text></g>
            ${[0, ceiling / 2, ceiling].map(t => svg`<path d="M${x(0)} ${y(t)}H${x(58)}" stroke="var(--grid)"/><text x="37" y="${y(t) + 4}" text-anchor="end">${t}</text>`)}
            ${[0, 12, 24, 36, 48].map(i => svg`<text x="${x(i)}" y="${h - 15}" text-anchor="middle">${points[i]!.x.slice(0, 4)}</text>`)}
            ${[38, 53].map(i => svg`<path d="M${x(i - .5)} 34V${y(0)}" stroke="var(--rule)" stroke-width="2"/>`)}
            <path d="M${points.slice(16, 26).map((p, i) => `${x(28 + i)},${y(p.y! / 1e6)}`).join('L')}" fill="none" stroke="var(--ink)" stroke-dasharray="4 3" stroke-width="2"/>
            ${[[0, 28], [28, 37], [38, 52], [53, 58]].map(([a, b]) => svg`<path d="M${points.slice(a, b! + 1).map((p, i) => `${x(a! + i)},${y(p.y! / 1e6)}`).join('L')}" fill="none" stroke="${a === 28 ? 'var(--s1)' : 'var(--slate)'}" stroke-width="${a === 28 ? 3.5 : 2}" stroke-linejoin="round"/>`)}
            ${[28, 37].map(i => svg`<circle cx="${x(i)}" cy="${y(points[i]!.y! / 1e6)}" r="3.5" fill="var(--s1)"/>`)}
            ${points.map((p, i) => svg`<rect x="${x(i - .5)}" y="32" width="${dx}" height="${h - 68}" fill="transparent"${tipAttr(() => `${label} · ${p.label}\n${fmt(p.y!, chart.format)} pageviews`)}/>`)}
          </g>`
        })}</g>`)
    },
  },
  '232': {
    question: 'How common was paying for AI compared with using it?',
    title: 'Among firms the survey covered in India, 23.4% used AI and 3.5% paid for it',
    subtitle: 'Both shares cover all formal firms with at least five employees in the sectors surveyed.',
    note: 'The World Bank surveyed 1,355 establishments in India and 401 in the US in different months.',
    decision: 'Paired dots preserve the US comparison and the similar gaps without suggesting that the shares can be added. Use the same filled India dot and open US ring for both survey charts.',
    lookup: 'In the US, 42.7% used AI and 23.1% paid for it.',
    plot(chart, width) {
      if (chart.kind !== 'bars') throw new Error(chart.slug)
      return renderDots({ ...chart, kind: 'dots', order: ['Uses any AI', 'Pay for AI'], focus: ['Uses any AI', 'Pay for AI'], axis: { min: 0, max: 50 } }, width)
    },
  },
  '233': {
    question: 'Which changes did firms say would help them use AI?',
    title: 'AI priorities: firms in India favoured digital infrastructure. US firms favoured staff training.',
    note: 'The World Bank surveyed 1,355 formal workplaces in India and 401 in the US in different months. Only selected industries and workplaces with five or more employees qualified.',
    decision: 'Join answers by policy. Paired dots show which answer led in each country, unlike a ranking by gap. Label graduate skills too: the widest gap is not the most popular answer.',
    lookup: 'Better graduate skills: 57.4% in India and 23.8% in the US.',
    plot(chart, width) {
      if (chart.kind !== 'dots') throw new Error(chart.slug)
      const order = drawn(chart)[0]!.points.map(p => p.x)
      return renderDots({ ...chart, order, focus: order, axis: { min: 0, max: 80 } }, width)
    },
  },
  '234': {
    question: 'How often did revenue rise as the workforce shrank?',
    title: 'At five Indian IT firms, combined revenue rose every year but staff fell twice',
    subtitle: 'Annual change in combined revenue in current US dollars and worldwide staff at the end of March.',
    note: 'FastNus reconstructed some revenue figures. We did not verify every company filing. These changes cannot isolate the effect of AI.',
    decision: 'Keep paired columns with a shared zero. The two dips would be harder to locate on indexed growth lines. Place staff on the right each year and label both declines.',
    lookup: 'Staff fell 4.24% in 2023–24 and 0.45% in 2025–26.',
    callouts: [{ series: 'staff', x: '2023-24', label: '−4.24%' }, { series: 'staff', x: '2025-26', label: '−0.45%' }],
  },
  '235': {
    question: 'Was India’s share of worldwide AI research larger than its share across all fields?',
    title: 'Among publications with a known country in 2025, 10.47% in AI and 6.42% overall listed an Indian institution',
    subtitle: 'The worldwide total for all fields includes AI.',
    note: 'OpenAlex recorded a country for 81% of AI works and 57% of all works in 2025.',
    decision: 'Label both lines directly. The separation lasts all 16 years. Avoid a multiplier sensitive to the first year or an area that might imply addition.',
    lookup: 'In 2020 India accounted for 7.45% of AI works and 4.75% across all fields with a known country.',
    callouts: [{ series: 'all', x: '2020', label: '4.75% in 2020' }, { series: 'ai', x: '2020', label: '7.45% in 2020' }],
  },
  '236': {
    question: 'How widely did the India–US ranking change across project tags?',
    title: 'India led the US on 10 of 17 selected GitHub tags, up from three a year earlier',
    subtitle: 'Each cell shows which country had more contributors to public projects. Tags are in order of the latest India-to-US ratio.',
    note: 'The 17 tags include Docker and automation. Contributors can appear under several tags.',
    decision: 'Show all five comparable quarters. Country names and ink for India preserve the reversals in greyscale. Sort by the latest India-to-US ratio and print counts so a narrow lead looks different from a large one.',
    lookup: 'On Docker the US still led, 4,638 to 4,458, in April–June 2026.',
    plot: tagLeaders,
  },
  '237': {
    question: 'Did India close the gap in both retrieval and tool connections?',
    title: 'India pulled ahead on RAG projects. The US lead widened on MCP.',
    subtitle: 'GitHub contributors to projects tagged for retrieval (RAG) or connecting models to tools (MCP).',
    note: 'India first led on RAG by 96 contributors in Q3 2025.',
    callouts: [{ series: 'rag-US', x: '2025-Q4', label: 'Q4 2025: US led by 7' }],
    decision: 'Match both scales and keep India solid in each panel. A two-date ranking would miss the brief reversal on RAG.',
    lookup: 'MCP ended at 6,900 in the US and 2,183 in India.', plot: countryPanels,
  },
  '238': {
    question: 'Did the country with more contributors change as both tags grew?',
    title: 'India passed the US on LangChain in 2024 and stayed behind on Ollama',
    note: 'GitHub withholds counts below 100. A missing count does not mean zero.',
    callouts: [{ series: 'langchain-india', x: '2024-Q3', label: 'India led by 14' }],
    decision: 'Show all reported quarters. Starting both panels in late 2024 would erase the four quarters when the US led on LangChain.',
    lookup: 'Ollama ended at 1,436 in India and 1,720 in the US.', plot: countryPanels,
  },
  '239': {
    question: 'Which project groups did India catch up on first?',
    title: 'In Q2 2026, India led the US on all three tags for the first time since tracking began',
    subtitle: 'GitHub contributors in India per 100 in the US. The dashed line marks 100, or equal counts.',
    note: 'NLP means natural language processing. A project can carry several tags.',
    unit: 'contributors and India per 100 US',
    decision: 'Align the three ratios at parity as in Iris. Keep exact counts alongside so the lead cannot be mistaken for a headcount.',
    lookup: 'Deep learning ended at 2,969 in India and 2,276 in the US.', plot: countryTrends,
  },
  '240': {
    question: 'Did the US lead shrink as Indian participation rose?',
    title: 'Claude Code contributors in India nearly tripled from Q1 to Q2 2026. The US lead more than doubled.',
    subtitle: 'Contributors to GitHub projects tagged with each tool. The bars compare US leads in Q2 2026.',
    period: 'Jan–Jun 2026',
    note: 'GitHub withholds counts below 100 (–). Project tags do not measure use of the tools.',
    decision: 'Show the two quarters with Indian counts alongside absolute and relative gaps. Earlier US-only quarters stay in the table. A missing Indian count cannot establish a zero baseline.',
    lookup: 'Claude Code had 6,990 US contributors and 1,785 in India.',
    plot: gapLedger,
  },
  '241': {
    question: 'Did India catch up on projects using every language?',
    title: 'In Q2 2026, India had more GitHub contributors than the US for four of six languages',
    subtitle: 'Each line tracks contributors in India per 100 in the US. The dashed line marks 100, or equal counts.',
    note: 'GitHub identifies languages in a public project. A contributor need not write in that language.',
    unit: 'contributors and India per 100 US',
    decision: 'Use one scale for the ratios to avoid losing Rust under JavaScript. Pair them with exact latest counts for both countries and retain every raw count in the table.',
    lookup: 'Python ended at 908,338 in India and 746,215 in the US.', plot: countryTrends,
  },
  '242': {
    question: 'Did the number of Git pushes approach the US total as closely as the number of projects?',
    title: 'India recorded 71.5 Git pushes per 100 in the US, down from 82.4 a year earlier',
    note: 'From Q2 2025 to Q2 2026, pushes rose 85% in India and 113% in the US.',
    callouts: [{ series: 'git_pushes', x: '2025-Q2', label: 'Q2 2025: 82.4' }],
    decision: 'Use the 100 gridline for parity. A second label there obscured the peak in Git pushes, which a final ranking would hide.',
    lookup: 'Organisations ended at 44.9 per 100 in the US.',
  },
  '243': {
    question: 'When did AI overtake computer vision in the index?',
    title: 'In 2023, Indian research on AI passed computer vision in OpenAlex',
    callouts: [{ series: 'ai', x: '2023', label: '2023: AI led by 220' }],
    decision: 'Keep all four subfields on a common count scale. Mark the crossover rather than reporting a growth factor from the smallest base.',
    lookup: 'Hardware reached 1,619 works in 2025.',
  },
  '244': {
    question: 'How much Indian AI research is free to read, and how much involves another country?',
    title: 'Of India’s 2025 AI publications, 40% were free to read and 18% listed institutions in other countries',
    callouts: [{ series: 'oa', x: '2019', label: '41.54% in 2019' }],
    decision: 'Use separate lines for overlapping groups. Label the earlier open-access peak so the latest rise is not mistaken for a record.',
    lookup: 'The open-access share peaked at 41.54% in 2019.',
  },
  '245': {
    question: 'Which term gained more titles in 2025, reinforcement learning or robotics?',
    title: 'In 2025, robotics appeared in more research titles, but reinforcement learning gained more titles',
    subtitle: 'From 2024 to 2025, Indian research titles mentioning reinforcement learning rose by 693, against 315 for robotics.',
    note: 'OpenAlex matches word variants across fields, including non-AI uses of robotics. A title can match several searches.',
    decision: 'Keep all five annual counts on the same scale. Label the two 2024 levels to show the acceleration beside the larger robotics series.',
    lookup: 'Reinforcement learning appeared in 1,545 titles in 2025.',
    callouts: [{ series: 'titles-rl', x: '2024', label: '852' }, { series: 'titles-robotics', x: '2024', label: '2,050' }],
  },
  '246': {
    question: 'What did the two organisations make public on Hugging Face?',
    title: 'AI4Bharat’s public listings included 145 model repositories and 86 dataset repositories created by September 2026',
    note: 'Variants count separately. Deleted and private repositories are absent.',
    decision: 'Identify all three series directly. Keep model and dataset listings separate because adding them says nothing about the number of distinct models.',
    lookup: 'Sarvam AI had 14 model repositories created by September 2026.',
  },
  '247': {
    question: 'Which companies accounted for the two declines in worldwide staff?',
    title: 'TCS ended 2025–26 with 23,460 fewer staff. The other four firms together added 16,479.',
    subtitle: 'Change in worldwide staff at five Indian IT firms from one March to the next.',
    note: 'Staff changes do not tell us whether AI displaced workers.',
    decision: 'Keep every year including the recovery between the two declines. Exact signed cells preserve smaller losses that the 2021–22 surge compresses on a shared axis.',
    lookup: 'Wipro went from a decline of 22,867 to a gain of 8,810.', plot: staffBalance,
  },
  '248': {
    question: 'How large is the wider field that includes AI?',
    title: 'India’s computer science and neuroscience publication counts each grew about ninefold from 2010 to 2025',
    subtitle: 'Works with an Indian affiliation. Each field has its own scale. Computer science includes AI.',
    decision: 'Show all 16 years with a zero baseline in each field. Give both levels so readers can see the difference in size behind similar multiples.',
    lookup: 'OpenAlex counted 4,611 neuroscience works in 2025.',
    plot(chart, width) {
      if (chart.kind !== 'line') throw new Error(chart.slug)
      return renderLine({ ...chart, panels: chart.series.map(s => ({ label: s.label, series: [s.key], own: true })),
        callouts: drawn(chart).map(s => ({ series: s.key, x: '2010', label: fmt(s.points[0]!.y!, chart.format) })) }, width)
    },
  },
  '249': {
    question: 'Did India pull ahead at the same time on all three tags?',
    title: 'India led the US on all three GitHub tags in Q3 2025 and again in Q2 2026',
    note: 'Only the last eight quarters have all six counts. GitHub withholds counts below 100.',
    decision: 'Keep the full trajectories and pair them with signed differences for every common quarter. The lines alone hide the seven-contributor reversal on Transformers.',
    lookup: 'India trailed by seven on Transformers in Q4 2025 and led 645 to 460 in Q2 2026.',
    plot(chart, width) {
      if (chart.kind !== 'line') throw new Error(chart.slug)
      const series = drawn(chart), panels = chart.panels!
      const counts = new Map(series.map(s => [s.key, new Map(s.points.map(p => [p.x, p.y]))]))
      const periods = series[0]!.points.map(p => p.x).filter(q => series.every(s => counts.get(s.key)!.get(q) != null))
      const w = WIDTH[width], narrow = width === 'narrow'
      const lines = embed(countryPanels(chart, width).html, 0, 0, w)
      const step = (w - (narrow ? 68 : 174)) / panels.length
      const x = (i: number) => w - step * (panels.length - i - .5)
      return frame(width, lines.height + 60 + 26 * periods.length, chart.title, svg`${lines.el}
        <g transform="translate(0 ${lines.height})" fill="var(--ink)" font-size="${narrow ? 14 : 16}">
          <text y="19" font-weight="600">Contributors: India minus US</text>
          ${panels.map((p, i) => svg`<text x="${x(i)}" y="43" text-anchor="middle" font-weight="600">${p.label}</text>`)}
          ${periods.map((q, j) => svg`<g transform="translate(0 ${62 + 26 * j})">
            <text y="5">${q.replace('-', ' ')}</text>
            ${panels.map(({ series: keys, label }, i) => {
              const [a, b] = keys.map(key => counts.get(key)!.get(q)!)
              const gap = a! - b!
              return svg`<g${tipAttr(() => `${label} · ${q}\nIndia: ${fmt(a!)}\nUS: ${fmt(b!)}`)}>
                <rect x="${x(i) - step / 2 + 1}" y="-12" width="${step - 2}" height="24" fill="${fillVar(gap > 0 ? 'ink' : 's7')}" fill-opacity="${gap > 0 ? 1 : .12}"/>
                <text x="${x(i)}" y="5" text-anchor="middle" fill="${gap > 0 ? 'var(--paper)' : 'var(--s7)'}">${fmt(gap, { signed: true })}</text></g>`
            })}</g>`)}
        </g>`)
    },
  },
  '250': {
    question: 'Did India also pass the US on two wider software tags?',
    title: 'The US lead on Docker fell from 939 contributors in Q2 2025 to 180 in Q2 2026',
    decision: 'Show the full history for two non-exclusive software tags. Shared scales reveal the shrinking Docker gap and the different trajectory for automation.',
    lookup: 'Automation ended at 3,266 in India and 4,051 in the US.', plot: countryPanels,
  },
  '251': {
    question: 'Did the same purpose lead in each sample?',
    title: 'Work led Claude use in India. Personal use led in the US.',
    subtitle: 'Share of sampled conversations on individual Claude chat and Cowork plans. Excludes Claude Code and API calls.',
    decision: 'Use two complete strips. Keep each purpose in the same position and colour so the personal and work shares can trade places in size without losing their labels.',
    lookup: 'Coursework made up 21.0% in India and 12.3% in the US.', plot: purpose,
  },
  '252': {
    question: 'Which requests differed most between the two samples?',
    title: 'Claude requests: content and copywriting took a larger share in India, hobbies and lifestyle in the US',
    subtitle: 'Bars show the gap in percentage points (pp) between shares of sampled conversations on individual plans.',
    decision: 'Use signed differences around zero as in Iris, ink to the right for India and magenta to the left for the US. Show both levels so a large gap cannot be mistaken for the most common request.',
    lookup: 'Software development: 13.85% in India and 8.16% in the US.', plot: requests,
  },
  '253': {
    question: 'Where did the largest shares of the Indian sample come from?',
    title: 'Maharashtra, Karnataka, Tamil Nadu and Delhi accounted for 49.8% of Claude’s Indian sample',
    subtitle: 'Anthropic used IP addresses to estimate where each sampled conversation took place.',
    note: 'The shares measure conversations, not how many residents use Claude. Anthropic withheld some estimates.',
    decision: 'Compare shares of the national sample with aligned bars. Highlight the four places together. Keep the tile map for lookup because neither display measures adoption per resident.',
    lookup: 'Telangana accounted for about 6.1% of sampled conversations in India.',
  },
  '254': {
    question: 'For which common tasks did automation outnumber assistance?',
    title: 'Automation outnumbered assistance in three of seven common Claude tasks in India',
    subtitle: 'Share of classified interactions Anthropic labelled as automation. It counted the rest as assistance.',
    decision: 'Use a common 0–100% scale. Highlight only rates above half. A second reference line cuts through values close to half.',
    lookup: 'Software development: 67.64% automation.',
    plot(chart, width) {
      if (chart.kind !== 'bars') throw new Error(chart.slug)
      const colors = Object.fromEntries(drawn(chart)[0]!.points.map(p => [p.x, p.y! > 50 ? 's1' as const : 'other' as const]))
      return renderBars({ ...chart, colors, axis: { min: 0, max: 100 } }, width)
    },
  },
  '255': {
    question: 'How large was the computing allocation relative to the next two lines?',
    title: 'IndiaAI set aside 44% of its budget for computing, more than for models and startup financing combined',
    subtitle: 'Five-year allocations total ₹103.72 billion (₹10,371.92 crore). Actual spending may differ.',
    decision: 'Use orange for computing and gold for the two lines to add. A treemap would obscure the near tie between the two smaller allocations.',
    colors: { 'IndiaAI Compute Capacity': 's8', 'IndiaAI Foundation Models': 's6', 'IndiaAI Startup Financing': 's6' },
    lookup: 'Skills received ₹882.94 crore, about ₹8.83 billion.',
  },
  '256': {
    question: 'How much of the computing support went to a single team?',
    title: 'BharatGen accounted for 49% of computing support for twelve IndiaAI teams',
    subtitle: 'The ministry listed the value of support, not how much it paid out.',
    decision: 'Compare computing values rather than the combined costs. Keep both on the same scale, with orange for computing as in the plan. Stacking hides small and zero amounts.',
    lookup: 'Sarvam had ₹246.72 crore in computing support and no other costs listed.', plot: modelSupport,
  },
  '257': {
    question: 'Did firms name the same barrier to starting and expanding AI use?',
    title: 'Indian firms without AI most often cited cost. Those using AI cited security or privacy most often.',
    decision: 'Separate the groups by colour and row position. Unlike joined dots, the two bars keep near-zero answers legible and do not imply a change over time.',
    lookup: 'Lack of skilled staff: 4.6% of non-users and 19.3% of users.',
  },
  '258': {
    question: 'How often do highly exposed jobs still require substantial human input?',
    title: 'The World Bank estimates that seven in ten Indian jobs with high AI exposure also need substantial human input',
    subtitle: 'The World Bank scored occupations on overlap with AI capabilities and on the need for human judgement or contact.',
    decision: 'Keep Iris’s expansion of the high-exposure segment into a second strip, with the new denominator labelled. Grey low-exposure jobs stay in view. The second strip splits the gold group by human input.',
    lookup: 'Low exposure accounted for 78.1% of all jobs.', plot: exposure,
  },
  '259': {
    question: 'Which sector expected a larger difference between the two scenarios?',
    title: 'Indian service firms expected larger average gains in sales per worker than manufacturers did',
    subtitle: 'With staffing unchanged, firms expected three-year growth in sales per worker to be 3.0 percentage points higher on average if AI developed faster rather than slower.',
    note: 'Almost three in four surveyed firms in India expected little or no gain.',
    decision: 'Give the overall mean in the subtitle. A reference line obscures the services label on phones.',
    lookup: 'The mean across covered firms was 3.0 percentage points.',
    plot(chart, width) {
      if (chart.kind !== 'dots') throw new Error(chart.slug)
      const order = ['Services', 'Manufacturing']
      return renderDots({ ...chart, order, focus: order, axis: { min: 0, max: 5 } }, width)
    },
  },
  '260': {
    question: 'How much installed capacity did the ministry report at each date?',
    title: 'India’s installed data centre capacity more than quadrupled from 2020 to August 2026',
    subtitle: 'Capacity for all uses rose from 375 MW to about 1,575 MW. The ministry did not say whether this includes cooling equipment.',
    decision: 'Show two measured levels on a zero scale rather than invent a path between dates. Use orange for capacity and a grey base year.',
    lookup: 'The ministry reported 375 MW for 2020.', colors: { '2020': 'other', '2026-08': 's8' },
  },
  '261': {
    question: 'What was the difference in electricity use across the three countries?',
    title: 'US data centres used about 20 times as much electricity as India’s',
    note: 'India by Numbers used rounded IEA estimates for all workloads, including cooling.',
    subtitle: 'Estimated electricity use in 2024.',
    decision: 'Align all three estimates at zero. Keep India in ink and the US in magenta. These are levels, not shares of a world total.',
    lookup: 'China’s data centres used about 100 TWh in 2024.', colors: { India: 'ink', 'United States': 's7' },
  },
  '262': {
    question: 'Which products had the lowest exports per dollar of imports?',
    title: 'In two chip categories, India exported less than US$1 per US$100 imported in 2025',
    note: 'Calculations by India by Numbers. These categories include non-AI uses.',
    subtitle: 'Export value per US$100 of imports in each category. Chips inside finished goods count with the finished goods.',
    decision: 'Keep every year, not just the endpoints. Tint the exact ratios on one scale and put the latest leaders first. Tiny chip amounts disappear on the same bar scale as network equipment.',
    lookup: 'Network equipment reached US$37.94 of exports per US$100 of imports in 2025.', plot: tradeRatios,
  },
  '263': {
    question: 'Did processing units overtake network equipment in both trade flows?',
    title: 'Processing units overtook network equipment in India’s imports in 2025, but not in exports',
    note: 'Calculations by India by Numbers. These categories include non-AI uses.',
    subtitle: 'Value of processing units per US$100 of network equipment, separately for imports and exports.',
    decision: 'Draw the import and export ratios separately with direct labels. Keep the 2024 export spike and the 100 benchmark, both lost in a comparison of endpoints.',
    lookup: 'The export ratio reached 59.43 in 2024.',
    callouts: [{ series: 'M', x: '2024', label: '94.11' }, { series: 'X', x: '2024', label: '59.43' }],
  },
  '264': {
    question: 'Did India’s position relative to the US change as much on other GitHub tags?',
    title: 'GitHub contributors in India per 100 in the US: 130 on selected tags, 85 on others',
    subtitle: 'Median across tags in each group, April–June 2026. Each tag counts equally.',
    note: 'The 17 tags come from Paras Chopra’s index. The other 311 also had counts in both countries every quarter. Projects can carry several tags.',
    decision: 'Keep the two lines and parity test from Iris. Red distinguishes the selected tags from the grey comparison. The Q4 dip rules out steady divergence. The last-quarter jump from 92.2 to 130.4 is easier to read than the change in the gap.',
    lookup: 'The median for the 311 other tags was 84.8 per 100 in Q2 2026.',
  },
  '265': {
    question: 'When did personal chats overtake coursework in India?',
    title: 'In India, personal chats with Claude overtook coursework in June 2025',
    note: 'Work’s share fell 9.4 percentage points from February to March 2026. The series ends there because Anthropic changed how it sampled chats in April.',
    callouts: [{ series: 'Personal', x: '2025-06', label: 'Personal: 19% in Jun 2025' }],
    decision: 'Trace all three shares with the same colours as the October comparison. A stacked area would hide the crossover. Do not join the chat series to the later joint sample.',
    lookup: 'Work accounted for 49.64% of the March 2026 sample.',
  },
  '266': {
    question: 'Was India gaining ground on established GitHub projects outside the selected tags too?',
    title: 'In 2026, India passed the US on the typical GitHub tag in both groups',
    subtitle: 'Median contributors in India per 100 in the US. Only tags with counts in both countries every quarter since 2020 qualify.',
    note: 'The eight selected tags include machine learning, Docker and automation. Both groups include projects outside AI.',
    decision: 'Keep the 26-quarter groups fixed. Show the earlier lag, the 2026 crossover and the rise in the wider comparison before introducing newer tags.',
    lookup: 'The other 90 tags reached 121.0 per 100 in Q2 2026.',
  },
}
