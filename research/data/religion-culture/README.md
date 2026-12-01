# Religion and culture

Read the original topic tables on 17 Nov 2026. Read the national religion trend sources on 18 Nov 2026.

Census 2011 is the latest count of religion and language. The India religion trend also uses earlier censuses.
Census 2027 will ask about religion, caste and mother tongue again (questionnaire notified 14 Aug 2026).
No results from it are published yet. No newer official count of religion or language exists.

The religion tables count the religion reported to the Census. In 1981 most records use the religion
of the household head. The shares use published counts and cover the population in each religion table.

## Questions this topic answers

1. What religions do people in India report, and in what numbers?
2. How does the religious makeup differ between states?
3. How did the shares change between 1951 and 2011?
4. Which languages do people speak as their mother tongue?
5. What is the main language in each state?
6. How many buildings serve as places of worship in each state, and how did that change from 2001 to 2011?
7. How many people go on pilgrimage?

## Charts

Source blocks give publisher, table and period. See "Sources" for URLs and checksums.

### rel-01: Population by religion, India, 2011

- Type: bar (horizontal), with counts and shares. Optional toggle: total, rural, urban.
- Unit: persons; percent of population (derived).
- Geography: India. Period: Census 2011.
- CSV: `religion-india-2011.csv`.
- Sentence: "In 2011, 966,257,353 people in India (79.80%) reported their religion as Hindu, 172,245,158
  (14.23%) as Muslim and 27,819,588 (2.30%) as Christian. 2,867,303 people (0.24%) did not state a religion."
- Source: ORGI, Census of India 2011, Table C-01 "Population by religious community", India.
- Notes: "Other religions and persuasions" (7,937,734) groups many smaller faiths. The largest within it
  is Sarna (4,957,467), per the C-01 appendix.

### rel-02: Religion by state, 2011

- Type: stacked bar by state (100%), and tile map by state for one religion at a time.
- Unit: percent of state population (derived); persons.
- Geography: India and 35 Census 2011 units mapped to geography.csv slugs. Period: Census 2011.
- CSV: `religion-by-state-2011.csv`.
- Sentence: "In 2011, Hindus were the largest group in 28 of 35 states and union territories. Muslims
  were the largest group in Lakshadweep (96.58%) and Jammu and Kashmir (68.31%), Sikhs in Punjab (57.69%),
  and Christians in Nagaland (87.93%), Mizoram (87.16%), Meghalaya (74.59%) and Arunachal Pradesh (30.26%)."
- Source: ORGI, Census of India 2011, Table C-01, India and States.
- Notes: `andhra-pradesh` is undivided (includes Telangana). `jammu-kashmir` includes Ladakh. `telangana`
  and `ladakh` rows are empty. `dnh-dd` is the sum of two 2011 UTs.

### rel-03: Population share by religion in India, 1951 to 2011

- The line chart uses three scales. The 1981 household-head values are separate points. The 1951
  Others category is also a separate point because the paper uses one combined category.
- Each row of `religion-india-1951-2011.csv` gives a published count and a derived share of all
  people covered by the religion table. `population_covered_type` identifies derived denominators.
- Run `python3 -I pipeline/religion-culture/build_religion_trend.py` from the repository root. The
  script uses verified transcriptions from the printed tables and reads the three workbooks.
- All 16 counts and shares for 2001 and 2011 match `religion-india-2001-2011.csv`. The eight 2011
  values also match the India total rows in `religion-india-2011.csv`.

#### Coverage and overlap checks

