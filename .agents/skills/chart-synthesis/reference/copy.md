# Give each line one job

Read the rendered chart, including its legend, labels, survey warning and footer. For each supporting sentence, ask: **What could a reader get wrong if we cut this?** Cut repeated takeaways and facts already clear in that view. Add words when they prevent a specific misreading. A word count is not a target.

## Write the topic opening

Read [Fleet’s VOICE.md](https://github.com/ppatel26/fleet/blob/main/VOICE.md), especially sections 2 and 3, before drafting topic prose. If access is unavailable, use the checks below and say so. Keep private examples out of the site.

Use Our World in Data as the writing reference. Its [life expectancy page](https://ourworldindata.org/grapher/life-expectancy) starts the explanation with people living longer, then shows how much longer. Its [savings chart](https://ourworldindata.org/grapher/share-of-adults-who-report-saving-money-in-the-past-year) names the people, action and time window. The full survey definition sits below the chart.

1. Verify the opening figures against the source rows. Lead with one finding in everyday words. For a trend, say how much changed over what period. For a comparison, name who did what. Save the next finding for its section.
2. Put the figures that support the finding first, in reading order. State the shared measure once. If the opening names the measure, the labels can simply say “India” and “United States”.
3. Keep the population and period beside the figures. Read the opening aloud. If a qualification buries the finding, move it to a short second sentence or caption. Keep technical definitions in “What you should know”.
4. Inspect the desktop and phone openings, search description and share image separately. Can a reader tell what changed or differs, for whom and when? Use `shareCaption` for context the image loses without the opening sentence.

## Choose the title

Use one verified finding for a comparison. Name the groups and the difference that matters. Prefer “Conviction rates: 88% in Puducherry, 7% in West Bengal” to “Very different conviction rates”. When the marks already print the figures, the relationship can be clearer: “Defence pay and pensions nearly match capital spending, upkeep and operations”.

Keep catalogue titles descriptive. For lookup charts or comparisons the data cannot support, name the measure, scope and period. Never turn an uncertain rank into a headline. Qualify estimates and projections where readers first encounter the claim.

## Let the plot do the explaining

- **Subtitle:** Use one short sentence for missing context, such as the population, denominator, unit or comparison period. Go straight to the plot. Keep the editorial rationale out of the image.
- **Marks and legend:** Show the comparison. Label unfamiliar marks, scales and baselines where readers use them. Keep a reading instruction only if the labels leave a real ambiguity.
- **Note:** Keep definitions, exclusions, breaks in method and uncertainty that change interpretation. Omit an empty note. On the R&D chart, keep “Bangladesh, Nepal and Pakistan lack 2020 figures.” The legend already identifies rings and dots.

## Audit the footer

Read the footer without the title. Can you identify the publisher, the observation period and the date we checked the data? Use the same order on every chart, including tables and exported images. Separate roles with labels and type, not a row of identical pills.

- **Source:** Show the issuing office once, in bold shorthand from `sourceBrief`. Use “Sources” for several offices. Link the name to the full citations on the site. NSO is the office. The Time Use Survey is the publication and belongs in Sources.
- **Checked:** Centre the seal and the quieter “Checked” date on the same line as the source. Use `checkedOf`. Link the check to the method. Reserve the seal for this check. Keep downloads separate.
- **Second line:** Give the active view’s dates, unit and applicable status without visible field names. Keep the field names for screen readers. Use an en dash for simple spans (“2019–2024”) and commas for separate windows (“2021–23, 2022–24”). Write “minutes per day”. Keep “ages 15–59” in the subtitle. Pair each status word with its `statusMark`, such as the dotted square for a survey estimate or the open circle for a provisional figure.

Switch tabs, number formats and map dates. Check the visible labels against each view’s rows and scales. A chart in GW and its longer table in MW need different periods and units. A historical map must drop a provisional mark that applies only to the latest release.

Before accepting the final, inspect both widths, the SVG, PNG and social preview. Check that the source and seal align, each symbol stays with its word, and the unit reads without a field name. Keep every applicable mark when several coexist. Preserve the chart path, licence and mandatory credits. For site changes, run `pnpm build` then `pnpm test:e2e tests/e2e/editorial.spec.ts tests/e2e/interactions.spec.ts`. Record any untested view separately from passes.

## Check each view on its own

Read the wide and narrow renders without the surrounding article. Check the title against the plotted values, including rounding, dates and units. Check for clipping in downloads and social previews. Switch to each available tab and historical period. Remove instructions for absent marks and claims about a different period. Show a survey warning once on the page and retain it in a standalone download that needs it.
