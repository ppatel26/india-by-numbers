---
name: chart-pipeline
description: Runs the India by Numbers chart pipeline. Use for a comparison gallery, a blind Iris batch, collection-wide editorial audits or blind comprehension tests, not a data refresh.
---

# Run a chart through editorial review

Read `pipeline/editorial/README.md` for the commands and output contract. Keep the pilot outside `src`, `public` and the refresh job.

Run [the six editorial audits](../chart-synthesis/reference/audits.md) in order. Challenge the finding after Iris. Check the evidence, benchmark, related charts and topic sequence during synthesis and roast. Test comprehension after rendering the candidate final. For a comprehension-only request, start with the final images and audit 6. The five gallery stages show the designs. Rendering them does not perform the audits.

When a batch includes site integration, check each affected Table tab and state profile against [the table rules](../chart-synthesis/reference/tables.md) before accepting the final result. An image-only pilot cannot verify the site tables. Keep house guidance out of the blind pass.

For a redesign, record the places and comparison dates visible before the change. Use the [path comparison check](../chart-synthesis/reference/audits.md#comparing-paths) on both final widths before accepting a new time view.

1. **Original.** Select by slug. Capture the existing chart and the exact observations. Stop on a licence restriction or a stale snapshot. Keep this view private until the blind pass is frozen. Before selecting rows for Iris, check the publisher’s archive, adjacent releases and underlying tables. Record the available, comparable, supplied and displayed dates and counts per series. Explain exclusions, gaps, changed definitions and unavailable history. A snapshot in our CSV does not establish that the publisher has only one period.
2. **Iris.** Reuse a frozen result only for matching data. Supply the full verified history, including comparable peers, as neutral observations. Identify reporting breaks without prescribing a date range, finding or form. Check for design clues and missing definitions. Give only the packet and definitions to an isolated analyst using the pinned Iris skill. Save its image, finding and input fingerprint before unblinding. Record a missing blind pass as missing. Never substitute a house redraw.
3. **Synthesis.** Run `editorial-direction`, then `chart-synthesis`. Keep both draft widths, even for rejected drafts. Record the reader question in `question` and the calculation in `evidence`. In `decision`, explain why this form wins and how the final preserves or corrects any meaningful colour grouping in Iris. Use `pipeline/editorial/reviews.ts` for the pilot and the relevant `src/lib/charts/*-review.ts` for the collection.
4. **Roast.** Load `roast-my-chart`. Check both widths against the data and the applicable caveats. Record the lookup beyond the headline and its verified answer in `evidence`. Describe any failed lookup in `issue` and the correction or reason to keep the original in `decision`. Record what the data cannot verify in `limit`. Keep these editorial checks separate from flashcard violations.
5. **Final.** Apply corrections separately from the draft. Render again and repeat the roast. Require both the main comparison and the lookup to work in both final images, including retained originals. Run [the footer audit](../chart-synthesis/reference/copy.md#audit-the-footer) and [copy check](../chart-synthesis/reference/copy.md#check-each-view-on-its-own) on each delivered view. For site integration, compare source lines, checked dates and CSVs before and after copy edits. Investigate any change. For a batch, review repeated forms together. Revisit any choice justified only by the available template. Deliver all five stages, both house widths and the evidence. Identify the fixed-width blind image. Report editorial choices separately from measured reader outcomes.
