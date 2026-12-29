---
name: chart-synthesis
description: Builds India by Numbers charts and tables in the Taksal design. Use for Iris synthesis, chart revisions, title and explanatory text audits, Table tabs, survey tables and state profile tables.
---

# Put the comparison in the marks

For plot revisions, use [editorial audits 2 to 5](reference/audits.md) to check visible evidence, benchmarks, comparable measures and the surrounding topic. Hand off the finished images for the independent test in audit 6.

When building or revising a data table, follow [the table rules](reference/tables.md). For table-only work, use those rules directly and skip the plot workflow.

For a copy-only audit, skip the plot workflow. Apply [the chart copy rules](reference/copy.md) to the existing views. For source credits, dates or units, [audit the footer](reference/copy.md#audit-the-footer). Start with `presentation(chart)` and check what readers actually see. Verify claims against the source rows. For a batch, compare visible text before and after by chart. Report revised titles, supporting text changes only and retained charts separately.

Read `docs/design-direction.md` and the chart frame in `docs/site-spec.md`. If the question, chosen form or lookup is missing, run `editorial-direction` first. Borrow the verified comparison from Iris. Keep the site’s tokens, type, number formats and attribution. Work in `pipeline/editorial` for the pilot.

**Assign colour by meaning, never by position alone.** If the same series recurs across rows, keep its colour. If each row combines different parts into a distinct group, give each group its own hue and use tints to separate its labelled parts. In the defence budget, pay belongs with pensions. Capital spending belongs with upkeep and operations. Matching the first segment of each bar would link pay to capital spending. When colour adds no distinction, keep the marks neutral or use one accent for emphasis.

1. Use the site plot as the baseline. Name the smallest change that lets a reader answer the question without reading the footer. Use `renderPlot` for a supported view. When the question needs new geometry, build the draft beside `plots.ts` from the same observations. Keep the original available for lookup.
2. Apply [the chart copy rules](reference/copy.md) to the title, subtitle, labels, notes and attribution. Remove decorative rules and callout boxes.
3. Use position, weight or direct labels to draw attention to the comparison. Keep the other marks identifiable. A saved image has no tooltips. On a state scatter, explain what a dot represents and name every plotted place, including the grey dots. In crowded areas, move labels, add short leader lines or give the plot more room. Keep each dot at its data coordinates.
4. Plot elapsed time and comparable values on shared axes. Keep intervening observations and mark decisive dates. Draw the focal line last and heavier, as for India against its peers. Give the benchmark a distinct stroke. Label each line directly. Move crowded labels with short leaders and keep the data points fixed. Break lines at missing periods or incompatible methods and name the reason. Preserve uncertainty and denominators. Put essential caveats below the marks unless a survey panel already gives them.
5. Render wide and narrow independently. In each saved image, cover the title and check that the marks still show the comparison. Try the lookup from `editorial-direction` without hover, the CSV or the original. Check the answer against the source rows. If either task fails, revise the layout or reconsider the form. If the original serves both tasks better, restore it. Send both widths to `roast-my-chart`.
