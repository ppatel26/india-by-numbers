"""Build the pilgrimage CSVs: Vaishno Devi, Amarnath and Haj pilgrims by year.

- vaishno-devi-pilgrims-1986-2023.csv: Shri Mata Vaishno Devi Shrine Board, Administrative Report
  2023-24, section 6.1 "No. of Pilgrims", calendar years 1986 to 2023 (text from extract_text.sh).
- amarnath-yatris-1963-2024.csv: J&K Directorate of Economics and Statistics, Digest of Statistics
  2024-25, Table 27.03, Amarnath column, in lakh (text from extract_text.sh).
- haj-pilgrims-1990-2026.csv: Haj Committee of India, "Previous Record" page (saved HTML), quota and
  pilgrims proceeded by Haj. The page is live and undated, so every row is a Snapshot.

Run from the repository root:
  pipeline/religion-culture/extract_text.sh
  uv run --with beautifulsoup4 python -I pipeline/religion-culture/build_pilgrims.py
Reads the downloaded files as data only.
"""
import argparse
import csv
import os
import re
import sys

from bs4 import BeautifulSoup

ap = argparse.ArgumentParser()
ap.add_argument('--raw', default='raw/religion-culture')
ap.add_argument('--work', default='work/religion-culture')
ap.add_argument('--out', default='research/data/religion-culture')
# Fetch time of the saved Haj page, in IST, from raw/religion-culture/hajcommittee/_log.tsv (17:04 UTC).
ap.add_argument('--haj-fetched', default='2026-11-30 22:34 IST')
args = ap.parse_args()


def fail(msg: str) -> None:
    sys.exit(msg)


