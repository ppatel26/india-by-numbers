# India by Numbers

**[indiabynumbers.org](https://indiabynumbers.org)**: India's official statistics, checked and charted.

The site covers eighteen topics: prices, the economy, trade, jobs, living standards, agriculture, population,
health, education, science and technology, elections, crime and justice, defence, transport, climate, religion and culture,
AI in India and household finance. It has 282 charts. It also has a profile for each of India's 28
states and 8 union territories, beside the national figure. The site follows the example of
[UK by Numbers](https://ukbynumbers.org/) and [Our World in Data](https://ourworldindata.org/).

## How the numbers are checked

- The official series come from government offices: MoSPI, RBI, the Registrar General (Census
  and SRS), IIPS for the NFHS, the Ministry of Education, the Election Commission, IMD, CEA, MNRE, the patent office
  (IP India) and others. Each topic folder in [`research/data/`](research/data/) has a README with the release, its
  date, the link and the checksum of the file we read.
- Cross-country charts use one publisher for every country, India included.
- Household finance compares [survey responses](research/data/findex/README.md) with
  [payment counts](research/data/trade-payments/README.md) and [saving and debt](research/data/savings/README.md).
- The [AI in India visual story](research/data/ai-in-india/README.md) uses parliamentary replies,
  World Bank studies, company accounts and data from Anthropic, GitHub, Microsoft, Wikimedia,
  Hugging Face, OpenAlex, the IEA and UN Comtrade. It identifies each source separately.
- The site prints the publisher's own digits. Each figure carries its period. Where it applies,
  the figure also carries a status word: Provisional, Projection, Survey estimate, Modelled
  estimate or Method break.
- The site shows base-year changes as a break. The CPI on base 2012=100 and on 2024=100 are two
  lines with a break. The site does not splice them into one line.
- A test fails the build if the text quotes a number that is not in the data.
- Every chart has a table. Every chart also has CSV, PNG, SVG and JSON downloads, except the SIPRI charts: SIPRI lets us show its data but not offer it for download, so those charts have no CSV.

## Contribute

**Report a wrong figure.** Use [Report a problem](https://indiabynumbers.org/corrections/#report)
on the site, or open a [wrong figure issue](../../issues/new?template=wrong-figure.yml). Give the
page, the value on the site, the value you expected, and a link to the source you checked.

**Suggest a dataset.** Open a [dataset issue](../../issues/new?template=dataset.yml). Give the
publisher, a link to the release, and the question the dataset answers.

**Submit data or code.** Open a pull request. Read [CONTRIBUTING.md](CONTRIBUTING.md) first. It
states the source record and the tests a data change needs.

## Run it

Node 24 and pnpm.

```sh
pnpm install
pnpm dev                      # http://localhost:4321
pnpm test                     # data, prose numbers, copy rules, formats, charts
pnpm build && pnpm test:e2e   # every page, link, file and interaction, through the Worker
pnpm check                    # types
pnpm deploy                   # Cloudflare, personal profile
```

## How it is built

| Path | What it holds |
| --- | --- |
| [`research/data/`](research/data/) | The data: one folder per topic, with CSVs and a README of sources. Also the 36 states and UTs, their official languages, and the release calendar. |
| [`research/licensed/`](research/licensed/) | Data a publisher lets us show but not offer for download, encrypted. The build decrypts it with `LICENSED_DATA_KEY`. |
| [`pipeline/`](pipeline/) | The scripts that turned each publisher file into its CSV. |
| [`src/content/`](src/content/) | The copy and the chart definitions, as typed data (`types.ts`). |
| [`src/lib/`](src/lib/) | Build-time code: CSV reading, periods and number formats, the chart engine (`charts/`), state pages, chart files and social images. |
| [`src/components/`](src/components/), [`src/pages/`](src/pages/) | Astro components and routes. |
| [`src/scripts/`](src/scripts/) | Small browser scripts: chart tabs and tooltips, the lakh and million switch, the chosen state, search. |
| [`worker/`](worker/) | The Cloudflare Worker: static files, and the Report a problem form into D1. |
| [`docs/`](docs/) | The site spec and the design direction. |

Charts are drawn at build time from the CSVs, as SVG. One renderer makes each chart's page view, its
downloads and its social image. The site is static HTML on Cloudflare Workers.

## Licence

Code: [MIT](LICENSE). Text, charts and processed data files: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/);
credit "India by Numbers" and link to the page. Publisher data stays under each publisher's terms.
SIPRI data is not under CC BY: it is shown with SIPRI's permission, and the repository keeps it only
encrypted ([`research/licensed/`](research/licensed/)).
Fonts: SIL Open Font License.