| Census | Coverage and check |
| --- | --- |
| 1951 | Paper 1 of 1963, pp. ii-vii, gives a population total of 361,088,090. Its religion columns exclude Jammu and Kashmir, Pondicherry and the North East Frontier Agency. The percentage denominator also excludes 268,602 people in Punjab because their religion breakdown was unavailable. The denominator of 357,248,383 is the sum of the published counts. All seven calculated shares match the printed shares to two decimals. The paper also says the 1951-61 total population growth comparison excludes Tuensang district of Nagaland because comparable 1951 figures are unavailable. |
| 1961 | Statement I in the 1971 report gives an India total of 439,072,582. This excludes Sikkim. Its religion columns exclude Arunachal Pradesh, where the Census could not use the general all-India schedule. Subtract Arunachal Pradesh's population of 336,558 for a denominator of 438,736,024. Paper 1 of 1963 gives a broader total of 439,234,771 and includes Sikkim separately. Its counts differ from the 1971 report's comparison row. Use Statement I because it puts 1961 and 1971 on the report's India boundary and splits Others and Religion not stated. |
| 1971 | Statement I and Union Table C-VII give 547,949,809. This India total excludes Sikkim, which the 1984 paper lists separately for 1971. The 1984 paper gives a different 1971 comparator total of 533,534,500 and excludes Assam from its India comparison. Use the 1972 release for 1971. The Hindu share is 82.73% from the counts. The release prints 82.72%. |
| 1981 | Table HH-15 gives 665,287,849 people. It says Assam was excluded because the census could not be held in the conditions prevailing there. Normal and houseless households use the head's religion. Institutional households use individual returns. The 1981 handbook also reports this method. Its Table 65 prints some shares at different rounding, for example 82.63% Hindu and 11.36% Muslim. The chart uses the Table HH-15 counts, which give 82.64% and 11.35%. |
| 1991 | Table C-9 excludes Jammu and Kashmir, where the census was not held. The workbook and Paper 1 of 1995 agree on the India total and all eight counts. The paper explains the gap of 16,052 between the counts and the total. The census could not be conducted in 33 villages of Akrani and Akkalkuwa tehsils of Dhule district, Maharashtra. ORGI included their population from secondary sources and had no further detail. Subtract it from 838,583,988 to get the religion denominator, 838,567,936. |
| 2001 | C-01 excludes Mao-Maram, Paomata and Purul sub-divisions of Senapati district, Manipur. Its total of 1,028,610,328 is 127,108 below Table A-02, which includes estimates for those areas. The 2011 drop-in article gives rounded 2001 shares plus approximate counts. The article rounds Hindu, Muslim, Christian, Sikh, Buddhist and Jain shares to the same one-decimal values as the C-01 counts. Its Other religions share is 0.6% from the unrounded counts (0.65% at two decimals). |
| 2011 | Use the national C-01 total of 1,210,854,977. All eight counts sum to that total. |

### rel-04: Places of worship by state, 2011

Added 30 Nov 2026.

- Type: states (map, ranked bars, table). Rate per lakh people; the CSV also keeps the counts.
- Unit: census houses; census houses per lakh people (derived).
- Geography: India and 35 Census 2011 units mapped to geography.csv slugs. Period: Census 2011
  (houselisting phase, held in 2010).
- CSV: `places-of-worship-by-state-2001-2011.csv`. One row per census, unit and residence (total,
  rural, urban). `value` is the published count of occupied census houses used as a "Place of
  worship". `census_houses` is the published count of all census houses. `population` and
  `per_lakh_people` (total rows only): the 2011 rate divides `value` by the Census 2011 population in
  `population/population-by-state-2011.csv` (Table A-02). The 2001 rate divides by the Census 2001
  population in Table C-01 (the same file as `religion-india-2001-2011.csv`).
- Run `uv run --with xlrd python -I pipeline/religion-culture/build_places_of_worship.py` from the
  repository root. The script stops unless each row adds up (houses = vacant + occupied; occupied =
  nine uses, plus locked in 2011), Total = Rural + Urban in every unit, the 2011 units sum to India,
  each 2001 file has its three state rows, and the 2001 C-01 India total is 1,028,610,328.
- Sentence: "In 2011, the Census counted 3,013,315 census houses used only as a place of worship
  (2,419,875 rural, 593,440 urban), 248.86 per lakh people."
- Source: ORGI, Census of India 2011, Table H-01 "Census houses and the uses to which they are put",
  India and States.
- Notes: a census house is "a building or part of a building used or recognized as a separate unit
  because of having a separate main entrance" (2011 Houselisting Instruction Manual, para 3.6). Use
  code 8 applies only when the house is used exclusively as a place of worship. A residence-cum-temple
  goes under residence-cum-other use. The table gives no split by religion and prints no rates.
  The catalogue's column list leaves out "Place of worship", but the file has it.
- Census 1991 Table H-1 (catalogue 35001) gives 1,782,873 for India excluding Jammu and Kashmir.
  Not used: it leaves out a state, and its large-state values look rounded.

### rel-05: Places of worship by state, 2001 and 2011

Added 30 Nov 2026.

