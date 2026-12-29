# Cells contain data. Footnotes explain exceptions.

Apply this to chart Table tabs, standalone data tables, survey details and state profiles.

## Decide where each fact belongs

- **Value:** Keep every row, including places with no estimate. Show a published zero as zero. Use `–` for absent figures and inapplicable comparisons. Distinguish “No data” from “Not applicable” for screen readers. Omit a comparison column if it applies to no row. Give a shared unit once above the figures. Use enough decimals on both sides of a comparison to preserve the direction of a small gap.
- **Comparison:** If readers can compare a fact across rows, give it a labelled column. Make numeric columns sortable where the table supports sorting. Election years and population counts belong beside the figures they qualify.
- **Exception:** Explain each distinct reason once below the table. Reuse its number. Mark the column heading if the reason covers the column, the row heading if it covers the row, otherwise the affected cells. For example, Chandigarh’s farm income, debt and loan figures share one “Grouped with other UTs” note. Keep a separate note for places the survey did not cover.
- **Context:** State a rule shared by a whole page once, such as who qualifies for a rank. Keep the source, checked date, necessary caveats and licence. Remove plot instructions and repeated findings from table copy. Match headings and footer units to the displayed figures: a full payment count is in payments, even when the plot uses crore.

## Build and check the table

Use `tableCopy` for table-specific wording and `Panel.tableLabel` for measure headings. Keep source notes and raw numbers intact. Reuse `src/lib/table-notes.ts` and `TableNotes.astro` for numbered references. Link the marked heading or cell to its explanation with `aria-describedby`. Keep the visible superscript outside the number switch’s `data-alt` span.

Inspect each affected table at desktop and phone widths. Read it without the plot. Check a value against the source and, where present, a zero, a gap and a shared exception. Sort the rows and switch number formats where supported. Confirm the figures, units and note references still match. For presentation-only changes, compare the CSV downloads before and after. They must be identical.
