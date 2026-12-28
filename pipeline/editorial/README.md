# Editorial chart review

Run `pnpm editorial 151 028` for a sample, then `pnpm editorial` for all 263 public comparisons. Use the project’s Node and pnpm versions. Install dependencies with `pnpm install --frozen-lockfile` and the renderer with `pnpm exec playwright install chromium`.

Open `work/editorial/sample/index.html` or `work/editorial/gallery/index.html`. The folder works offline. Each entry has an original, a frozen Iris image, a house draft, a written roast and a final. The CSV is the chart’s public data download. The gallery command does not publish charts or run during a refresh.

## What the command reproduces

- **Original** uses the chart without its editorial decision, in the same export frame as the draft and final. The frame credits each office in shorthand, carries the checked date once and includes the reading notes. These are static exports, not page screenshots.
- **Iris** is a fixed-width image from a blind comparison. The first batch ran on 20 December 2026. We repeated 022, 205 and 216 on 22 December after correcting the CSV units for census counts, rainfall and places of worship per lakh people. We added AI in India (225–264) on 23 December, repeated 226 and 227 with wider benchmarks and reran 229 for project approvals. Independent agents received observations and subject briefs in project-free workspaces with [Iris at 6ebb910](https://github.com/JLSteenwyk/iris/tree/6ebb910c2b8489feefc3a2595ca6272424cf40ef/skills/iris). The WebPs preserve those plots. The manifest pairs each with the original study ID, slug, comparison and SHA-256 of the full public table. The comparison text includes editorial checks and can qualify the blind image.
- **History review.** On 28 December we reopened all 40 AI comparisons, added Claude chat history (265) and a long GitHub benchmark (266), and replaced the blind images for 225, 231, 237, 238, 240, 245, 247, 248, 249 and 262. The [data guide](../../research/data/ai-in-india/README.md) records coverage, breaks and exclusions.
- **Synthesis** tries the blind finding in the house frame. The 15 pilot drafts use `plots.ts` and `sheet.ts`. The other 248 start with the source plot or a ranked alternative to a map.
- **Roast** shows the draft and the recorded review. The pilot uses `reviews.ts`. Other entries pair the initial assessment and evidence in `iris/collection.json` with the final decision in `src/lib/charts/collection.ts` and its topic files. The build does not call a model, perform a new roast or measure reader comprehension.
- **Final** uses the same `presentation(chart)` as the site. Chromium renders 912 and 358 px plots separately, with margins, at 2×. Table-only entries use the source rows and headers, with paired names and shares for the language table.

## What happens on the site

Follow [the six editorial audits](../../.agents/skills/chart-synthesis/reference/audits.md) when reviewing the collection. The blind Iris analyst sees only data. The independent comprehension reader sees only a finished image and a neutral lookup prompt. Keep both sets of answers separate. The chart’s office links to the full sources and processing notes.

The catalogue keeps descriptive titles. The chart frame and downloads share the reviewed comparison. Use `alternative` to keep a different source plot in its own tab. The 15 pilot definitions in `src/content/topics` select live comparisons or reference checks. The remaining 251 use `collection.ts`. Without a separate decision, only a recorded `keep` verdict can retain the source view. The three licensed SIPRI entries stay out of the gallery and blind packets. Check those locally.

The refresh pull request lists each affected finding or reference decision. If a comparison fails, the report says **Editorial review required** and the site build fails. A fixed decision in `collection.ts` requires the reviewed full-table fingerprint, including source and note columns. The pilot checks its calculations directly. Check the source, units, period and counterexamples. Revise the claim or return to a reference view. The gallery requires matching fingerprints for every entry.

Run `pnpm check`, `pnpm test`, `pnpm build`, then `pnpm test:e2e`. The tests cover data revisions, invalid claims, SVG export parity, label bounds and collisions in both number formats, and access to the source views. Inspect the actual images too. The checks do not verify surrounding prose, sample sizes absent from the data or whether a reader understood the chart.

## Add a comparison or handle changed data

1. Run `pnpm editorial packet patents-by-field` with the public chart slug. The command refuses licensed data. It prints the full-table fingerprint and writes `observations.csv` without the sources column. Check units, notes and method changes before handing it off. Some series names include a measure from the panel label. Remove any remaining visual hints in a copy and supply a neutral definition. Never send the site, chart spec, manifest or review to the blind analyst.
2. Follow `chart-pipeline`. Freeze the analyst’s image as `iris/NNN.webp` and add the finding and full-table fingerprint to `iris/collection.json` (`iris/manifest.json` for the pilot). Reuse a study ID only for the same slug. Never update a fingerprint just to bypass the check.
3. Build the proposal and review for that ID. Use `pnpm editorial NNN` to inspect both widths. Keep the draft intact while applying corrections to the final. Set `reference` in the review when the original view wins. Check the displayed numbers independently against the CSV, including the rows that challenge the headline.
4. Record the decision in the relevant topic review or pilot chart definition. Add checks for the calculation and a revision that would overturn it. Run the complete gallery and inspect both layouts. Share only `work/editorial/gallery/`. The full batch includes public CSVs, fonts and their licences.
