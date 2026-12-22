import type { TableModel } from './charts/table'

/** References stay with their cells when a reader sorts the table. */
export function footnotes(prefix: string) {
  const notes: string[] = []
  function ref(text?: string) {
    if (!text) return
    const n = notes.indexOf(text) + 1 || notes.push(text)
    return { n, id: `${prefix}-note-${n}` }
  }
  return { notes, ref, prefix }
}

export function chartNotes(slug: string, table: TableModel, short?: Readonly<Record<string, string>>) {
  const list = footnotes(slug)
  const brief = (note?: string) => note && (short?.[note] ?? note)
  // One marker on the heading is enough if every figure in a column shares a note.
  const columns = table.columns.map((_, i) => {
    if (!i) return
    const values = table.rows.map(r => r.cells[i - 1]!).filter(c => !c.empty)
    const note = brief(values[0]?.note)
    if (note && values.length > 1 && values.every(c => brief(c.note) === note)) return list.ref(note)
  })
  let missing = false
  const rows = table.rows.map(row => {
    const notes = row.cells.map((c, i) => {
      if (c.empty === 'No data') {
        if (row.missingReason) return
        if (!c.note) missing = true
      } else if (columns[i + 1]) return
      return brief(c.note)
    })
    const shared = notes[0] && notes.every(n => n === notes[0]) ? notes[0] : undefined
    const head = list.ref(brief(row.missingReason) ?? shared)
    return { head, cells: notes.map(n => n === shared ? undefined : list.ref(n)) }
  })
  return { ...list, columns, rows, missing }
}
