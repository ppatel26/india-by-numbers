import { scaleLinear } from 'd3-scale'
import { line } from 'd3-shape'
import { fmt, formatNumber } from '~/lib/format'
import { attr, embed, svg } from '~/lib/markup'
import { colorVar } from '~/lib/tokens'
import { WIDTH, frame, hit, spread, tipAttr, xLabels, yGrid } from './axes'
import type { Decision } from './decision'
import { renderLine, wrapLines } from './line'
import { drawn } from './model'
import { changes } from './paired-review'

// Mark the actual interview rounds. In particular, 2017 to 2021 spans four years, not three.
const rounds: Decision['plot'] = (chart, width) => {
  const series = drawn(chart)
  const years = [...new Set(series.flatMap(s => s.points.map(p => p.t)))].sort((a, b) => a - b)
  const narrow = width === 'narrow', w = WIDTH[width], bottom = narrow ? 277 : 336
  const x = scaleLinear([years[0]!, years.at(-1)!], [61, w - (narrow ? 106 : 177)])
  const y = scaleLinear([0, Math.max(...series.flatMap(s => s.points.map(p => p.y!)))], [bottom, 30]).nice(5)
  const ends = spread(series.map(s => ({ s, y: y(s.points.at(-1)!.y!) })), narrow ? 50 : 40, 22, bottom - 17)
  const percent = (v: number) => fmt(v, chart.format)
  return frame(width, bottom + 35, chart.title, svg`<g font-size="${narrow ? 14 : 16}" fill="var(--ink)">
    ${yGrid(y, y.ticks(5), 46, x(years.at(-1)!), chart.format)}
    ${xLabels(years.map(t => ({ x: x(t), label: String(t) })), bottom + 5)}
    ${ends.map(({ s, y: end, ly }, rank) => {
      const last = s.points.at(-1)!, right = x(last.t), color = colorVar(s.color)
      const name = wrapLines(s.key === 'g20_any' ? 'Digital payment' : s.label, narrow ? 12 : 22, 2)
      // Prior to 2024, payments made led receipts. Keep labels outside the pair.
      const above = series.length === 3 ? s.key === 'g20_made' : rank === 0
      const path = line<(typeof s.points)[number]>().x(p => x(p.t)).y(p => y(p.y!))(s.points)
      return svg`<path d="${path}" fill="none" stroke="${color}" stroke-width="2.5"/>
        ${s.points.map(p => {
          // Label the saving trough below the dot, clear of both steep segments.
          const below = !above || (s.key === 'save_any_t_d' && p.t === 2021)
          return svg`<circle cx="${x(p.t)}" cy="${y(p.y!)}" r="4" stroke="${color}" stroke-width="2" fill="${s.key === 'g20_received' ? 'var(--paper)' : color}"/>
            ${p !== last && svg`<text x="${x(p.t)}" y="${y(p.y!) + (below ? 23 : narrow ? -18 : -12)}" text-anchor="middle" stroke="var(--paper)" stroke-width="3" paint-order="stroke">${p.y!.toFixed(1)}</text>`}`
        })}
        ${Math.abs(end - ly) > 6 && svg`<path d="M${right + 4} ${end}L${right + 11} ${ly}" stroke="var(--slate)"/>`}
        ${name.map((part, i) => svg`<text x="${right + 13}" y="${ly - 3 + i * 16}" font-weight="600">${part}</text>`)}
        <text x="${right + 13}" y="${ly - 3 + name.length * 16}">${percent(last.y!)}</text>`
    })}
    ${years.map((t, i) => {
      const left = i ? (x(t) + x(years[i - 1]!)) / 2 : x(t) - 9
      const right = i + 1 < years.length ? (x(t) + x(years[i + 1]!)) / 2 : x(t) + 9
      return hit(left, 0, right - left, bottom, () => [t, ...series.flatMap(s => {
        const p = s.points.find(p => p.t === t)
        return p ? [`${s.label}: ${percent(p.y!)}`] : []
      })].join('\n'))
    })}
  </g>`)
}