- Type: slope chart, one line per state and UT from 2001 to 2011. Unit: census houses per lakh people (derived).
- CSV: `places-of-worship-by-state-2001-2011.csv` (see rel-04).
- Census 2001 publishes H-01 only as 35 state files (catalogue IDs 17339 to 17373, `PC01_H01-01` to
  `-35`), with no India file. The catalogue search for `PC01_H01` returns exactly these 35 entries.
  The 2001 India row (2,398,650; 233.19 per lakh people) is our sum of the 35 state rows, marked Derived.
- Both censuses use the same 35 units and the same use code ("exclusively" a place of worship).
  2001 has no "locked" column.
- Manipur 2001 has no rate. Census 2001 population tables (C-01) leave out the Mao-Maram, Paomata
  and Purul sub-divisions of Senapati district. The H-01 state file does not say whether it does too.
- Sentence: "From 2001 to 2011, places of worship per lakh people rose from 233.19 to 248.86 across
  India. Assam rose from 338.37 to 512.15. Tripura fell from 402.35 to 282.15; it is the only unit
  where the count fell (12,872 to 10,366)."

### pil-01 to pil-04: Pilgrimage

Added 30 Nov 2026. Build: `pipeline/religion-culture/extract_text.sh`, then
`uv run --with beautifulsoup4 python -I pipeline/religion-culture/build_pilgrims.py`.

- `pilgrimage-trips`: reads `transport/tourism-india-2025-26.csv` (NSS Report 597, Statement 3.2), the
  four purposes with a 365-day period. Pilgrimage and religious: 16.1 trips per 100 households (rural
  15.5, urban 17.2). No new CSV.
- `vaishno-devi-pilgrims-1986-2023.csv`: Shri Mata Vaishno Devi Shrine Board, Administrative Report
  2023-24, section 6.1, calendar years 1986 to 2023. The script stops unless the rows are numbered 1 to
  38 for 1986 to 2023. Reports 2016-17 to 2023-24 print the same values for shared years. The J&K
  Digest Table 27.03 differs in some years (2021: 58.33 lakh against 5,588,174). The website gives
  9484182 for 2024 and 6978806 for 2025; not used until a report prints them.
- `amarnath-yatris-1963-2024.csv`: J&K DES, Digest of Statistics 2024-25, Table 27.03, Amarnath column,
  in lakh as printed. 2020 and 2021 are empty: the table prints 0 and notes the yatra was not allowed.
  The 1960-61 row prints \"0.04 (1963)\"; the CSV puts it at 1963. The chart shows 1995 to 2024.
- `haj-pilgrims-1990-2026.csv`: Haj Committee of India, \"Previous Record\" page, quota and pilgrims
  proceeded by Haj. 2006 had two Hajs (`season` I and II). 2020 and 2021 cancelled. The page is undated,
  so every row is a `Snapshot` read at 22:34 IST on 30 Nov 2026. The script checks every printed sum
  (such as 139871+116) and the ship and air split of 1990 to 1994.

| Publisher | Release | Read | URL | sha256 |
| --- | --- | --- | --- | --- |
| SMVDSB | Administrative Report 2023-24 (no release date; PDF dated 3 Feb 2025) | 30 Nov 2026 | https://www.maavaishnodevi.org/sites/default/files/2023-08/Administrative_Report_2023-24.pdf | `41b4b7c7219950bfd594accdb95f2f746eb2092bf188f4a30ff47777c1c4db78` |
| DES J&K | Digest of Statistics 2024-25 (no release date; PDF dated 20 Feb 2026) | 30 Nov 2026 | https://ecostatjk.nic.in/pdf/publications/digeststat/Digest%20of%20Statistics%202024-25.pdf | `87490f4239325ceaab840d353b71497a7780f89d403157da76d95f100a26bab0` |
| Haj Committee of India | Previous record (live page, undated) | 30 Nov 2026, 17:04 UTC | https://hajcommittee.gov.in/previous-record/ | `ee8eac6860e59a5beabfde034e00551db953a04854723a22a2b89eda2a8b48ae` |

Licence: SMVDSB, DES J&K and the Haj Committee each say \"All Rights Reserved\" and give no reuse terms.

### lang-01: Languages by mother-tongue speakers, India, 2011

- Type: ranked bar (22 scheduled languages; option to show the largest non-scheduled ones).
- Unit: persons; percent of population (derived).
- Geography: India. Period: Census 2011.
- CSV: `languages-india-2011.csv`.
- Sentence: "In 2011, 528,347,193 people (43.63%) gave a mother tongue grouped under Hindi. Bengali came
  second with 97,237,669 (8.03%), then Marathi with 83,026,680 (6.86%)."
