# AI and work in India: source verification

Checked **23 December 2026**. Research only; no site changes, registrations, permission requests, posts or commits. Paras Chopra’s tracker is a discovery lead, not the original source or a grant of redistribution rights.

## Strongest result

**We do not need microdata access to publish a properly scoped firm-adoption comparison.** The World Bank’s October 2026 *South Asia Economic Update*, Figure 2.4, has an anonymously downloadable Excel workbook: **23.36% of covered Indian formal establishments use any AI, compared with 42.68% in the US; 3.524% in India pay for AI, compared with 23.051% in the US.** The report rounds these to 23.4%, 42.7%, 3.5% and 23.1%. This is a stronger direct measure of workplace adoption than inferring adoption from recruitment activity. The report is explicitly CC BY 3.0 IGO. The separate establishment-level survey download requires registration and a confidentiality agreement.

The best clean hiring example checked is **August 2025 versus August 2024: AI/ML +54%, IT/software services −6%, BPO/ITES +17%, overall +3%.** Thus “AI hiring grew while IT hiring fell” is supported; “AI rose while IT and BPO both fell” is **not** supported for that month. June 2024 does support the latter direction, but its report has an internal AI/ML rate typo that must be disclosed. Neither comparison proves displacement by AI.

## What the four tracker files actually provide