// Keep each demographic pair together. Use the column headings as the marker key.
const groupPairs: Decision['plot'] = (chart, width, social) => {
  if (chart.kind !== 'dots') throw new Error(chart.slug)
  const series = drawn(chart), w = WIDTH[width], narrow = width === 'narrow'
  const groups = social && chart.slug === 'digital-merchant-payments-by-group'
    ? chart.order!.filter(key => key === 'all' || chart.focus?.includes(key)) : chart.order!
  const start = narrow ? 112 : 204, end = w - (narrow ? 153 : 243)
  const x = scaleLinear([0, 100], [start, end])
  const col = (i: number) => w - (narrow ? 36 : 48) - (1 - i) * (narrow ? 65 : 126)
  const step = narrow ? 44 : 34
  const marker = (s: typeof series[number], at: number, y: number) => svg`<circle cx="${at}" cy="${y}" r="${narrow ? 3 : 4}" stroke="${colorVar(s.color)}" stroke-width="2" fill="${chart.hollow?.includes(s.key) ? 'var(--paper)' : colorVar(s.color)}"/>`
  return frame(width, 49 + groups.length * step, chart.title, svg`<g font-size="${narrow ? 14 : 16}" fill="var(--ink)">
    ${[0, 50, 100].map(v => svg`<text x="${x(v)}" y="32" text-anchor="middle">${v}%</text>`)}
    ${series.map((s, i) => svg`${marker(s, col(i), 9)}<text text-anchor="middle" x="${col(i)}" y="32" font-weight="600">${s.key === 'merchant_pay' ? 'Paid' : s.label}</text>`)}
    ${groups.map((key, i) => {
      const top = 44 + i * step, mid = top + step / 2
      const values = series.map(s => s.points.find(p => p.x === key)!.y!)
      const label = chart.labels![key]!, lines = wrapLines(label, narrow ? 15 : 26, 2)
      return svg`<g font-weight="${!i || chart.focus?.includes(key) ? 600 : 400}"${tipAttr(() => [label, ...series.map((s, j) => `${s.label}: ${fmt(values[j]!, chart.format)}`)].join('\n'))}>
        ${!i && svg`<rect y="${top}" width="${w}" height="${step}" fill="var(--band)"/>`}
        ${i % 2 === 1 && svg`<path d="M0 ${top}H${w}" stroke="var(--rule)"/>`}
        ${lines.map((part, j) => svg`<text y="${mid + 5 + (j - (lines.length - 1) / 2) * 16}">${part}</text>`)}
        <path d="M${x(values[0]!)} ${mid}H${x(values[1]!)}" stroke="var(--slate)"/>
        ${series.map((s, j) => svg`${marker(s, x(values[j]!), mid)}<text text-anchor="end" x="${col(j) + 21}" y="${mid + 5}">${fmt(values[j]!, chart.format)}</text>`)}
      </g>`
    })}
  </g>`)
}