- Source: ORGI, Census of India 2011, Table C-16 "Population by mother tongue", India (language statement).
- Notes: Census groups mother tongues under a language. Hindi here includes Bhojpuri (50,579,447) and
  other mother tongues grouped under Hindi. The file has all 121 languages listed in C-16 plus "Others".
  Bhili/Bhilodi (10,413,637) is the largest language outside the Eighth Schedule.

### lang-03: Count of languages, India, 2011

- CSV: `languages-count-2011.csv` (added 18 Nov 2026). Derived: three rows that count the language rows of
  `languages-india-2011.csv`: 121 languages with 10,000 or more speakers, 22 scheduled (`scheduled_language`
  yes) and 99 other (no). The "Others" row is not counted. It backs the third headline figure.

### lang-02: Main languages in each state, 2011

- Type: tile map by state (colour by largest language), table of top 3 with shares.
- Unit: persons; percent of state population (derived).
- Geography: India and 35 Census 2011 units. Period: Census 2011.
- CSV: `languages-top3-by-state-2011.csv`.
- Sentence: "In 2011, 97.03% of people in Kerala gave Malayalam as their mother tongue. In Nagaland, the
  largest language, Konyak, was the mother tongue of 12.34%."
- Source: ORGI, Census of India 2011, Table C-16, India and States.
- Notes: the "Others" group is left out when ranking. Hindi is the largest language in 11 states and UTs.

## Headline figures

| Figure | Period | Source |
| --- | --- | --- |
| 79.80% of people reported Hindu, 14.23% Muslim, 2.30% Christian, 1.72% Sikh, 0.70% Buddhist, 0.37% Jain | Census 2011 | ORGI, Census 2011, Table C-01 |
| 2,867,303 people did not state a religion (0.24%) | Census 2011 | ORGI, Census 2011, Table C-01 |
| 43.63% gave a mother tongue grouped under Hindi | Census 2011 | ORGI, Census 2011, Table C-16 |
| 22 scheduled languages and 99 other languages listed, each with 10,000 or more speakers | Census 2011 | ORGI, Census 2011, Table C-16 |

## Sources

Read date for all rows: 17 Nov 2026. Raw downloads are not kept in the repository; the URL and sha256 below identify each file.
Parsing script: pipeline/religion-culture/build_religion.py (run with `python3 -I`).

| Publisher | Release / table | Release date | Data period | URL read | Licence | sha256 of raw file |
| --- | --- | --- | --- | --- | --- | --- |
| ORGI, Census of India | Census 2011 Table C-01, Population by religious community, India and States (Excel) | Catalog entry 21 Jan 2021 | 2011 | https://censusindia.gov.in/nada/index.php/catalog/11361/download/14474/DDW00C-01%20MDDS.XLS | Not stated. Catalog: "Rights Reserved" (ORGI) | c3fee2bb235f4ef511d9aaeceaf5f8026b48908f813c6d1cc06413a6c8a0d9cd |
| ORGI, Census of India | Census 2011 Table C-01 Appendix, communities under "Other religions and persuasions" | Catalog entry 21 Jan 2021 | 2011 | https://censusindia.gov.in/nada/index.php/catalog/11398/download/14511/DDW00C-01%20Appendix%20MDDS.xlsx | As above | e82148f2c8e2b7c757efcbcf8940169941b7b718627ed43210341e291022a79b |
| ORGI, Census of India | Census 2001 Table C-01, Population by religious community, India and States | Catalog entry 13 Feb 2021 | 2001 | https://censusindia.gov.in/nada/index.php/catalog/21462/download/24594/PC01_C01_00.xls | As above | b459efe12563a9a11650de36fa13570b619c9df4c136f07624593e59c745cc4e |
| ORGI, Census of India | Census 2011 Table C-16, Population by mother tongue, India and States (language statement) | Catalog entry 4 Jul 2022 | 2011 | https://censusindia.gov.in/nada/index.php/catalog/10191/download/13303/DDW-C16-STMT-MDDS-0000.XLSX | As above | b800cd544d7196c9bbc3c88ec1814138b8b7c8d4ccb7a5a2263a84e4bbf28f83 |
| ORGI, Census of India | Census 2011 Table H-01, Census houses and the uses to which they are put, India and States (Excel). Read 30 Nov 2026 | Catalog entry 19 Jan 2021 | 2011 | https://censusindia.gov.in/nada/index.php/catalog/9939/download/13051/DDW-HL0101-0000.xls | As above | 093eacf1d815631cef59c0843fb63600382377854bc0a57e3a7445c07a75c734 |
| ORGI, Census of India | Census 2001 Table H-01, Census houses and the uses to which they are put, 35 state files (Excel). Read 30 Nov 2026 | Catalog entries 13 Feb 2021 | 2001 | https://censusindia.gov.in/nada/index.php/catalog/?sk=PC01_H01 (files `.../catalog/<17338+SS>/download/<20470+SS>/PC01_H01_<SS>.xls`) | As above | One per file: see "Census 2001 H-01 state files" below |
| ORGI | Gazette S.O. 4505(E): questions for Census 2027 phase II (includes religion, SC/ST/caste, mother tongue) | 14 Aug 2026 | Census 2027 | https://censusindia.gov.in/nada/index.php/catalog/47163/download/51410/GAZ_NOTIFICATION_15.pdf | As above | 02a1273c2f61c2f29f01969d801a6d66436225a28f581341df4c4058d8ae2170 |

