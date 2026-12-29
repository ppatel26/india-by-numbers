# Household finance: savings and debt

National data, checked 29 December 2026. The RBI counts **flows during an April–March year**.
The BIS measures **debt outstanding at the end of a calendar quarter**. Neither counts how
many households save or borrow. Do not add the two sources or treat one as a change in the other.

## Raw files

| File in `raw/savings/` | Publisher, release and URL | SHA-256 of download |
| --- | --- | --- |
| `rbi-24647.html` | Reserve Bank of India, RBI Bulletin, 25 November 2026, 52(a), *Flow of Financial Assets and Liabilities of Households – Instrument-wise*. `https://www.rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=24647` | `d724feb3b5d38980180e2568f49a02913b41a31b3772b150d60e658bc3b88941` |
| `WS_TC_csv_col.zip` | Bank for International Settlements, [Credit to the non-financial sector](https://data.bis.org/topics/TOTAL_CREDIT), 7 December 2026, [bulk CSV](https://data.bis.org/static/bulk/WS_TC_csv_col.zip) | `e69033d01f34a6e41a5a619dc7a73edf246e3fb606074d4e5189cf85c8a41553` |

The RBI archive (`https://www.rbi.org.in/Scripts/BS_ViewBulletin.aspx`, 2026 → All Months)
lists the 24 December issue as a whole PDF only, not a later individual 52(a) table. The PDF
host returned HTML instead of the document. November is the latest **verified table**, not
a claim that the December issue contains no revision. The BIS topic page gives the release date
and lists 15 March 2027 next. Neither the ZIP member date nor the server modification date
is the BIS release date.

## RBI: 2022-23 to 2025-26

Use only the four annual columns in this vintage. `status` is `revised` through 2024-25
and `preliminary` in 2025-26. All are subject to revision. `Rs crore` means ten million
rupees. Percentages use GDP on the 2022-23 base. We keep the printed annual digits, including
trailing zeros and negative signs, rather than summing rounded quarters or using another GDP series.

- `household-financial-flows.csv` (24 rows): `geography,period,measure,value,unit,status`.
  `assets` (I) and `liabilities` (II) are net additions, not gross purchases or loan originations.
  `net-saving` is net financial assets (I minus II), not total saving including physical assets.
  Each measure appears in `Rs crore` and `percent of GDP`. In 2024-25 and 2025-26 respectively,
  additions to financial assets rose from 12.0% to 12.5% of GDP but liabilities rose from 4.9%
  to 6.2%. Net financial saving fell from 7.1% to 6.3%.
- `household-investments.csv` (36 rows): `geography,period,instrument,value,unit,status,derived`.
  Annual additions to financial assets, in `Rs crore`. Use I.1(a) bank deposits (commercial and
  co-operative) and I.1(b) non-bank deposits, not their total as well. I.2 is life insurance funds,
  I.3 provident and pension funds **including** the Public Provident Fund (PPF), I.4 currency and
  I.6 small savings **excluding** PPF. I.5(a) mutual funds and I.5(b) equity are *of which* items:
  `other-investments` is our residual I.5 minus both, marked `derived`. We do not include I.5
  itself or attribute its remainder to an unnamed security. The nine rows sum to I within ₹0.1 crore.
  Negative amounts are net withdrawals or disposals, not losses on holdings.

For every ₹100 of net bank deposit additions, the mutual fund flow was ₹17, ₹20, ₹46 and ₹37
in successive years (our calculation: 100 × I.5(a) / I.1(a), rounded to whole rupees). These are
not portfolio shares or evidence individual households switched. In the last two years fund flows
rose from ₹5.44 to ₹5.47 lakh crore while bank flows rose from ₹11.86 to ₹14.86 lakh crore.

### Why not extend the RBI series backwards?

Earlier issues use the same table title but different vintages and table numbers. The December
2022, 2023 and 2024 tables reach back to 2019-20, 2020-21 and 2021-22 respectively. The May 2026
notes explicitly describe revised estimates on the new 2022-23 GDP base starting in 2022-23.
Even rupee flows changed: for 2022-23, January 2026 reported net financial saving of ₹1,330,635.4
crore (4.9% of GDP), May ₹1,390,286.6 crore (5.3%) and November ₹1,391,062.6 crore (5.3%).
No earlier year on that same basis was found in the issues checked. Do not splice the old series.

Archive checks only, not builder inputs. Append each ID to `https://www.rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=`.

| Date | Table | ID | HTML SHA-256 |
| --- | --- | --- | --- |
| 20 Dec 2022 | 50(a) | 21525 | `4d9f983bdc0f5bbb83e86b785c90d5c5b952d27c90f9826201dc72736546a90a` |
| 20 Dec 2023 | 50(a) | 22310 | `1501aa8890b7b12fbec0881f9f01275aa63f4499827e18feffb439b6792eee71` |
| 24 Dec 2024 | 50(a) | 23122 | `ade5df7d129d4337314872945eab7354fa6e8d162744bf9b1f854e8c9f2b8b80` |
| 22 Dec 2025 | 51(a) | 23903 | `34b3bfcafa0d779278777be904194021c686bd89c7618b3b9cca7add4e55005b` |
| 21 Jan 2026 | 52(a) | 23967 | `1b8e848e3c8083758ce126c9cf432ac39cc7955bc1ee20f3d59d3eb054f4a2c1` |
| 22 May 2026 | 52(a) | 24233 | `9cb07d1d5e075db5cfcad99eadb21c92cae534c2bed7ea9de49422bbb5c0bc31` |
| 25 Aug 2026 | 52(a) | 24434 | `ff5d5f2b8bbaa4fd74ed3225d95f93a764c02e7b58fd8b4034dcd5dc55382cc0` |
| 25 Sep 2026 | 52(a) | 24505 | `5fbef88bf2fe37e651c2ddf1fa43a765a647ccb4ac648235756d021f783e3573` |

## BIS: 2011-Q4 to 2026-Q2

Source: BIS total credit statistics. `private-debt-quarterly.csv` (177 rows):
`geography,period,sector,value,unit,status`. All lenders, market value, adjusted for breaks,
not seasonally adjusted. Quarter-end core debt divided by the last four quarters of GDP is a
stock-to-income ratio, not debt service. In each of 59 quarters:

- `households` (`Q:IN:H:A:M:770:A`) includes non-profit institutions serving households.
- `non-financial-companies` (`Q:IN:N:A:M:770:A`) includes public as well as private enterprises.
- `gap` is companies minus households in percentage points, `derived` from the two `published`
  percentages. It was 27.8 in June 2016 and 6.9 in June 2026. It was **narrower** at 6.2 from
  December 2023 through September 2024. This is not the BIS credit-to-GDP gap relative to trend.

The [BIS private credit documentation](https://www.bis.org/pages/statistics/credit-private-documentation.pdf#page=23)
(7 December 2026, pp. 1–2, 22–23; SHA-256 `41ba5b4396b75eb72c898cd9f815c8ab4cf13eeba88ec5380a3061a3c0129018`)
explains the cutoff. The split starts in 2007-Q2 but before 2011-Q4 household credit was based
on domestic bank personal loans. From 2011-Q4 BIS uses annual financial accounts and quarterly
bank credit for the intra-year pattern. For periods not yet covered, BIS scales bank credit by
the last financial-accounts-to-bank-credit ratio. `published` means a direct BIS observation,
not necessarily a final or independently observed quarterly estimate. The bulk file does not
flag the extrapolated quarters.

## Rights

- RBI website policies (`https://www.rbi.org.in/Scripts/Disclaimer.aspx`): accurate, unmodified
  reproduction with RBI acknowledgement, excluding third-party material. No endorsement. Notify
  RBI in writing to link its home page; secure prior permission for internal links. RBI URLs here
  are plain-text source identifiers. Check permissions for public links and derived displays
  before publishing; our calculations are not RBI releases.
- [BIS terms](https://data.bis.org/help/legal): credit BIS, label translations as unofficial,
  avoid misleading use or implied endorsement and do not charge extra for the data. No warranty
  or investment recommendation.

## Refresh and checks

From the repository root, with curl and Python 3.11+ (standard library only):

```sh
pipeline/common/fetch.sh --raw raw/savings 'https://www.rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=24647' rbi-24647.html
pipeline/common/fetch.sh --raw raw/savings https://data.bis.org/static/bulk/WS_TC_csv_col.zip WS_TC_csv_col.zip
python3 -I pipeline/savings/build_savings.py
```

Check the logged hashes (`raw/savings/_log.tsv`) against this snapshot. RBI page furniture can
change; BIS replaces its bulk ZIP in place. Preserve the matching inputs outside Git to reproduce
this exact release. For new releases check the table, footnotes, base, dates and overlap before
updating the ID, expected years, status and last quarter in the builder. Rebuild into a separate
directory with `--out` and diff all years, not only the last, before replacing the CSVs.

The builder checks the RBI date, units, years and notes, all selected annual amounts against
four quarters, assets minus liabilities against saving in both units, and deposit and asset
components against totals. It checks consecutive BIS quarters and compares the two sectors with
`Q:IN:P:A:M:770:A` each quarter. Checks allow half a tenth per rounded input and total. Only
after both sources pass does it write the files. No missing observations were interpolated.
