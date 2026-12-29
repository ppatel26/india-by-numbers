# Global Findex: India

World Bank (2025), [Global Financial Inclusion (Global Findex) Database](https://www.worldbank.org/en/publication/globalfindex/download-data), country-level data. [Released 16 July 2025](https://www.worldbank.org/en/news/press-release/2025/07/16/mobile-phone-technology-powers-saving-surge-in-developing-economies). Checked 29 December 2026. **2024 is the latest survey**, not 2025 or 2026. The CSV's HTTP `Last-Modified` was 22 June 2026. [Data360 metadata](https://data360files.worldbank.org/data360-data/datasetmetadata/WB_FINDEX.json) lists a triennial series through 2024 and a 24 September 2026 metadata update. Neither update is another survey.

The [World Bank Data Catalog](https://datacatalog.worldbank.org/search/dataset/0039935) licenses the aggregate database under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). India by Numbers selected India and 13 indicators, reshaped the table and converted proportions to percentages. No microdata used. The release download, not the older coverage field in the catalogue, establishes the years available.

## Read `india.csv`

`geography,period,group,group2,measure,value,unit,status`. One row per survey year, published India group and measure. `geography=india`, `unit=percent`. `measure` is the exact source CSV column. `value` is the published proportion times 100 in decimal arithmetic, without rounding. **Filter `status=estimate`** for 558 numeric observations. The other 183 rows have an empty value and `status=not-available`, preserving the publisher's `NA`. Never plot them as zero. No rows invented for absent groups or intervening years.

Percentages refer to **all people aged 15+ in the named group**, not account owners, savers, borrowers or households. The time window for payments, saving and borrowing is the 12 months before interview. Each round is a separate weighted survey, not the same people followed over time. Use the published `all,all` total. Do not add groups across dimensions or average subgroups to reproduce the total.

| `group` | `group2` (publisher spelling) |
| --- | --- |
| `all` | `all` |
| `gender` | `women`, `men` |
| `income` | `poorest 40%`, `richest 60%` (household income within India) |
| `age_cat` | `ages 15-24`, `age 25+` |
| `education` | `prim edu or less`, `secondary edu or more` |
| `laborforce` | `in laborforce`, `out of laborforce` |
| `urbanicity` | `rural`, `urban` (2024 only in this file) |

The 57 source records cover 11 groups in each of 2011, 2014, 2017 and 2021, then 13 in 2024. Education is in the file even though the landing page does not list it. There are no state estimates or cross-tabulations such as rural women.

| `measure` | Meaning | Available rounds | Estimates |
| --- | --- | --- | ---: |
| `account_t_d` | Own or joint account at a bank or similar institution, or personal use of mobile money in the past year | All five, institution only in 2011 | 57 |
| `fiaccount_t_d` | Account at a bank or similar financial institution | All five | 57 |
| `g20_any` | Made or received a digital payment | 2014, 2017, 2021, 2024 | 46 |
| `g20_made` | Made a digital payment | 2014, 2017, 2021, 2024 | 46 |
| `g20_received` | Received a digital payment | 2014, 2017, 2021, 2024 | 46 |
| `merchant_pay` | Paid a merchant digitally in store or paid online for an internet purchase | 2021, 2024 | 24 |
| `save_any_t_d` | Set aside any money by any method | 2014, 2017, 2021, 2024 | 46 |
| `fin17a` | Saved at a bank or similar financial institution | All five | 57 |
| `fin17a_17a1_d` | Saved formally, including mobile money from 2021 | All five | 57 |
| `borrow_any_t_d` | Borrowed for any reason from any source | 2014, 2017, 2021, 2024 | 46 |
| `fin22a_22a1_22g_d` | Borrowed formally: institution, credit card use or, from 2021, mobile money | 2014 and 2017 total only; 2021, 2024 by group | 26 |
| `fin22a_22g` | Borrowed from an institution or used a credit card, without the mobile money criterion | 2014 and 2017 total only; 2021, 2024 by group | 26 |
| `fin24aSD_ND` | Could raise emergency funds within 30 days with some or no difficulty | 2021, 2024 | 24 |

## Comparisons and breaks

- **Accounts and payments.** The [report](https://openknowledge.worldbank.org/bitstreams/9288bdc5-7a9b-42de-a47c-3746fd68f22a/download) tracks ownership from 2011 (box 2.1.1, figure 2.1.3). India has no mobile money estimate in 2011 and the two ownership columns coincide then. Use `fiaccount_t_d` for the narrower five-round comparison. The Bank compares digital payments from 2014 (box 3.3.1, figure 3.3.1), although the questionnaire has evolved. Digital payments include cards, phones, internet payments and direct account transfers such as wages and benefits. This is not a UPI series. Made and received overlap: use the published union. Merchant payments were first asked about in 2021 (p. 173). These are separate participation rates, not counts of transactions or successive percentages of account owners.
- **Saving and borrowing.** Use `save_any_t_d` versus `fin17a` from 2014. The broader formal saving and borrowing definitions first ask about mobile money in 2021 (pp. 140, 154, 158). For a consistent institution-or-card scope across borrowing rounds use `fin22a_22g`. The workbook's `Updates` and `Series Table` supersede the separate glossary for `fin22a`: that field now excludes cards. It is not the formal series here. The workbook's `Notes` restricts demographic estimates to indicators above 10% nationally. Formal borrowing was 9.12% in 2014 and 8.15% in 2017, so only national values are available. Credit card use counts even if repaid in full. These measures do not show amounts saved, outstanding debt, repayment difficulty or mutually exclusive sources.
- **Resilience.** The report (p. 225) defines the emergency amount as 5% of gross national income per capita, not 5% of the respondent's income. The test allows any source, including help or a loan. `fin24aSD_ND` includes “somewhat difficult” and “not difficult at all”, not “very difficult”. Use the published column directly. `fin24aP` alone is broader; subtracting “very difficult” from it also fails to reproduce the indicator (the difficulty question allows nonresponse). The [archived questionnaires](https://www.worldbank.org/en/publication/globalfindex/archive) asked about possibility next month on a four-point scale in 2014 and as a yes/no question in 2017. Neither supplies the 2021 and 2024 difficulty test.
- **Sampling.** The [2024 methodology](https://thedocs.worldbank.org/en/doc/be6615202d1f08a25855c8ac2d615122-0050012025/related/Survey-methodology.pdf#page=14) reports 3,086 face-to-face interviews in India, 1 August to 29 December, and a national margin of error of 2.1 percentage points. It excludes the northeast states, remote islands and Jammu and Kashmir (together under 10% of the population). The [earlier methodologies](https://www.worldbank.org/en/publication/globalfindex/archive) also record face-to-face interviews in India, including 2021, with geographic exclusions varying by round. The national margin is not a subgroup margin. Do not infer significance from point estimates or combine these with India's 18+ state survey.

## Rebuild and verify

Run from the repository root with Python 3.11+ (standard library). Only the country CSV is a builder input. Keep the raw download out of git. The builder checks its SHA-256 before writing; on change, review the new workbook, definitions and coverage before updating the pin.

```sh
mkdir -p raw/findex
curl -fL -A 'IndiaByNumbers/1.0 (+https://indiabynumbers.org/about/)' \
  'https://thedocs.worldbank.org/en/doc/be6615202d1f08a25855c8ac2d615122-0050012025/related/GlobalFindexDatabase2025.csv' \
  -o raw/findex/findex.csv
python3 -I pipeline/findex/build.py --raw raw/findex --out research/data/findex
sha256sum research/data/findex/india.csv
```

The rebuild produced 741 rows plus header, SHA-256 `86a6f8316dfed806208ac42198db8d778005fccdca2794d5d9cc26b4df4ee2a8`. Checked all 741 cells independently against the Excel `Data` sheet: select `codewb=IND`, match `year,group,group2`, and replace dots in row 1 indicator codes with underscores. In table order the Excel columns are I, J, GK, GI, GJ, GL, GM, AV, AU, L, BA, BB, BP. Missing cells matched and the largest numeric difference was 0.000000000000005 percentage points. The original CSV digits take precedence.

| Publisher snapshot | SHA-256 |
| --- | --- |
| [Country CSV](https://thedocs.worldbank.org/en/doc/be6615202d1f08a25855c8ac2d615122-0050012025/related/GlobalFindexDatabase2025.csv) as `findex.csv` | `dce89f60a9aceaf60a7be62b56b6a52e4d47405ee48fe2e2227da60f2a9d51cd` |
| [Country workbook](https://thedocs.worldbank.org/en/doc/be6615202d1f08a25855c8ac2d615122-0050012025/related/GlobalFindexDatabase2025.xlsx) | `b6c991f8e46bcbd4b6423cc962d5b2fa030e3db99832b9016bb4f400f57c772f` |
| [Glossary](https://thedocs.worldbank.org/en/doc/be6615202d1f08a25855c8ac2d615122-0050012025/related/GlobalFindex2025-glossary.xlsx) | `8eb99754e6e18d6831c133cc743d8207cc657baedc3447588a574fd3d935f923` |
| [Download page](https://www.worldbank.org/en/publication/globalfindex/download-data), HTML may vary | `164c033d864184f9428d9342a9363fa43543566c32bb29f3fe15dcab16cb39dd` |
| [2025 report](https://openknowledge.worldbank.org/bitstreams/9288bdc5-7a9b-42de-a47c-3746fd68f22a/download) | `f9c5bf8a1091dea7f94f140951abaf63a4259fe93dc77b9f9151de59db94322e` |
| [Survey methodology](https://thedocs.worldbank.org/en/doc/be6615202d1f08a25855c8ac2d615122-0050012025/related/Survey-methodology.pdf) | `22e7cbe53ba2117dc33b74962c0a4599f99a3fbd70371ce1748a1c3771fc875d` |