### Census 2001 H-01 state files

ORGI, Census of India 2001, Table H-01, one file per state (catalogue entries created 13 Feb 2021).
Read on 30 Nov 2026. Local path: `raw/religion-culture/census-h01-2001/`.

| File | URL | SHA-256 |
| --- | --- | --- |
| `PC01_H01_01.xls` | https://censusindia.gov.in/nada/index.php/catalog/17339/download/20471/PC01_H01_01.xls | `76cca46043d624161aab97b8e1b15ac3068d666415ea580cbcb64a40c7f69be8` |
| `PC01_H01_02.xls` | https://censusindia.gov.in/nada/index.php/catalog/17340/download/20472/PC01_H01_02.xls | `7781388d44ca4c65be9da9714b74c87aeae83dc99660115a9282cb655eb7adc9` |
| `PC01_H01_03.xls` | https://censusindia.gov.in/nada/index.php/catalog/17341/download/20473/PC01_H01_03.xls | `2b3cd34e145644394e5f723524698a624b835cc96fc2ffa6ae48450fcebed9a1` |
| `PC01_H01_04.xls` | https://censusindia.gov.in/nada/index.php/catalog/17342/download/20474/PC01_H01_04.xls | `db2de685d6d146930417f6a0e149f6be772cd24b848e6db1924697b1ac9bea10` |
| `PC01_H01_05.xls` | https://censusindia.gov.in/nada/index.php/catalog/17343/download/20475/PC01_H01_05.xls | `35e7f4d630a1da5f8c350608acd5700fc1c427d8294136f4f1cae774f854a30d` |
| `PC01_H01_06.xls` | https://censusindia.gov.in/nada/index.php/catalog/17344/download/20476/PC01_H01_06.xls | `4792377049e108ebf782222c636d1862cdb594cf94fb527c153a9107de33b001` |
| `PC01_H01_07.xls` | https://censusindia.gov.in/nada/index.php/catalog/17345/download/20477/PC01_H01_07.xls | `e936f4b4b2f63a552091dde37e55b06520ea5dbc9ce455d27d22c9c118921fb6` |
| `PC01_H01_08.xls` | https://censusindia.gov.in/nada/index.php/catalog/17346/download/20478/PC01_H01_08.xls | `134bd54b23d7b315c242cf248cd2e14d403f7caf51c55aeaa1ee4920c9ef7eb6` |
| `PC01_H01_09.xls` | https://censusindia.gov.in/nada/index.php/catalog/17347/download/20479/PC01_H01_09.xls | `4166d0c91edcd24dd91f98f28878ae4b7dad5fa038a1a1acd02d26923a61d301` |
| `PC01_H01_10.xls` | https://censusindia.gov.in/nada/index.php/catalog/17348/download/20480/PC01_H01_10.xls | `b88687fb585f86d35bb3eced86f207dccbc16c20c5979810a70c39bd58a3a5ff` |
| `PC01_H01_11.xls` | https://censusindia.gov.in/nada/index.php/catalog/17349/download/20481/PC01_H01_11.xls | `88a69341c331f96ea91acde5d9f65821a0e02c76cb446849a732af129706bd17` |
| `PC01_H01_12.xls` | https://censusindia.gov.in/nada/index.php/catalog/17350/download/20482/PC01_H01_12.xls | `6ca1223c8955c3e83db5b2959da44fa536ae595fd62e9ece61fbbe396d351072` |
| `PC01_H01_13.xls` | https://censusindia.gov.in/nada/index.php/catalog/17351/download/20483/PC01_H01_13.xls | `baa7802ae6e8b38abce148f3b19f1811d5bd936ea482f2e46bf9be83c5eaf0d4` |
| `PC01_H01_14.xls` | https://censusindia.gov.in/nada/index.php/catalog/17352/download/20484/PC01_H01_14.xls | `0cfb5c848ee1a2bc55eb955df75ccf0a07f2136859b0ade5cc18a4c7d97f59f0` |
| `PC01_H01_15.xls` | https://censusindia.gov.in/nada/index.php/catalog/17353/download/20485/PC01_H01_15.xls | `0fffb114bd9db0f7a765e940e921b4c1b94656f94503132c5586d23fb843866e` |
| `PC01_H01_16.xls` | https://censusindia.gov.in/nada/index.php/catalog/17354/download/20486/PC01_H01_16.xls | `6cb810f1269eb76b4c9ef9ebca26bfd76a3a15ff4b9f638d79d262103b72b473` |
| `PC01_H01_17.xls` | https://censusindia.gov.in/nada/index.php/catalog/17355/download/20487/PC01_H01_17.xls | `ff8ea87aa75ac57a80fcd822f8f4c664d1b60e4d97a30d8fb7715d94c6976ac9` |
| `PC01_H01_18.xls` | https://censusindia.gov.in/nada/index.php/catalog/17356/download/20488/PC01_H01_18.xls | `f32caef0e3c2cd6562a7b4a2aaa8668ed078dccfbbc1ac40950d66e7491cadf4` |
| `PC01_H01_19.xls` | https://censusindia.gov.in/nada/index.php/catalog/17357/download/20489/PC01_H01_19.xls | `9cb9e6a13ef1e58984f37afc200dbe5d8ff1eed7848f99d79399be40f5d87c9a` |
| `PC01_H01_20.xls` | https://censusindia.gov.in/nada/index.php/catalog/17358/download/20490/PC01_H01_20.xls | `102e7839ee8bbd1601778bb5acb16c2751c34dccde77ba6cb5b281294b6ad932` |
| `PC01_H01_21.xls` | https://censusindia.gov.in/nada/index.php/catalog/17359/download/20491/PC01_H01_21.xls | `af7a0f4cab668edfce2ec29ae54313430aa9b05fbe2bad6dc57d71f29a0c12a1` |
| `PC01_H01_22.xls` | https://censusindia.gov.in/nada/index.php/catalog/17360/download/20492/PC01_H01_22.xls | `e6ed7ee176d8bbc2e7e49ac21a45db7bc96c72d9cb5e37f56c2ffed6ad54e96f` |
| `PC01_H01_23.xls` | https://censusindia.gov.in/nada/index.php/catalog/17361/download/20493/PC01_H01_23.xls | `d4cb6f3803bea74f69726815363dcc83ca4f4ecabe01012c660f677d3f0b27a9` |
| `PC01_H01_24.xls` | https://censusindia.gov.in/nada/index.php/catalog/17362/download/20494/PC01_H01_24.xls | `cf2057f65ec344164d956ad47bd7c79e9963ab3c5972200f6a7c3ad5928c6117` |
| `PC01_H01_25.xls` | https://censusindia.gov.in/nada/index.php/catalog/17363/download/20495/PC01_H01_25.xls | `5765c5a725559ed33f6a627c41e6c509601e4c62d2883d6612311abf59aa9982` |
| `PC01_H01_26.xls` | https://censusindia.gov.in/nada/index.php/catalog/17364/download/20496/PC01_H01_26.xls | `e35bc3b37b281e24a24d7f6bb14beb876eaf5b7a721b45db537a5ce70079c471` |
| `PC01_H01_27.xls` | https://censusindia.gov.in/nada/index.php/catalog/17365/download/20497/PC01_H01_27.xls | `b4bafad42ee2d01d89dd2b515e66399c626ff8293a51fffa1c75e3c72515a08e` |
| `PC01_H01_28.xls` | https://censusindia.gov.in/nada/index.php/catalog/17366/download/20498/PC01_H01_28.xls | `e4040a1ed60cd2cdb94273764ffc4ad0ffa4ec75471e67dd784b80fb9ef89d63` |
| `PC01_H01_29.xls` | https://censusindia.gov.in/nada/index.php/catalog/17367/download/20499/PC01_H01_29.xls | `214704ae3bf7c8e4a6c178d3bf50d4a1c24807029754ded075e3de84c56a4713` |
| `PC01_H01_30.xls` | https://censusindia.gov.in/nada/index.php/catalog/17368/download/20500/PC01_H01_30.xls | `01d657925cabca24ab00d05b075b5f6c5343761fb44dcb1bb4986139ed6171fb` |
| `PC01_H01_31.xls` | https://censusindia.gov.in/nada/index.php/catalog/17369/download/20501/PC01_H01_31.xls | `48915cacdad42dbf893cbc0904dad32a49135890433f2c5238f9c44daac990d0` |
| `PC01_H01_32.xls` | https://censusindia.gov.in/nada/index.php/catalog/17370/download/20502/PC01_H01_32.xls | `3c4a83936cb76014741c882d70c1e160366651dfacc4cd9ce1521fde0508c489` |
| `PC01_H01_33.xls` | https://censusindia.gov.in/nada/index.php/catalog/17371/download/20503/PC01_H01_33.xls | `86f11c0f26294e5a2e0086f7b76eccd22bb89b9a6825eaa36d868707109ec329` |
| `PC01_H01_34.xls` | https://censusindia.gov.in/nada/index.php/catalog/17372/download/20504/PC01_H01_34.xls | `0abeafa552b64fbca6967fc55901a448dcdb6e235ab09ddc19e331b2d85d9025` |
| `PC01_H01_35.xls` | https://censusindia.gov.in/nada/index.php/catalog/17373/download/20505/PC01_H01_35.xls | `48c112f132fad5797d6157fec6fcf708527994a0eeadc7da852af125caed6428` |

