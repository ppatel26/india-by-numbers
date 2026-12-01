"""Build places-of-worship-by-state-2001-2011.csv from Census Table H-01, 2001 and 2011.

Table H-01, "Census houses and the uses to which they are put", counts occupied census houses used
only as a place of worship, total, rural and urban. Census 2011 has one India and States file.
Census 2001 has one file per state and no India file, so the 2001 India row is our sum of the 35
state rows, marked Derived.

The rate per lakh people divides each total count by the population of the unit at the same census:
2011 from research/data/population/population-by-state-2011.csv (Table A-02), 2001 from Census 2001
Table C-01 (India and States), which the religion charts also use. Census 2001 tables leave out
three sub-divisions of Senapati district, Manipur. H-01 does not say whether it does too, so
Manipur has no 2001 rate.

Run from the repository root:
  pipeline/common/fetch.sh --raw raw/religion-culture \
    https://censusindia.gov.in/nada/index.php/catalog/9939/download/13051/DDW-HL0101-0000.xls DDW-HL0101-0000.xls
  pipeline/common/fetch.sh --raw raw/religion-culture/census-2001-c01 \
    https://censusindia.gov.in/nada/index.php/catalog/21462/download/24594/PC01_C01_00.xls table.xls
  # 2001 H-01: catalogue entries 17339 to 17373, one file per state code SS:
  #   .../catalog/<17338 + SS>/download/<20470 + SS>/PC01_H01_<SS>.xls into raw/religion-culture/census-h01-2001/
  uv run --with xlrd python -I pipeline/religion-culture/build_places_of_worship.py
Reads the downloaded files as data only.
"""
import argparse
import csv
import glob
import os
import re
import sys

import xlrd

ap = argparse.ArgumentParser()
ap.add_argument('--h01-2011', default='raw/religion-culture/DDW-HL0101-0000.xls')
ap.add_argument('--h01-2001', default='raw/religion-culture/census-h01-2001')
ap.add_argument('--c01-2001', default='raw/religion-culture/census-2001-c01/table.xls')
ap.add_argument('--population', default='research/data/population/population-by-state-2011.csv')
ap.add_argument('--geo', default='research/data/geography.csv')
ap.add_argument('--out', default='research/data/religion-culture/places-of-worship-by-state-2001-2011.csv')
args = ap.parse_args()

# Census state codes (the same in 2001 and 2011) to site slugs.
CODES = {
    '00': 'india', '01': 'jammu-kashmir', '02': 'himachal-pradesh', '03': 'punjab', '04': 'chandigarh',
    '05': 'uttarakhand', '06': 'haryana', '07': 'delhi', '08': 'rajasthan', '09': 'uttar-pradesh',
    '10': 'bihar', '11': 'sikkim', '12': 'arunachal-pradesh', '13': 'nagaland', '14': 'manipur',
    '15': 'mizoram', '16': 'tripura', '17': 'meghalaya', '18': 'assam', '19': 'west-bengal',
    '20': 'jharkhand', '21': 'odisha', '22': 'chhattisgarh', '23': 'madhya-pradesh', '24': 'gujarat',
    '25': 'dnh-dd', '26': 'dnh-dd', '27': 'maharashtra', '28': 'andhra-pradesh', '29': 'karnataka',
    '30': 'goa', '31': 'lakshadweep', '32': 'kerala', '33': 'tamil-nadu', '34': 'puducherry',
    '35': 'andaman-nicobar',
}
NOTES = {
    'andhra-pradesh': 'Census unit: undivided Andhra Pradesh, includes present-day Telangana',
    'jammu-kashmir': 'Census unit: former state of Jammu and Kashmir, includes present-day Ladakh',
    'telangana': 'Not a separate unit in Census 2001 or 2011 tables; counted in andhra-pradesh',
    'ladakh': 'Not a separate unit in Census 2001 or 2011 tables; counted in jammu-kashmir',
    'dnh-dd': 'Derived: sum of Dadra and Nagar Haveli and Daman and Diu as published',
}
NOTE_INDIA_2001 = 'Derived: sum of the 35 state rows of the 2001 H-01 state files; ORGI publishes no India row'
NOTE_MANIPUR_2001 = ('No rate: Census 2001 population tables leave out Mao-Maram, Paomata and Purul sub-divisions '
                     'of Senapati district; H-01 does not state its coverage')
NOTE_RATE = {
    '2011': 'Per lakh people derived: count / Census 2011 population (Table A-02) x 100,000',
    '2001': 'Per lakh people derived: count / Census 2001 population (Table C-01) x 100,000',
}
RESIDENCE = ('Total', 'Rural', 'Urban')


def fail(msg: str) -> None:
    sys.exit(msg)


def header_is_worship(sheet, rows, col) -> None:
    text = ' '.join(str(sheet.cell_value(r, col)) for r in rows).replace('\n', ' ')
    if not re.sub(r'\s+', ' ', text).strip().startswith('Place of'):
        fail(f'{sheet.name}: column {col} is {text!r}, not Place of worship')


def add(counts, names, code, area, tru, houses, worship) -> None:
    slug = CODES[code]
    pair = counts.setdefault(slug, {}).setdefault(tru, [0, 0])
    pair[0] += houses
    pair[1] += worship
    if tru == 'Total':
        names.setdefault(slug, []).append(re.sub(r'^(STATE|State) - ', '', area).strip())


