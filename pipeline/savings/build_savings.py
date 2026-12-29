"""Build the national savings and credit tables. See research/data/savings/README.md."""

import argparse
import csv
import html
import io
import re
from decimal import Decimal
from pathlib import Path
from zipfile import ZipFile


YEARS = ('2022-23', '2023-24', '2024-25', '2025-26')
FLOWS = {
    'assets': 'I. Financial Assets',
    'liabilities': 'II. Financial Liabilities',
    'net-saving': 'Net Financial Assets (I-II)',
}
INSTRUMENTS = {
    'bank-deposits': '(a) Bank Deposits',
    'non-bank-deposits': '(b) Non-Bank Deposits',
    'life-insurance': '2. Life Insurance Funds',
    'provident-and-pension': '3. Provident and Pension Funds (including PPF)',
    'currency': '4. Currency',
    'mutual-funds': '(a) Mutual Funds',
    'equity': '(b) Equity',
    'small-savings': '6. Small Savings (excluding PPF)',
}
GDP = 'percent of GDP'
CRORE = 'Rs crore'


def check(ok, message):
    if not ok:
        raise ValueError(message)


def check_sum(total, parts, context):
    # Each printed number (including the total) can have rounded by half a tenth.
    difference = total - sum(parts)
    check(abs(difference) <= Decimal('0.05') * (len(parts) + 1),
          f'{context}: difference of {difference}')


def text(cell):
    return ' '.join(html.unescape(re.sub('<[^>]+>', ' ', cell)).split())


def rbi(raw):
    page = (raw / 'rbi-24647.html').read_text(encoding='utf-8')
    check('52 (a). Flow of Financial Assets and Liabilities of Households' in page,
          'Expected RBI Bulletin 52(a)')
    body = page.split('Date : Nov 25, 2026')[-1]
    check(body != page and 'Preliminary estimates for 2025-26 and revised estimates for 2024-25, 2023-24 and 2022-23' in text(body)
          and 'new base year 2022-23' in text(body), 'Check RBI date, status and base year')
    tables = body.split('(Amount in ₹ Crore)')[1:]
    check(len(tables) == len(YEARS), 'Expected four RBI year tables')
    labels = {label: key for key, label in (FLOWS | INSTRUMENTS).items()}
    labels['1. Total Deposits (a+b)'] = 'deposits'
    labels['5. Investments'] = 'investments'
    flows, instruments = [], []
    for year, table in zip(YEARS, tables):
        rows = [[text(c) for c in re.findall(r'<td[^>]*>(.*?)</td>', row, re.S)]
                for row in re.findall(r'<tr[^>]*>(.*?)</tr>', table.split('</table>')[0], re.S)]
        check(rows[:2] == [['Item', year], ['Q1', 'Q2', 'Q3', 'Q4', 'Annual']],
              f'{year}: unexpected columns')
        values = {}
        for i, row in enumerate(rows):
            if not row or row[0] not in labels:
                continue
            key = labels[row[0]]
            check(key not in values and len(row) == 6, f'{year}: duplicate or short {key}')
            values[key] = list(map(Decimal, row[1:]))
            check_sum(values[key][-1], values[key][:4], f'{year} {key} quarters')
            if key in FLOWS:
                pct = rows[i + 1]
                check(pct[0] == 'Per cent of GDP' and len(pct) == 6, f'{year}: {key} GDP row')
                values[key + '-gdp'] = list(map(Decimal, pct[1:]))

        for i, period in enumerate(('Q1', 'Q2', 'Q3', 'Q4', 'Annual')):
            v = {key: series[i] for key, series in values.items()}
            context = f'{year} {period}'
            for suffix in ('', '-gdp'):
                check_sum(v['assets' + suffix], [v['net-saving' + suffix], v['liabilities' + suffix]],
                          context + ' net saving' + suffix)
            check_sum(v['deposits'], [v['bank-deposits'], v['non-bank-deposits']], context + ' deposits')
            check_sum(v['assets'], [v[k] for k in ('deposits', 'life-insurance', 'provident-and-pension',
                                                    'currency', 'investments', 'small-savings')], context + ' assets')

        # Retain the annual column, not the sum of rounded quarters.
        annual = {key: series[-1] for key, series in values.items()}
        status = 'preliminary' if year == '2025-26' else 'revised'
        for key in FLOWS:
            flows.append(('india', year, key, annual[key], CRORE, status))
            flows.append(('india', year, key, annual[key + '-gdp'], GDP, status))
        for key in INSTRUMENTS:
            instruments.append(('india', year, key, annual[key], CRORE, status, ''))
        other = annual['investments'] - annual['mutual-funds'] - annual['equity']
        instruments.append(('india', year, 'other-investments', other, CRORE, status, 'derived'))
    return flows, instruments


def bis(raw):
    codes = {f'Q:IN:{sector}:A:M:770:A': sector for sector in 'HNP'}
    quarters = [f'{year}-Q{quarter}' for year in range(2011, 2027) for quarter in range(1, 5)
                if (2011, 4) <= (year, quarter) <= (2026, 2)]
    data = {}
    with ZipFile(raw / 'WS_TC_csv_col.zip') as archive, archive.open('WS_TC_csv_col.csv') as source:
        reader = csv.DictReader(io.TextIOWrapper(source, encoding='utf-8-sig'))
        headers = reader.fieldnames
        check(headers[headers.index(quarters[0]):] == quarters, 'Check BIS release and quarter coverage')
        for row in reader:
            if row['Series'] not in codes:
                continue
            sector = codes[row['Series']]
            check(sector not in data and row['Unit type'] == 'Percentage of GDP'
                  and row['Adjustment'] == 'Adjusted for breaks' and row['TC_BORROWERS'] == sector,
                  f'Check BIS series {sector}')
            data[sector] = row

    debt = []
    for quarter in quarters:
        h, n, total = (Decimal(data[k][quarter]) for k in 'HNP')
        check_sum(total, [h, n], quarter + ' private non-financial debt')
        debt.append(('india', quarter, 'households', h, GDP, 'published'))
        debt.append(('india', quarter, 'non-financial-companies', n, GDP, 'published'))
        debt.append(('india', quarter, 'gap', n - h, 'percentage points', 'derived'))
    return debt


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--raw', type=Path, default=Path('raw/savings'))
    parser.add_argument('--out', type=Path, default=Path('research/data/savings'))
    args = parser.parse_args()
    flows, instruments = rbi(args.raw)
    debt = bis(args.raw)
    args.out.mkdir(parents=True, exist_ok=True)
    for name, dimensions, rows in (
        ('household-financial-flows', 'measure,value,unit,status', flows),
        ('household-investments', 'instrument,value,unit,status,derived', instruments),
        ('private-debt-quarterly', 'sector,value,unit,status', debt),
    ):
        path = args.out / (name + '.csv')
        with path.open('w', encoding='utf-8', newline='') as out:
            writer = csv.writer(out, lineterminator='\n')
            writer.writerow(['geography', 'period', *dimensions.split(',')])
            writer.writerows(rows)
        print(f'{path}: {len(rows)} rows')


if __name__ == '__main__':
    main()