### National religion trend inputs

ORGI published all the files below. Read on 18 Nov 2026. Paths are under `raw/religion-culture/`.

| Release | Release date | Local path | URL | SHA-256 |
| --- | --- | --- | --- | --- |
| Census 1961, Religion, Paper 1 of 1963 | 1963 | `census-1961-paper/report.pdf` | https://censusindia.gov.in/nada/index.php/catalog/31326/download/34507/53027_1961_REL.pdf | `1865419bd2855286199ea1d7479269b2390ce4445ca945627b9b376d1b8a9850` |
| Census 1971, Religion, Series 1 | 1972 | `census-1971-religion/report.pdf` | https://censusindia.gov.in/nada/index.php/catalog/31626/download/34807/24477_1971_REI.pdf | `ae2f34771312e5b99542186d9a61e30001ffb97fdc08ed6b68228317a885ff63` |
| Census 1981, Household Population by Religion of Head of Household, Paper 3 of 1984 | 1984 | `census-1981-religion/report.pdf` | https://censusindia.gov.in/nada/index.php/catalog/30879/download/34060/26795_1981_HH.pdf | `64fc02ea663d8e3b42295b10b7b7d857476bc04c347d1370d69c41701c277b94` |
| Census 1991, Table C-9, Religion, India | 17 Nov 2021 (catalogue entry) | `census-1991-c09/table.xlsx` | https://censusindia.gov.in/nada/index.php/catalog/35737/download/39400/1991-C09T-0100.xlsx | `62c7d9070465ff07637b197176f6e5a3764483173376b2872762fa0fcb0041ba` |
| Census 1991, Religion, Paper 1 of 1995 | 1995 | `census-1991-paper/report.pdf` | https://censusindia.gov.in/nada/index.php/catalog/32995/download/36813/48848_1991_REL.pdf | `a1a356e8c09ada29c603904061c53a9dc434aa037a3a1590d24787d1536adba2` |
| Census 2001, Table C-01, India | 13 Feb 2021 (catalogue entry) | `census-2001-c01/table.xls` | https://censusindia.gov.in/nada/index.php/catalog/21462/download/24594/PC01_C01_00.xls | `b459efe12563a9a11650de36fa13570b619c9df4c136f07624593e59c745cc4e` |
| Census 2011, Table C-01, India | 21 Jan 2021 (catalogue entry) | `census-2011-c01/table.xls` | https://censusindia.gov.in/nada/index.php/catalog/11361/download/14474/DDW00C-01%20MDDS.XLS | `c3fee2bb235f4ef511d9aaeceaf5f8026b48908f813c6d1cc06413a6c8a0d9cd` |
| Census 1981, A Hand Book of Population Statistics (cross-check) | 1988 | `census-1981-handbook/report.pdf` | https://censusindia.gov.in/nada/index.php/catalog/28122/download/31304/49962_1981_POR.pdf | `fd173d4d7a1ce63a9e5cffd170ce275adbfc9af933e9527cba8e3111bae8ec15` |
| Census 2011, Drop-in-Article No. 4, Distribution of Population by Religions (cross-check) | 2011 | `orgi-drop-in-article-04/article.pdf` | https://censusindia.gov.in/nada/index.php/catalog/40443/download/44077/DROP_IN_ARTICLE-04.pdf | `6aecb0686fc3a8e5b393e449e0dfcabbc02e47cff811c8bbfb14e4b812afb8c9` |

