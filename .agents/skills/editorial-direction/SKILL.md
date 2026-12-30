---
name: editorial-direction
description: Tests a finding against India by Numbers data and chooses a chart form. Use for topic introductions and hero copy, chart titles, chart comparisons and reference views.
---

# Choose the reader’s question

When writing or revising a topic, [edit the hero and the opening figures together](../chart-synthesis/reference/copy.md#write-the-topic-opening). For an introduction alone, stop after that check.

After the blind pass, run the [newsworthiness and significance challenge](../chart-synthesis/reference/audits.md) before selecting a finding. For a topic review, use audits 4 and 5 to check related measures and sequence. Set the lookup and its answer before a reader sees the final image.

Keep two passes independent. For a blind pass, give an analyst only the data packet and a neutral definition. Ask for the comparison, calculation, strongest counterexample and plot. Freeze that answer before showing the site. If you have already seen the chart, use a separate project-free workspace for this pass.

For the editorial pass, read the chart’s `know`, `processing`, notes and source definitions in `src/content/topics`. Recompute the proposed finding from `tableCsv(chart)`. Check the entire comparison set, not just the selected pair. Record the source rows, conversion, rounding, population, period and a reason the result might mislead. Test a nearby starting date or a wider history for time trends. Flag any change in coverage, unit or status between the proposed chart and its source table for the [footer audit](../chart-synthesis/reference/copy.md#audit-the-footer).

Choose one direction:

- **Reference** when the reader needs to find a place or date, or a ranking hides uncertainty. Keep the original view. For school spending, a missing rural sample rules out a confident claim about Chandigarh’s rank.
- **Emphasis** when the plot already answers the question. Name the comparison and mark the relevant points.
- **Reframe** when a scale, grouping or denominator impedes the comparison. For patents, compare grants across fields. Dividing grants by filings in the same year would mix cohorts.

## Choose the form from the question

State what the reader needs to compare before choosing a chart. Name one lookup beyond the headline that the chart should still support. For farm debt, can a reader find Tripura and see where it sits relative to India?

For change over time, draw the full path beside the endpoint comparison. Test for a reversal, a peak, a shared jump across peers and an exception to the headline. Match seasons and hold membership constant. Check absolute counts alongside ratios: a country can gain contributors and fall further behind. Record what the shorter view hides. Keep a snapshot when the question is a level or rank and the history adds no relevant qualification. Two observations establish a difference, not the route between them.

When the question compares levels, slopes, convergence or crossings, start with all peers on one time axis and one value scale. A row of independently scaled sparklines can show whether each series rose or fell. It cannot show which rose faster or when one overtook another. If overlap hides the answer, test aligned panels with identical scales or add the signed gap alongside the levels. Keep every comparable place in the default image.

For a table, use [the table rules](../chart-synthesis/reference/tables.md) to separate comparable values from shared exceptions. Pass the column choices and the reasons for gaps to synthesis. A companion table cannot rescue a lookup that fails in the saved chart.

Compare the proposed form with a credible alternative for the same question. Include the convention a specialist in the subject would use. If you propose bars, including bars inside a table, compare them with a non-bar option. Keep bars when they make the comparison clearer. Never switch forms just to vary a batch.

- Which flows offset a deficit? A waterfall shows when the running balance crosses zero. Ranked bars show the size of each flow but lose that crossing.
- Where did rainfall reverse from June to July? A region-by-month heatmap keeps adjacent months together. Five overlapping lines make individual regions harder to follow.
- Which fields drew similar filings but different grant counts? Paired bars on one scale let readers scan each column. A scatter plot shows the relationship, but similar counts can crowd the field labels.

After unblinding, ask what Iris’s colours tell the reader to compare. Check that relationship against the data. Tell synthesis which marks belong together, which must stay distinct and whether colour helps. Preserve the meaning even if the house palette differs.

Reject an unsupported finding even if the plot looks convincing. Use [the title rules](../chart-synthesis/reference/copy.md#choose-the-title) to draft the title. Pass it with the question, direction, calculation, limitation and lookup to `chart-synthesis`. Name the chosen form and what the alternative makes harder to see.
