/**
 * Sortable table columns. A header <th data-sort="ascending|descending"> holds a button; its
 * value is the direction of the first click. Each body cell in that column carries its sort key
 * in data-key: a number, or text. A cell with no key sorts last in both directions. Clicks go
 * first direction, the other direction, then back to the table's own order. Rows marked
 * data-pin="top" or "bottom" (India, a total) keep their place.
 */
type Direction = 'ascending' | 'descending'

const compare = (a: string, b: string): number => {
  const x = Number(a)
  const y = Number(b)
  return Number.isNaN(x) || Number.isNaN(y) ? a.localeCompare(b, 'en') : x - y
}

document.addEventListener('click', (e) => {
  const button = (e.target as Element).closest<HTMLButtonElement>('th[data-sort] > button')
  if (!button) return
  const th = button.parentElement as HTMLTableCellElement
  const table = th.closest('table')!
  const body = table.tBodies[0]!
  const rows = [...body.rows]
  // The table's own order, kept on the first sort so the third click can restore it.
  if (!body.dataset.sorted) rows.forEach((r, i) => (r.dataset.order = String(i)))
  body.dataset.sorted = 'true'

  const first = th.dataset.sort as Direction
  const now = th.getAttribute('aria-sort')
  const next: Direction | 'none' = now !== 'ascending' && now !== 'descending' ? first : now === first ? (first === 'ascending' ? 'descending' : 'ascending') : 'none'
  for (const h of table.querySelectorAll('th[data-sort]')) h.removeAttribute('aria-sort')
  if (next !== 'none') th.setAttribute('aria-sort', next)

  const col = th.cellIndex
  const order = (r: HTMLTableRowElement) => Number(r.dataset.order)
  const key = (r: HTMLTableRowElement) => r.cells[col]?.dataset.key ?? ''
  const sign = next === 'descending' ? -1 : 1
  const free = rows
    .filter((r) => !r.dataset.pin)
    .sort((a, b) => {
      if (next === 'none') return order(a) - order(b)
      const [ka, kb] = [key(a), key(b)]
      if (!ka || !kb) return Number(!ka) - Number(!kb) || order(a) - order(b)
      return sign * compare(ka, kb) || order(a) - order(b)
    })
  body.append(...rows.filter((r) => r.dataset.pin === 'top'), ...free, ...rows.filter((r) => r.dataset.pin === 'bottom'))
})