## Gaps and cautions

- No official count of religion or language after Census 2011 exists. Census 2027 will collect both
  (items 9, 10 and 14 of the phase II household schedule). In most states the count and its revision
  round end on 5 Mar 2027.
- NFHS-5 (2019-21, IIPS for MoHFW) reports the religion of household heads. It is a sample survey, not a
  census. I could not reach it: rchiips.org failed the TLS certificate check and the HTTP path returned 404
  (same result as in research/india-sources.md). Not found.
- Boundaries: Census 2011 has 35 units. Telangana is inside undivided Andhra Pradesh, and Ladakh inside
  the former state of J&K. I did not split them from district rows. `dnh-dd` values are sums of the two
  2011 UTs, marked "Derived".
- Shares are derived from counts (2 decimals). Census published counts, not these exact percentages in
  the tables used.
- Language is mother tongue as reported, grouped by the Census into languages. It is not "languages
  spoken". Bilingual and trilingual counts are in Table C-17, which I did not process.
- Religion 2001 to 2011: the 2001 C-01 total excludes three Manipur sub-divisions. Uttarakhand
  (Uttaranchal), Odisha (Orissa) and Puducherry (Pondicherry) appear under older names in 2001.
- Religious organisations (checked 30 Nov 2026). No official table counts religious bodies by
  state. The MoSPI Economic Census 2013-14 codes activity at NIC 3 digits only (949 mixes religious,
  political and other membership bodies). The Seventh Economic Census was not published. The MoSPI
  non-profit institutions study (March 2012) counts 1,52,288 registered societies for religion, to
  March 2008, but only for India. FCRA (MHA) gives no dated count by nature, and its dashboard needs
  permission to reuse. Waqf properties by board (PIB, 3 Apr 2025) come from WAMSI, which the
  Ministry of Minority Affairs closed as unreliable (PIB, 9 Dec 2025). NGO Darpan has no public counts
  by sector. See `research/source-discovery.md`.