The [tracker repository](https://github.com/paraschopra/singularity-index-india) contains the [source notes](https://github.com/paraschopra/singularity-index-india/blob/main/SOURCES.md), [aggregate inputs](https://github.com/paraschopra/singularity-index-india/blob/main/site/job-data.js) and [chart definitions](https://github.com/paraschopra/singularity-index-india/blob/main/site/jobs.js). The snapshot marks the work data checked on 21 December 2026.

| Candidate | Local coverage and fetchability | Editorial use / constraint |
| --- | --- | --- |
| Naukri recruitment growth | 47 monthly rows, Dec 2022–Oct 2026, six measures: 0–3 years, 16+ years, AI/ML, IT, BPO, overall. AI missing before June 2024 and in July 2024; continuous from Aug 2024. Separate Oct–Nov 2026 object. Original publisher PDFs are public and were fetched successfully. | Highest-priority tracker-derived work chart, subject to reuse clearance. Compare matched periods, not vacancy shares. Independently verify remaining months before claiming the full series is audited. |
| EPFO new subscribers | 76 monthly rows, Apr 2019–Jul 2025; ages 18–21, 22–25, 29+, total. | Formal-coverage context, not AI displacement or net job creation. Tracker says Apr–Jul 2025 provisional. Not independently re-fetched in this work-specific audit. |
| PLFS × ILO exposure | 12 quarterly observations Sep 2021–Jun 2024; nine separate monthly observations Apr–Dec 2025. Four cells: ages 20–29 / 35–49 × high / low exposure. | Bespoke derived estimates, not official AI adoption. Do not splice across the survey redesign or copy the tracker analysis without provenance/permission. Not independently reproduced here. |

`jobs.js` correctly distinguishes experience from age and leaves the combined Nov 2026 report off the monthly axis. Its historic exposure discussion gives a **+9.7%** relative-ratio change, **90% interval −2.1% to +25.1%**: the interval includes zero. This is the tracker’s result, not independently verified evidence of an AI employment effect. The denominator is the whole urban age-group population, not just employed people. EPFO and PLFS should remain contextual follow-ups, not headline causal claims.

## Original Naukri reports: matched-period checks

Publisher: [Info Edge JobSpeak archive](https://www.infoedge.in/InvestorRelations/NaukriJobSpeak). Rates below are the original report’s rounded YoY rates unless explicitly described as calculations. `job-data.js` often retains more decimal places from index levels; these are not additional measurement precision.

| Report / comparison | AI/ML | IT software/services | BPO/ITES | Overall | 0–3 years | 16+ years |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [June 2024](https://www.infoedge.in/pdfs/News_Events_pdfs/Naukri-Jobspeak-June-2024.pdf), versus June 2023 | +20% in overview; +20.4738% calculated; conflicting −9% elsewhere | −5% | −9% | −8% | −9% | +13% |
| [August 2025](https://www.infoedge.in/pdfs/News_Events_pdfs/Naukri-Jobspeak-Aug-2025.pdf), versus August 2024 | +54% | −6% | +17% | +3% | +7% | +8% |
| [September 2026](https://www.infoedge.in/pdfs/News_Events_pdfs/Naukri-Jobspeak-September-2026.pdf), versus September 2025 | +20% | −4% | +4% | +2% rounded from levels | +1% | +5% |
| [October 2026](https://www.infoedge.in/pdfs/News_Events_pdfs/Naukri-Jobspeak-October-2026.pdf), versus October 2025 | +32% | +5% | +17% | +14% | +15% | +22% |
| [November 2026 issue](https://www.infoedge.in/pdfs/News_Events_pdfs/Naukri-Jobspeak-November-2026.pdf), **Oct–Nov 2026 versus Oct–Nov 2025** | +20% | −5% | +7% | +2% | −0.5% | +10% |

Evidence and exact-level reconciliation:

- **June 2024:** overview p. 2 says AI-ML +20%, but industry graphic/table p. 4 and annex p. 9 print −9%. Annex levels **1,182 → 1,424** imply **+20.4738%**, agreeing with the overview and tracker. IT **3,511 → 3,341 = −4.8419%**; BPO **2,163 → 1,961 = −9.3389%**; overall **2,795 → 2,582 = −7.6208%**. Experience p. 6: junior **2,890 → 2,619 = −9.3772%**, senior **2,370 → 2,687 = +13.3755%**. This is an isolated AI observation, not the beginning of an uninterrupted monthly series. Use “calculated from published index levels” and flag the source inconsistency if selecting it.
- **August 2025:** visual pages 2, 4, 5 and annex p. 8 checked. Overall **2,576 → 2,664 = +3.4161%**; IT **3,310 → 3,111 = −6.0121%**; BPO **1,995 → 2,332 = +16.8922%**. All match the corresponding tracker row. PDF is essentially scanned: ordinary text extraction returns only about 100 characters; visual/OCR verification is required.
- **September 2026:** pages 4–5 show AI +20%, junior +1%, senior +5%. Annex p. 8: IT **3,585 → 3,432 = −4.2678%**, BPO **2,532 → 2,638 = +4.1864%**; overview p. 2 overall **3,002 → 3,053 = +1.6989%**. These match the tracker’s latest non-festival comparison before October.
- **October 2026:** pages 2, 4–5 and 8 checked. Overall **2,480 → 2,836 = +14.3548%**, IT **2,967 → 3,119 = +5.1230%**, BPO **2,193 → 2,556 = +16.5527%**. Original printed AI/junior/senior rates match the tracker. This single-month observation overlaps the pooled report below.
- **Junior/senior historical contrast:** [December 2023 report](https://www.infoedge.in/pdfs/News_Events_pdfs/Naukri-Jobspeak-December-2023.pdf), p. 6, explicitly “Dec’23 vs Dec’22”: junior **3,106 → 2,618 = −15.7115%** (printed −16%); senior **2,184 → 2,357 = +7.9212%** (printed +8%). Matches tracker. Do not turn this into a timeless “juniors losing, seniors winning” assertion: both bands grew in August 2025, September and October 2026; tracker rows also have junior growth exceeding senior growth in several 2026 months, not individually audited here.

### The 2026 pooling rule is verified, not inferred

November report p. 2: “Since Diwali fell in Oct last year and in Nov this year, looking at the 2 months together gives a more balanced picture of hiring (+2%) during the festive period.” Footnotes pp. 2–6 and 8–11 state **all YoY figures compare Oct–Nov 2026 with Oct–Nov 2025**. Pages 4–5 verify AI +20%, junior −0.5%, senior +10%.

Annex pooled levels are **IT 3,266 → 3,105** (−4.9296%), **BPO 2,334 → 2,498** (+7.0266%); overall p. 2 **2,741 → 2,785** (+1.6053%, printed +2%). The pooled industry levels are averages of October and November levels, not job totals. Do not label +20% as “November AI hiring growth,” mix it with October-only IT/BPO, append it to an ordinary monthly series, or count October and the pooled period as independent observations. Preserve the comparison interval and printed-versus-calculated distinction.

### Methodology breaks and interpretation

- This is **recruitment activity on one platform**, including listings and résumé searches, not completed hires, unique vacancies, job losses or total employment. The July 2008 base index is 1,000. Campus placements, hyperlocal and gig hiring are excluded. Coverage/market share changes can affect the index.
- The publisher’s [November 2022 methodology account](https://www.naukri.com/blog/understanding-hiring-trends-with-naukri-jobspeak-report-november-2022) says the index “now includes job-related searches” on the résumé database. The [December 2022 report](https://www.infoedge.in/pdfs/News_Events_pdfs/Naukri-Jobspeak-December-2022.pdf) repeats this; the [October 2022 report](https://www.infoedge.in/pdfs/News_Events_pdfs/Naukri-Jobspeak-October%202022.pdf) describes listings only. The tracker starts Dec 2022 and omits the first cross-method comparison. That choice does **not** by itself prove all later YoY denominators were consistently backcast; preserve original report comparisons rather than reconstructing them from different vintages. The November blog page carries an April 2024 publication/update date despite discussing Nov 2022.
- **Additional 2026 caveat missing from the supplied tracker notes:** methodology p. 7 of the September, October and November 2026 PDFs explicitly includes **free listings** and warns of a “transient uplift due to higher participation from small and medium businesses,” expected to normalize as the base adjusts. This is a further comparability issue; the checked reports do not establish the precise introduction month. Do not interpret all 2026 growth as underlying demand growth.
- AI/ML is a role/skill category, whereas IT and BPO are industry groupings; overlap and different base sizes prevent addition or subtraction into net AI jobs. No compatible vacancy denominator was found. Junior/senior bands span industries and cannot isolate junior programmers. Some reports use “>16” in narrative but “16+” in tables; retain the table label and note the boundary inconsistency if needed.

### Fetch implementation implications

`jobs.py` recomputes IT/BPO/overall from current and year-ago levels in a report, cross-checks rounded rates, and extracts raster AI/experience labels at two scales. It rejects pooled comparisons, changed experience labels, implausible values and missing periods, retaining saved data for manual review. Good safeguards, but not an independent audit of historical values. Its archive-link recognizer validates names against full `calendar.month_name` entries; the actual archive uses `Jan`, `Feb`, `Mar`, `Aug`, `Sep`, `Oct`, `Nov`, `Dec` for many releases, which this validation silently omits. Do not copy it unchanged. Its fixed page positions also do not fit all older reports (e.g. experience is p. 6 in June 2024, p. 5 in recent reports). Fetch source links from the archive rather than guessing filenames; store report vintage, period endpoints, raw levels, printed rate, extraction method and review status.

## World Bank survey 8552: public aggregates exist

### Survey identity and limits

[Catalog 8552](https://microdata.worldbank.org/catalog/8552), reference **IND_2026_WBES-OS_v01_M**, was created/updated **5 August 2026**. CATI interviews: **March–April 2026**, **1,355 establishments**, NielsenIQ India. Universe: registered establishments with **at least five employees**, in manufacturing, construction, trade, transport, accommodation/food, information/communication, professional services and selected other services. It is not all Indian businesses, informal work, all workers or the population.

The public [implementation report](https://microdata.worldbank.org/catalog/8552/download/359726), generated **22 April 2026**, explains that the follow-up recontacts the baseline ES, whose **10,479 interviews** ran April 2025–April 2026. Use adjusted follow-up **`wt`**, not baseline **`wt_ES`**; it chains baseline weights with a stratum response adjustment. `idstd` links to the baseline. Public [questionnaire](https://microdata.worldbank.org/catalog/8552/download/359725) and [dictionary](https://microdata.worldbank.org/catalog/8552/data-dictionary/F1) expose questions on AI types/tasks, business functions, labor adjustments, constraints and expectations. They are not themselves national estimates; unweighted codebook frequencies must not be presented as adoption rates.

### Immediately fetchable published estimates

- [World Bank, *Adopting AI for Growth*, October 2026, report](https://thedocs.worldbank.org/en/doc/8ad688ae83bb2966f2ae7f2316431df3-0310012026/original/SAEU-Oct-2026.pdf), **printed pp. 52–53, Figure 2.4** (PDF pp. 72–73); also summarized on printed p. 33. Report data cutoff **23 September 2026**.
- [Figure 2.4 Excel workbook](https://thedocs.worldbank.org/en/doc/8ad688ae83bb2966f2ae7f2316431df3-0310012026/related/SAEU-October-2026-Charts-Chapter-2-Fig2-4.xlsx): HTTP 200, **50,177 bytes**, successfully parsed anonymously with `openpyxl`. Sheets **`2.4.A`** and **`2.4.B`** contain the exact values below. Notes explicitly identify **weighted firm averages**, source WBES AI Module 2025–26. No account needed.

| Measure | India | United States | Unit |
| --- | ---: | ---: | --- |
| Uses any AI | 23.36 | 42.68 | % of covered firms |
| Pays for AI | 3.524 | 23.051 | % of covered firms |
| AI adoption index | 0.27 | 0.85 | Composite index, **not %** |

Best display: two separate comparisons, “uses any AI” and “pays for AI,” rounded to one decimal, with survey scope directly attached. The adoption index combines six standardized components with inverse-covariance weighting (annex 2.1, printed pp. 72–73); it is not a 0–100 scale and should not share a percent axis. “Any AI” includes more than generative AI alone.

Workbook sheets `2.4.C`/`D` also supply monthly cumulative adoption histories June 2022–December 2025. These are based on retrospective survey answers about first use, not repeated monthly surveys: do not imply a high-frequency monitoring feed. Prefer the directly scoped snapshot initially.

**Matched comparison caveat:** India’s interviews occurred March–April 2026; the US benchmark was collected earlier in 2026, not in exactly the same months. The report says US n=401; a related World Bank [background paper](https://thedocs.worldbank.org/en/doc/ec0b4de6941eb645d2ef5d99a6e43799-0050062026/original/Adopting-Fast-and-Slow.pdf), Table 1, reports a US analysis sample of 392, Jan–Feb 2026. Do not merge sample counts or estimates across these publication vintages. The verified workbook/report pair is the chosen source. This uncertainty does not block quoting their published India estimate.

### What still needs authorized access

[Get Microdata](https://microdata.worldbank.org/catalog/8552/get-microdata) points to the [ES data page](https://www.enterprisesurveys.org/en/data), then the [Data Portal](https://login.enterprisesurveys.org/en/search?tab=economydata). The portal says complete datasets require registration with the Enterprise Analysis Unit and a confidentiality agreement; access information follows within two business days. **No account created, agreement accepted or establishment records downloaded.** Bespoke weighted adoption-by-size/sector, job-adjustment or AI-use intensity estimates beyond published tables therefore remain an access/reproduction task. This is not a blocker to the published Figure 2.4 aggregates above.

## Reuse: separate public access from permission

1. **Tracker:** GitHub [licence endpoint](https://api.github.com/repos/paraschopra/singularity-index-india/license) returned 404, consistent with no recognized general licence. This is not proof of permission or proof every file lacks a bespoke notice. Do not copy tracker JS, prose, charts or bespoke PLFS estimates as open data; fetch original publisher material and credit Chopra for discovery.
2. **Naukri/Info Edge:** [Info Edge](https://www.infoedge.in/) footer says “All rights reserved © 2015 Info Edge India Ltd.” No affirmative open-data/republication licence was found in the checked PDFs/archive. [Naukri terms](https://www.naukri.com/termsconditions) restrict copying/distribution, automated/manual scraping and commercial derivatives without permission. Those are Naukri platform terms; their precise legal application to investor-relations report facts is not established here. They are **not** an open-data licence for the Info Edge PDFs. Treat automated republication of a full series as **reuse clearance unresolved**, not approved simply because PDF downloads work. Obtain publisher permission or legal review before shipping bulk data/graphics; no request was sent.
3. **World Bank report:** rights page explicitly licenses the work **CC BY 3.0 IGO**, allowing commercial copying/adaptation with attribution and requiring an adaptation disclaimer. Cite: “World Bank. 2026. *Adopting AI for Growth*. South Asia Economic Update (October 2026). Washington, DC: World Bank. doi:10.1596/978-1-4648-2365-7. CC BY 3.0 IGO.” Adaptation disclaimer: “This is an adaptation of an original work by The World Bank. Views and opinions expressed in the adaptation are the sole responsibility of the author or authors of the adaptation and are not endorsed by The World Bank.” Third-party components may need separate permission. The workbook has source/figure notes but no separate visible licence grant; use the report’s licensed Figure 2.4 values, with the workbook as exact-number support, rather than asserting every ES dataset has that licence.
4. **World Bank microdata:** confidentiality/access conditions are separate from the report licence. Catalog citation requirement names survey reference IND_2026_WBES-OS_v01_M and download date. Do not redistribute establishment-level records under the report’s CC licence.

## Fetch / verification log and remaining blockers

All checks are dated 23 December 2026. The public data exports exclude working copies of the reports.

- `curl -Ls`: Info Edge PDFs for June 2024 (**1,239,425 bytes**), Dec 2023 (**1,021,719**), Aug 2025 (**6,840,558**), Sep 2026 (**3,715,311**), Oct 2026 (**3,731,195**), Nov 2026 (**3,793,948**) all **HTTP 200**. PDF text extraction and/or visual page checks supplied the evidence above.
- Initial cached read of the slash-suffixed archive stopped at September 2026; a live `curl` of the canonical no-trailing-slash archive confirmed October and November 2026 links. Do not treat a cached archive view as evidence that newer PDFs do not exist.
- Guessed `Naukri-Jobspeak-November-2022.pdf` returned **404**. Used publisher’s November methodology account plus the December 2022 and October 2022 reports instead; did not claim to fetch that November PDF.
- System `pdftotext` was absent (exit 127). `uv run --with pypdfium2` successfully extracted available PDF text. Scanned Aug 2025 and raster panels were inspected visually; no fabricated machine-readable series or OCR-only sign assumptions.
- World Bank catalog, related materials, questionnaire and implementation PDFs were public. Report PDF **HTTP 200, 2,204,084 bytes**; workbook **HTTP 200**, parsed as noted above. Portal access requirement verified; microdata fetch not attempted beyond the public access page.
- Inline Python recalculated cited YoY changes and compared them with tracker values; the cited index-derived rows match to four decimals. This is a **spot-check of cited periods**, not a full audit of all 47 monthly rows.
- Remaining blockers: Naukri redistribution permission; complete historical extraction/verification; exact timing/backcasting of free-listings inclusion; authorized microdata access only if bespoke survey estimates are wanted. No blocker to a report-attributed, properly licensed World Bank adoption snapshot. No application tests/build were run because this task changes only this research note.