def check(year, counts, india_published: bool) -> None:
    for slug, by in counts.items():
        if [by['Total'][i] for i in (0, 1)] != [by['Rural'][i] + by['Urban'][i] for i in (0, 1)]:
            fail(f'H-01 {year} {slug}: Total is not Rural plus Urban')
    units = [s for s in counts if s != 'india']
    if len(units) != 34:
        fail(f'H-01 {year}: {len(units)} units, expected 34')
    if india_published:
        for tru in RESIDENCE:
            for i in (0, 1):
                if sum(counts[s][tru][i] for s in units) != counts['india'][tru][i]:
                    fail(f'H-01 {year} {tru}: units do not sum to India')


# ---------- 2011: India and States in one file ----------
# Columns (0-based): 1 state code, 5 area, 6 Total/Rural/Urban, 7 census houses, 8 vacant,
# 9 occupied, 10-18 the nine uses (17 Place of worship), 19 locked.
sheet = xlrd.open_workbook(args.h01_2011).sheet_by_index(0)
header_is_worship(sheet, [2], 17)
c11: dict = {}
n11: dict = {}
for i in range(sheet.nrows):
    v = sheet.row_values(i)
    if v[0] != 'HL0101':
        continue
    houses, vacant, occupied, locked = (int(v[c]) for c in (7, 8, 9, 19))
    uses = [int(v[c]) for c in range(10, 19)]
    if houses != vacant + occupied or occupied != sum(uses) + locked:
        fail(f'H-01 2011 row {i} ({v[5]}, {v[6]}) does not add up')
    add(c11, n11, v[1], v[5], v[6], houses, int(v[17]))
check('2011', c11, india_published=True)

# ---------- 2001: one file per state; state rows have district 00 and tehsil 0000 ----------
# Columns: 1 state code, 4 area, 5 Total/Rural/Urban, 6 census houses, 7 vacant, 8 occupied,
# 9-17 the nine uses (16 Place of worship). No locked column.
c01: dict = {}
n01: dict = {}
files = sorted(glob.glob(os.path.join(args.h01_2001, 'PC01_H01_*.xls')))
if len(files) != 35:
    fail(f'H-01 2001: {len(files)} state files, expected 35')
for path in files:
    sheet = xlrd.open_workbook(path).sheet_by_index(0)
    header_is_worship(sheet, [2, 3], 16)
    found = 0
    for i in range(sheet.nrows):
        v = sheet.row_values(i)
        if v[0] != 'H0101' or str(v[2]).strip('0') or str(v[3]).strip('0'):
            continue
        houses, vacant, occupied = (int(v[c]) for c in (6, 7, 8))
        uses = [int(v[c]) for c in range(9, 18)]
        if houses != vacant + occupied or occupied != sum(uses):
            fail(f'H-01 2001 {os.path.basename(path)} row {i} does not add up')
        add(c01, n01, v[1], re.sub(r'\s+\d+$', '', v[4]), v[5].strip(), houses, int(v[16]))
        found += 1
    if found != 3:
        fail(f'H-01 2001 {os.path.basename(path)}: {found} state rows, expected 3')
check('2001', c01, india_published=False)
c01['india'] = {tru: [sum(c01[s][tru][i] for s in c01) for i in (0, 1)] for tru in RESIDENCE}
n01['india'] = ['']

# ---------- Populations ----------
pop = {'2011': {}, '2001': {}}
with open(args.population, newline='') as f:
    for r in csv.DictReader(f):
        if r['period'] == '2011' and r['series'] == 'population' and r['value']:
            pop['2011'][r['geography']] = int(r['value'])
# Census 2001 C-01: col 1 state code, 6 Total/Rural/Urban, 7 all persons.
sheet = xlrd.open_workbook(args.c01_2001).sheet_by_index(0)
if str(sheet.cell_value(2, 7)).strip() != 'Total':
    fail('C-01 2001: column 7 is not Total')
for i in range(7, sheet.nrows):
    v = sheet.row_values(i)
    if str(v[6]).strip() == 'Total' and str(v[1]).strip() in CODES:
        slug = CODES[str(v[1]).strip()]
        pop['2001'][slug] = pop['2001'].get(slug, 0) + int(v[7])
if pop['2001'].get('india') != 1028610328 or len(pop['2001']) != 35:
    fail(f'C-01 2001: unexpected India total or unit count: {pop["2001"].get("india")}, {len(pop["2001"])}')

# ---------- Write ----------
geo = {}
with open(args.geo) as f:
    for r in csv.DictReader(f):
        geo[r['slug']] = r['name']

rows = []
for year, counts, names in (('2001', c01, n01), ('2011', c11, n11)):
    for slug in ['india', *geo]:
        name = 'India' if slug == 'india' else geo[slug]
        unit_note = NOTE_INDIA_2001 if (slug, year) == ('india', '2001') else NOTES.get(slug, '')
        if slug not in counts:
            for tru in RESIDENCE:
                rows.append([slug, name, '', year, tru.lower(), '', 'census houses', '', '', '', unit_note])
            continue
        for tru in RESIDENCE:
            houses, worship = counts[slug][tru]
            population, rate, notes = '', '', [unit_note]
            if tru == 'Total':
                if (slug, year) == ('manipur', '2001'):
                    notes.append(NOTE_MANIPUR_2001)
                else:
                    population = pop[year][slug]
                    rate = f'{worship / population * 1e5:.2f}'
                    notes.append(NOTE_RATE[year])
            rows.append([slug, name, ' + '.join(names[slug]), year, tru.lower(), worship, 'census houses', houses,
                         population, rate, '. '.join(n for n in notes if n)])

os.makedirs(os.path.dirname(args.out), exist_ok=True)
with open(args.out, 'w', newline='') as f:
    w = csv.writer(f)
    w.writerow(['geography', 'name', 'name_as_published', 'period', 'residence', 'value', 'unit', 'census_houses',
                'population', 'per_lakh_people', 'note'])
    w.writerows(rows)
print('wrote', args.out, len(rows))