def write(name: str, header: list[str], rows: list[list]) -> None:
    path = os.path.join(args.out, name)
    with open(path, 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(rows)
    print('wrote', path, len(rows))


def count(s: str) -> int:
    return int(s.replace(',', ''))


# ---------- Vaishno Devi: section 6.1 of the 2023-24 report ----------
text = open(os.path.join(args.work, 'smvdsb-2023-24.txt'), encoding='utf-8').read()
start = text.find('No. of Pilgrims')
if start < 0:
    fail('SMVDSB: no "No. of Pilgrims" table')
# Rows read "S. No.  Year  Count" and run over a page break; stop at the first year after 2023.
vaishno = []
for sno, year, value in re.findall(r'^\s*(\d{1,2})\s+(\d{4})\s+([\d,]+)\s*$', text[start:start + 6000], re.M):
    vaishno.append((int(sno), year, count(value)))
if [s for s, _, _ in vaishno] != list(range(1, 39)) or [y for _, y, _ in vaishno] != [str(y) for y in range(1986, 2024)]:
    fail(f'SMVDSB: expected rows 1 to 38 for 1986 to 2023, got {[(s, y) for s, y, _ in vaishno]}')
NOTE_2020 = 'Yatra suspended from 18 March to 16 August 2020 (COVID-19), as the report states'
write('vaishno-devi-pilgrims-1986-2023.csv', ['geography', 'period', 'shrine', 'value', 'unit', 'note'],
      [['india', y, 'Vaishno Devi', v, 'pilgrims', NOTE_2020 if y == '2020' else 'Calendar year'] for _, y, v in vaishno])

# ---------- Amarnath: Digest of Statistics 2024-25, Table 27.03 ----------
text = open(os.path.join(args.work, 'jk-digest-2024-25.txt'), encoding='utf-8').read()
start = text.find('Yatries coming to Shri Vaishno Devi Ji and Shri Amarnath Ji holy caves')
end = text.find('Table No. 27.04', start)
if start < 0 or end < 0:
    fail('J&K Digest: Table 27.03 not found')
table = text[start:end]
if 'Amar Nath Ji Holy Cave' not in table or 'Yatries in lakh numbers' not in table:
    fail('J&K Digest: Table 27.03 columns changed')
amarnath = []
for sno, period, value in re.findall(r'^\s*(\d{1,2})\s+(\d{4}(?:-\d{2})?)\s+(NA|[\d.]+(?: \(\d{4}\))?)\s+[\d.]+\s*$', table, re.M):
    amarnath.append((int(sno), period, value))
if [s for s, _, _ in amarnath] != list(range(1, 42)) or amarnath[-1][1] != '2024':
    fail(f'J&K Digest: expected rows 1 to 41 ending 2024, got {[(s, p) for s, p, _ in amarnath]}')
rows = []
for _, period, value in amarnath:
    if value == 'NA':
        continue
    m = re.match(r'([\d.]+) \((\d{4})\)', value)
    if m:
        # The 1960-61 row prints "0.04 (1963)": the count is for 1963.
        rows.append(['india', m.group(2), 'Amarnath', m.group(1), 'lakh yatris', f'Printed in the {period} row as "{value}"'])
    elif period in ('2020', '2021'):
        rows.append(['india', period, 'Amarnath', '', 'lakh yatris',
                     'Yatra not held: the table prints 0 and notes the yatra was not allowed in 2020 and 2021 (COVID-19)'])
    else:
        rows.append(['india', period, 'Amarnath', value, 'lakh yatris', 'Calendar year'])
write('amarnath-yatris-1963-2024.csv', ['geography', 'period', 'shrine', 'value', 'unit', 'note'], rows)

# ---------- Haj: Haj Committee of India, "Previous Record" ----------
soup = BeautifulSoup(open(os.path.join(args.raw, 'hajcommittee', 'previous-record.html'), encoding='utf-8', errors='replace').read(), 'html.parser')
table = soup.find_all('table')[0]
cells = [[c.get_text(' ', strip=True) for c in r.find_all(['td', 'th'])] for r in table.find_all('tr')]
if cells[0] != ['HAJ', 'ORIGINAL QUOTA', 'PILGRIMS PROCEEDED']:
    fail(f'Haj: header changed: {cells[0]}')
SNAPSHOT = f'Snapshot: Haj Committee of India page, fetched {args.haj_fetched}; the page gives no date'
rows = []
for r in cells[2:]:
    haj = r[0]
    m = re.fullmatch(r'(\d{4})(?: – (I|II))?', haj)
    if not m:
        fail(f'Haj: unknown year {haj!r}')
    year, season = m.group(1), m.group(2) or ''
    quota = r[3] if r[3] not in ('–', '') else ''
    if len(r) == 5:
        # 2020 and 2021: one cell says the Haj was cancelled.
        if 'CANCELLED' not in r[4]:
            fail(f'Haj {haj}: unexpected row {r}')
        rows.append(['india', year, haj, season, quota, '', 'pilgrims', 'Haj cancelled (COVID-19), as the page states. ' + SNAPSHOT])
        continue
    rows.append(['india', year, haj, season, quota, r[6], 'pilgrims', SNAPSHOT])


def add_up(expr: str) -> int:
    """'125025+14975' -> 140000; '140020 - 300' -> 139720."""
    total, sign = 0, 1
    for tok in re.findall(r'\d+|[+-]', expr):
        if tok in '+-':
            sign = 1 if tok == '+' else -1
        else:
            total += sign * int(tok)
    return total


for r in cells[2:]:
    if len(r) == 7:
        for parts, total in ((r[2], r[3]), (r[5], r[6])):
            if re.search(r'\d\s*[+-]\s*\d', parts) and add_up(parts) != int(total):
                fail(f'Haj {r[0]}: {parts} does not add to {total}')
        if r[1] and r[1] != 'CLOSED' and int(r[1]) + int(r[2]) != int(r[3]):
            fail(f'Haj {r[0]}: ship and air quota do not add up')
        if r[4] and r[4] != 'CLOSED' and int(r[4]) + int(r[5]) != int(r[6]):
            fail(f'Haj {r[0]}: ship and air pilgrims do not add up')
if [r[1] for r in rows][:1] != ['1990'] or rows[-1][1] < '2026' or len(rows) != 38:
    fail(f'Haj: expected 38 rows from 1990, got {len(rows)}')
write('haj-pilgrims-1990-2026.csv', ['geography', 'period', 'haj', 'season', 'quota', 'value', 'unit', 'note'], rows)
