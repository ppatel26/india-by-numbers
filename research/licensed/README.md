# Licensed data: encrypted

Some publishers let the site show their data in charts and tables but not let anyone download
it. This repository is public, so their CSVs are kept here only encrypted. The site never offers
them as files: no chart CSV, no "whole source file", and nothing under `/data/`.

| File | Publisher | Terms |
| --- | --- | --- |
| `sipri-military-spending-share-of-gdp.csv.enc` | SIPRI Military Expenditure Database, through World Bank WDI `MS.MIL.XPND.GD.ZS` (update of 11 Nov 2026) | SIPRI permission of 2 Dec 2026 |
| `sipri-arms-imports-india.csv.enc` | SIPRI Arms Transfers Database, through WDI `MS.MIL.MPRT.KD` | SIPRI permission of 2 Dec 2026 |
| `sipri-arms-exports-india.csv.enc` | SIPRI Arms Transfers Database, through WDI `MS.MIL.XPRT.KD` | SIPRI permission of 2 Dec 2026 |

## SIPRI's conditions

Mathew George (SIPRI Arms Transfers Programme) gave conditional permission by email on
2 Dec 2026, and the owner agreed the same day. The emails are in the owner's mailbox. The
conditions:

1. The site stays free, with no advertising or other revenue. Commercial use needs a paid SIPRI
   licence first.
2. The data may be shown in charts and tables, and the chart images may be downloaded. The data
   may not be shared, redistributed or offered for download, free or not.
3. Each chart shows SIPRI's credit line and links SIPRI's terms and conditions
   (https://www.sipri.org/about/terms-and-conditions). SIPRI data is not under the site's
   CC BY licence.

`tests/unit/licensed.test.ts` checks that no plain SIPRI file is committed and that no chart
reading a licensed file offers a data download.

## How the build reads them

A chart names a licensed file as `licensed/<name>.csv`. `src/lib/data.ts` reads
`research/licensed/<name>.csv.enc` and decrypts it in memory with the key in the environment
variable `LICENSED_DATA_KEY` (AES-256-GCM). The key is an Amp project secret and a GitHub Actions
secret. Without it, the tests and the build stop with an error.

## How to update them

1. `pipeline/international/fetch.sh` downloads the WDI responses to `raw/`.
2. `python3 -I pipeline/international/build_international.py --sipri-only` writes the plain CSVs
   to `work/licensed/`. Git ignores `raw/` and `work/`.
3. `node pipeline/licensed/seal.mjs` encrypts them into this folder.
4. Commit only the `.enc` files. Never commit or upload a plain copy.