export const money: Record<string, Decision> = {
  '267': {
    question: 'Did fewer withdrawals accompany the rise in UPI transactions?',
    title: 'UPI transactions rose and ATM withdrawals fell year on year for 45 months in a row',
    subtitle: 'Monthly transaction counts compared with the same month a year earlier.',
    note: 'UPI includes transfers between people. Withdrawals do not measure cash spending.',
    period: 'Jun 2021–Nov 2026', unit: 'year-on-year % change', alternative: 'Monthly counts',
    decision: 'Use one percentage scale and a zero line. The two different scales in the blind study exaggerate the change in withdrawals. Keep the original counts for levels.',
    lookup: 'In January to March 2022 withdrawals were below a year earlier and UPI was up. ATM growth rebounded in April and last turned negative in March 2023.',
    plot(chart, width) {
      const w = WIDTH[width], narrow = width === 'narrow'
      const series = drawn(chart).map(s => ({ ...s, rates: s.points.slice(12).map((p, i) => ({
        ...p, rate: 100 * (p.y! / s.points[i]!.y! - 1),
      })) }))
      const months = series[0]!.rates
      const x = scaleLinear([0, months.length - 1], [52, w - 87])
      const y = scaleLinear([-20, 140], [narrow ? 270 : 350, 36])
      const start = x(months.findIndex(p => p.x === '2023-03'))
      const jan = months.findIndex(p => p.x === '2022-01')
      const rate = (v: number) => fmt(v, { signed: true, decimals: 1, unit: '%' })
      const step = x(1) - x(0)
      return frame(width, y(-20) + 63, chart.title, svg`<g fill="var(--ink)" font-size="14">
        <path d="M${start} 25V${y(-20)}" stroke="var(--slate)" stroke-dasharray="3 3"/>
        <text x="${start}" y="16" text-anchor="middle">Mar 2023</text>
        ${yGrid(y, [-20, 0, 20, 40, 60, 80, 100, 120, 140], x(0), x(months.length - 1), { unit: '%' })}
        ${series.map(s => {
          const last = s.rates.at(-1)!.rate
          const path = line<number>().x((_, i) => x(i)).y(y)(s.rates.map(p => p.rate))
          return svg`<path d="${path}" stroke="${colorVar(s.color)}" fill="none" stroke-width="2.5"/>
            <text x="${w - 78}" y="${y(last) - 3}" font-weight="600">${s.label}</text>
            <text x="${w - 78}" y="${y(last) + 14}">${rate(last)}</text>`
        })}
        ${xLabels(months.flatMap((p, i) => p.x.endsWith('-01') ? [{ x: x(i), label: p.x.slice(0, 4) }] : []), y(-20) + 5)}
        <text x="${x(0)}" y="${y(-20) + 54}">Jan 2022: ${series.map(s => `${s.label} ${rate(s.rates[jan]!.rate)}`).join(', ')}</text>
        ${months.map((p, i) => hit(x(i) - step / 2, 28, step, y(-20) - 28,
          () => [p.label, ...series.map(s => `${s.label}: ${rate(s.rates[i]!.rate)}`)].join('\n')))}
      </g>`)
    },
  },
  '268': {
    question: 'When did the average debit card payment overtake credit?',
    title: 'Debit card payments averaged more than credit card payments in 10 of 11 months in 2026',
    subtitle: 'Debit and credit card payments, UPI transfers and ATM withdrawals in current rupees.',
    decision: 'Keep all four means on a common scale. Show the small debit lead separately, with the credit colour below zero for March. A line alone hides the brief reversal.',
    lookup: 'In March the average credit card payment was ₹55 higher. The average ATM withdrawal exceeded ₹5,600 in November.',
    plot(chart, width, social) {
      if (chart.kind !== 'line') throw new Error(chart.slug)
      const w = WIDTH[width]
      const series = chart.series.map(s => s.key === 'atm' ? { ...s, label: 'ATM' } : s)
      const history = social ? undefined : embed(renderLine({ ...chart, series }, width).html, 0, 0, w)
      const offset = history?.height ?? 0
      const [credit, debit] = drawn(chart)
      const months = debit!.points.flatMap((p, i) => p.x.startsWith('2026-') ? [{ label: p.label.slice(0, 3), delta: p.y! - credit!.points[i]!.y! }] : [])
      const step = w / months.length
      const base = social ? 184 : 106
      const y = scaleLinear([0, Math.max(...months.map(p => p.delta))], [base, 46])
      return frame(width, offset + base + 72, chart.title, svg`${history?.el}
        <g transform="translate(0 ${offset + 14})" fill="var(--ink)" font-size="14">
          <text y="16" font-weight="600">Debit minus credit, ₹ per payment in 2026</text>
          <path d="M0 ${base}H${w}" stroke="var(--slate)"/>
          ${months.map(({ label, delta }, i) => {
            const x = (i + 0.5) * step, at = y(delta)
            return svg`<g text-anchor="middle">
              <rect x="${x - step * 0.3}" width="${step * 0.6}" y="${Math.min(base, at)}" height="${Math.abs(at - base)}" fill="${colorVar(delta > 0 ? debit!.color : credit!.color)}"/>
              <text x="${x}" y="${at + (delta > 0 ? -5 : 15)}">${Math.round(delta)}</text>
              <text x="${x}" y="${base + 42}">${label}</text></g>`
          })}
        </g>`)
    },
  },
  '269': {
    question: 'Does the more common card get more use?',
    title: 'India had eight debit cards per credit card, but credit cards averaged 52 times as many payments',
    subtitle: 'November 2026. Monthly payments per card include inactive cards in the denominator.',
    note: 'Card payments exclude ATM withdrawals. A person can hold several cards.',
    decision: 'Keep the same credit and debit colours in both panels. Compare counts and rates directly instead of estimating payment shares from rounded rates.',
    lookup: 'The November average was about 5 payments per credit card and 0.1 per debit card.',
    plot(chart, width) {
      if (chart.kind !== 'line') throw new Error(chart.slug)
      return renderLine({ ...chart, panelEndLabels: true }, width)
    },
  },
  '270': {
    question: 'Did the number of static UPI codes grow steadily?',
    title: 'Three months accounted for 42% of the rise in static UPI QR codes',
    subtitle: 'Codes and card terminals reported at month end. Static UPI codes first appear in September 2020.',
    note: 'A shop can have several codes. The data cannot distinguish changes in reporting from new installations.',
    decision: 'Keep all stocks together for scale. Repeat the two smaller series in the same colours on a magnified axis so their declines remain visible. Label the three largest net increases in date order.',
    lookup: 'The biggest rise was in April 2024. In November 2026 there were more terminals than Bharat QR codes.',
    plot(chart, width, social) {
      if (chart.kind !== 'line') throw new Error(chart.slug)
      const w = WIDTH[width]
      const history = social ? undefined : embed(renderLine(chart, width).html, 0, 0, w)
      const offset = history?.height ?? 0
      const detail = social ? undefined : embed(renderLine({ ...chart, series: chart.series.filter(s => s.key !== 'upi') }, width).html, 0, offset + 163, w)
      const codes = drawn(chart).find(s => s.key === 'upi')!.points.filter(p => p.y !== null)
      const jumps = codes.slice(1).map((p, i) => ({ ...p, gain: p.y! - codes[i]!.y! }))
        .sort((a, b) => b.gain - a.gain).slice(0, 3).sort((a, b) => a.t - b.t)
      const scale = scaleLinear([0, Math.max(...jumps.map(p => p.gain))], [0, w - 215])
      return frame(width, detail ? offset + 163 + detail.height : 209, chart.title, svg`${history?.el}
        <g transform="translate(0 ${offset + 16})" font-size="14" fill="var(--ink)">
          <text y="16" font-weight="600">Largest monthly increases in static UPI codes</text>
          ${jumps.map((p, i) => {
            const v = formatNumber(p.gain, chart.format)
            const y = social ? 60 + i * 52 : 43 + i * 28
            return svg`<text y="${y}">${p.label}</text><rect x="77" y="${y - 12}" width="${scale(p.gain)}" height="13" fill="var(--year3)"/>
              <text x="${w - 2}" y="${y}" text-anchor="end"${attr('data-alt', v.alt)}>${v.text}</text>`
          })}
        </g>
        ${detail && svg`<text y="${offset + 147}" font-size="14" font-weight="600" fill="var(--ink)">Terminals and Bharat QR on a closer scale</text>${detail.el}`}`)
    },
  },
  '271': {
    question: 'Does the small national gap in account ownership hold in each state?',
    title: 'Rural and urban account ownership differed by 0.2 points nationally and 10.9 in Nagaland',
    subtitle: 'Adults aged 18 and over with an account. A positive gap means the urban estimate was higher.',
    note: 'Some samples were small. The survey includes joint and mobile money accounts.',
    decision: 'Pin India above all 36 places. Use directions on either side of zero, with both estimates beside each name. Sorting by ownership alone hides the local reversals.',
    lookup: 'Bihar tied at 92.1%. Punjab’s rural estimate was 3.1 points higher.',
    plot: changes({ columns: ['rural', 'urban'], focus: ['nagaland', 'punjab'], gap: true }),
  },
  '272': {
    question: 'Has digital payment use caught up with account ownership?',
    title: 'Nearly nine in ten adults had an account, but only about half used digital payments',
    subtitle: 'Accounts at banks or similar institutions. Digital payments include money sent or received in the past year.',
    note: 'The first digital payment estimate is for 2014. In 2024: 3,086 interviews, margin ±2.1 percentage points.',
    decision: 'Keep the account line neutral and mark every payment survey. An account-holder funnel would imply that the second rate uses a smaller denominator.',
    lookup: 'Account ownership dipped from 79.8% in 2017 to 77.3% in 2021 while digital payments rose.',
    plot: rounds,
  },
  '273': {
    question: 'Were more people sending money digitally or receiving it?',
    title: 'More adults received digital payments than made them in 2024',
    subtitle: 'Share of adults in the past year. The same person can appear on all three lines.',
    decision: 'Use rings for recipients so the change in order is visible without colour. Keep merchant payments in teal across both charts. Stacking would count people twice.',
    lookup: 'In 2021 the estimate for making payments was 24.3%, compared with 19.4% for receiving them.',
    plot: rounds,
  },
  '274': {
    question: 'Which gap is wider across education levels: holding an account or paying a merchant digitally?',
    title: 'The education gap was 6 points for accounts and 33 for digital payments to merchants',
    subtitle: 'Share of each group with an account at a financial institution or who paid a merchant digitally in the past year.',
    decision: 'Put both estimates next to each pair of dots. Teal marks merchant payments. A ranking by payment rate would split education levels and separate the age groups.',
    lookup: 'Ages 15–24: 82.5% had accounts and 22.7% paid merchants digitally. Among older adults, more had accounts but fewer paid merchants digitally.',
    focus: ['prim edu or less', 'secondary edu or more'], plot: groupPairs,
  },
  '275': {
    question: 'Did saving at a financial institution follow the same path as saving anywhere?',
    title: 'The share of adults who saved was close to its 2014 level, but more saved at financial institutions',
    subtitle: 'Share of adults who set money aside in the past year. Saving at a bank counts in both measures.',
    decision: 'Keep the institution estimate back to 2011 and use teal for all savers. The shared lines show the 2021 dip that a pair of endpoint bars would hide.',
    lookup: 'In 2021, 23.5% saved by any method and 12.8% saved at a financial institution.', plot: rounds,
  },
  '276': {
    question: 'How much did borrowing rise across different sources?',
    title: 'The share of adults who borrowed rose from 45% to 63% in three years',
    subtitle: 'Borrowing in the past year from any source, compared with borrowing from a financial institution or using a credit card.',
    decision: 'Use red for all borrowers and grey for the narrower measure. Plot both rates instead of inferring a share for informal credit.',
    lookup: 'In 2017, 42.4% borrowed from any source and 8.1% borrowed from an institution or used a card.', plot: rounds,
  },
  '277': {
    question: 'How does the difference between saving and borrowing vary with income?',
    title: 'Borrowing was more common than saving in every group surveyed',
    subtitle: 'Share of each group in the past year. A person could both save and borrow.',
    decision: 'Keep the paired income rows together. The distance between the teal saving dot and the red borrowing ring compares the two rates without adding them.',
    lookup: 'Among those with secondary schooling or more, 55.3% saved and 63.7% borrowed, the smallest gap.',
    focus: ['poorest 40%', 'richest 60%'], plot: groupPairs,
  },
  '278': {
    question: 'How did access to emergency money change across income groups?',
    title: 'The income gap in access to emergency money narrowed from 28 to 19 points',
    subtitle: 'Adults who could raise 5% of gross national income per person in 30 days with some or no difficulty.',
    note: '3,000 interviews in 2021 and 3,086 in 2024. No rural or urban split in 2021. Subgroup margins of error are unavailable.',
    decision: 'Keep both levels and show the change around zero. Direction and colour distinguish increases from decreases even when two dots would overlap. The unmatched rows have no change bar.',
    lookup: 'In 2024 the estimates were 29.0% for rural adults and 32.4% for urban adults. Neither had a 2021 figure.',
    plot: changes({ columns: ['2021', '2024'], focus: ['poorest 40%', 'richest 60%'] }),
  },
  '279': {
    question: 'Why did net financial saving fall when households added more to financial assets?',
    title: 'Households added more to financial assets, yet net saving fell to 6.3% of GDP',
    subtitle: 'Annual additions as a share of GDP. Net financial saving equals new financial assets less new liabilities.',
    decision: 'Put net saving in ink on the same scale as assets and liabilities. Unlike a stack, all three lines have a common baseline and show the reversal.',
    lookup: 'In 2024–25 households added 12.0% of GDP to assets and 4.9% to liabilities, leaving 7.1% in net saving.',
    callouts: [{ series: 'assets', x: '2024-25', label: '12.0%' }, { series: 'net', x: '2024-25', label: '7.1% in 2024–25' }, { series: 'liabilities', x: '2024-25', label: '4.9%' }],
  },
  '280': {
    question: 'Which assets accounted for the rise in household financial investment?',
    title: 'Bank deposits and cash drove the rise in household financial investment',
    unit: '₹',
    subtitle: 'Net additions at current prices. Together, the other seven assets drew less money in 2025–26 than a year earlier.',
    decision: 'Show all four financial years and a total. Use stronger teal for larger additions and red for net sales or withdrawals. A change-only ranking would hide the shift to net equity sales.',
    lookup: 'Equity switched from net purchases of ₹0.40 trillion to net sales of ₹0.80 trillion. Small savings increased.',
    plot(chart, width, social) {
      if (chart.kind !== 'dots') throw new Error(chart.slug)
      const w = WIDTH[width], narrow = width === 'narrow', series = drawn(chart)
      const start = narrow ? 113 : 252, step = (w - start) / series.length
      const max = Math.max(...series.flatMap(s => s.points.map(p => p.y!)))
      let top = 56
      const rows = [...chart.order!, 'total'].map(key => {
        const total = key === 'total', bold = total || key === 'bank-deposits' || key === 'currency'
        const name = total ? 'Total' : chart.labels![key]!
        const lines = wrapLines(name, narrow ? 14 : 32, 3), h = Math.max(39, 12 + lines.length * 16)
        const mid = top + h / 2
        top += h
        return svg`<g font-weight="${bold ? 600 : 400}">
          ${total && svg`<path d="M0 ${top - h}H${w}" stroke="var(--ink)"/>`}
          ${lines.map((part, j) => svg`<text y="${mid + 5 + (j - (lines.length - 1) / 2) * 16}">${part}</text>`)}
          ${series.map((s, i) => {
            const v = total ? s.points.reduce((sum, p) => sum + p.y!, 0) : s.points.find(p => p.x === key)!.y!
            const left = start + step * i
            return svg`<g${tipAttr(() => `${name}, ${s.label}: ${fmt(v, chart.format)}`)}>
              ${!total && svg`<rect x="${left}" y="${top - h}" width="${step - 2}" height="${h - 2}" fill="${colorVar(v < 0 ? 's1' : 's2')}" opacity="${v < 0 ? 0.21 : 0.03 + 0.37 * v / max}"/>`}
              <text x="${left + step / 2}" y="${mid + 5}" text-anchor="middle">${(v / 1e5).toFixed(2).replace('-', '−')}</text></g>`
          })}</g>`
      })
      return frame(width, top + (social ? 0 : 69), chart.title, svg`<g font-size="${narrow ? 14 : 16}" fill="var(--ink)">
        <text y="17" font-weight="600" data-alt="₹ lakh crore">₹ trillion</text>
        ${series.map((s, i) => svg`<text x="${start + step * (i + 0.5)}" y="45" text-anchor="middle">${s.label.replace('-', '–')}</text>`)}${rows}
        ${!social && svg`<path d="M0 ${top}H${w}" stroke="var(--rule)"/>
          <text y="${top + 24}">Mutual funds per ₹100 added to bank deposits</text>
          ${series.map((s, i) => {
            const value = (key: string) => s.points.find(p => p.x === key)!.y!
            return svg`<text x="${start + step * (i + 0.5)}" y="${top + 51}" text-anchor="middle" font-weight="600">₹${Math.round(100 * value('mutual-funds') / value('bank-deposits'))}</text>`
          })}`}</g>`)
    },
  },
  '281': {
    question: 'Did the gap between company and household debt keep narrowing?',
    title: 'Household debt drew closer to company debt, then both rose',
    subtitle: 'Debt outstanding as a share of GDP. The gap fell from 39.1 points in late 2011 to 6.2 in late 2023.',
    note: 'Companies exclude financial firms. Households include nonprofits serving them. BIS estimates the quarterly path.',
    decision: 'Overlay both quarterly paths and mark the first minimum gap. Keep households in ink. A line for the gap alone would hide the recent rise in both ratios.',
    lookup: 'In the second quarter of 2016 companies owed 63.0% of GDP and households 35.2%.',
    callouts: [
      { series: 'companies', x: '2016-Q2', label: 'Q2 2016: 63.0%' }, { series: 'households', x: '2016-Q2', label: '35.2%' },
      { series: 'companies', x: '2023-Q4', label: 'Q4 2023: 50.0%' }, { series: 'households', x: '2023-Q4', label: '43.8%' },
    ],
  },
  '282': {
    question: 'Did the gender gap in payments close as account ownership converged?',
    title: 'The gender gap was under one point for accounts but 14 points for digital payments to merchants in 2024',
    subtitle: 'Payments cover the past year. Gaps show men’s rates minus women’s, in percentage points.',
    note: 'Gaps use unrounded estimates. The 2024 survey interviewed 3,086 people. Subgroup margins of error are unavailable.',
    decision: 'Show both rates and the signed gap on one scale. Filled dots mark the latest survey. Six lines would obscure the small account differences and the opposing changes in payment gaps.',
    lookup: 'In 2014, 42.6% of women and 62.5% of men had accounts. From 2021 to 2024 merchant payments rose from 5.7% to 11.1% for women and 17.7% to 25.4% for men.',
    plot(chart, width, social) {
      const series = drawn(chart), w = WIDTH[width], narrow = width === 'narrow'
      const x = scaleLinear([-5, 20], narrow ? [186, w - 58] : [346, w - 94])
      const womenCol = narrow ? 100 : 172, menCol = narrow ? 157 : 275
      const step = social ? 23 : 30
      let top = 32
      const groups = series.filter(s => s.key.startsWith('women-')).map(women => {
        const men = series.find(s => s.key === women.key.replace('women-', 'men-'))!
        const name = women.key === 'women-fiaccount_t_d' ? 'Account at a financial institution'
          : women.key === 'women-g20_any' ? 'Made or received a digital payment' : 'Paid a merchant digitally'
        const start = top + step
        top = start + step * women.points.length
        return svg`<rect y="${start - step}" width="${w}" height="${step}" fill="var(--band)"/>
          <text x="4" y="${start - step / 2 + 5}" font-weight="600">${name}</text>
          ${[-5, 0, 10, 20].map(v => svg`<path d="M${x(v)} ${start}V${top}" stroke="${v === 0 ? 'var(--slate)' : 'var(--rule)'}"/>`)}
          ${women.points.map((p, i) => {
            const m = men.points.find(point => point.t === p.t)!.y!, gap = m - p.y!
            const y = start + (i + 0.5) * step, latest = p === women.points.at(-1)
            const color = colorVar(gap < 0 ? women.color : men.color)
            const signed = fmt(gap, { signed: true, decimals: 1 })
            return svg`<g font-weight="${latest ? 600 : 400}" text-anchor="end"${tipAttr(() => `${name}, ${p.label}\nWomen: ${fmt(p.y!, chart.format)}\nMen: ${fmt(m, chart.format)}\nGap: ${signed} percentage points`)}>
              <text x="4" y="${y + 5}" text-anchor="start">${p.label}</text>
              <text x="${womenCol}" y="${y + 5}">${fmt(p.y!, chart.format)}</text>
              <text x="${menCol}" y="${y + 5}">${fmt(m, chart.format)}</text>
              <path d="M${x(0)} ${y}H${x(gap)}" stroke="${color}" stroke-width="${latest ? 3 : 1.5}"/>
              <circle cx="${x(gap)}" cy="${y}" r="3.5" stroke="${color}" stroke-width="2" fill="${latest ? color : 'var(--paper)'}"/>
              <text x="${w - 2}" y="${y + 5}">${signed}</text></g>`
          })}`
      })
      return frame(width, top + 3, chart.title, svg`<g font-size="${narrow ? 14 : 16}" fill="var(--ink)">
        <text x="4" y="20">Year</text><text x="${womenCol}" y="20" text-anchor="end">Women</text>
        <text x="${menCol}" y="20" text-anchor="end">Men</text>
        ${[-5, 0, 10, 20].map(v => svg`<text x="${x(v)}" y="20" text-anchor="middle">${v}</text>`)}
        <text x="${w - 2}" y="20" text-anchor="end">Gap</text>${groups}</g>`)
    },
  },
}