- Licence: no open licence is stated. The catalog pages say "Rights Reserved". Confirm reuse terms
  before publishing.

## Publisher check on 18 Nov 2026

The Census religion and language tables and the Census 2027 question notice all match their 17 Nov checksums. The ORGI catalogue shows no newer religion or mother-tongue counts.

| Release or file checked | Release date | URL | Fetched | SHA-256 |
| --- | --- | --- | --- | --- |
| ORGI Census 2027 catalogue search | Live list | https://censusindia.gov.in/nada/index.php/catalog/?sk=2027 | 18 Nov 2026 | `cc443d26b5f38ab98d7d9b9151b353fd7e3d8babb3cf899ae4d76f277222d2ad` |
| ORGI Census 2011 Table C-01, religion | Catalogue entry 21 Jan 2021 | https://censusindia.gov.in/nada/index.php/catalog/11361/download/14474/DDW00C-01%20MDDS.XLS | 18 Nov 2026 | `c3fee2bb235f4ef511d9aaeceaf5f8026b48908f813c6d1cc06413a6c8a0d9cd` |
| ORGI Census 2011 Table C-16, mother tongue | Catalogue entry 4 Jul 2022 | https://censusindia.gov.in/nada/index.php/catalog/10191/download/13303/DDW-C16-STMT-MDDS-0000.XLSX | 18 Nov 2026 | `b800cd544d7196c9bbc3c88ec1814138b8b7c8d4ccb7a5a2263a84e4bbf28f83` |
