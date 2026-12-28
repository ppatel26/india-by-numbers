"""Build the AI story from publisher downloads. See research/data/ai-in-india/README.md."""
import argparse
import csv
import json
import re
from decimal import Decimal
from html import unescape
from io import BytesIO
from pathlib import Path
from statistics import median
from zipfile import ZipFile

import pymupdf
from openpyxl import load_workbook

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--raw', type=Path, default=Path('raw/ai-in-india'))
parser.add_argument('--out', type=Path, default=Path('research/data/ai-in-india'))
args = parser.parse_args()


tags = ['ai-agents', 'llm', 'machine-learning', 'automation', 'generative-ai', 'nlp',
        'computer-vision', 'rag', 'pytorch', 'tensorflow', 'deep-learning', 'langchain',
        'ollama', 'mcp', 'transformers', 'chatbot', 'docker']
tools = ['claude-code', 'cursor', 'copilot', 'codex', 'gemini-cli']
languages = ['Python', 'Jupyter Notebook', 'JavaScript', 'TypeScript', 'C++', 'Rust']


def quarterly(file):
    counts = {}
    grouped = file in ('topics', 'languages')
    with (args.raw / f'{file}.csv').open(encoding='utf-8') as f:
        for r in csv.DictReader(f):
            group = r[file[:-1]] if grouped else file
            if r['iso2_code'] not in ('IN', 'US'):
                continue
            key = (group, r['iso2_code'], f"{r['year']}-Q{r['quarter']}")
            if key in counts:
                raise ValueError(f'Duplicate GitHub observation: {key}')
            counts[key] = int(r['num_pushers' if grouped else file])
    return counts


quarters = [f'{year}-Q{q}' for year in range(2020, 2027) for q in range(1, 3 if year == 2026 else 5)]


def contributors(file, groups):
    counts = quarterly(file)
    for group in groups:
        for code, country in [('IN', 'india'), ('US', 'US')]:
            for period in quarters:
                # A suppressed count is unknown, never zero. Require the common comparison window.
                start = '2020-Q1' if file == 'languages' else '2026-Q2' if group in tools else '2025-Q2'
                if period < start and (group, code, period) not in counts:
                    continue
                yield country, period, counts[group, code, period], 'developers', group


def benchmark(window):
    counts = quarterly('topics')
    # Require both countries throughout so the median cannot shift with tag coverage.
    complete = {tag for tag, _, _ in counts}
    complete = {tag for tag in complete if all((tag, code, q) in counts for code in ('IN', 'US') for q in window)}
    selected = complete.intersection(tags)
    if len(selected) != (8 if window == quarters else len(tags)):
        raise ValueError('Check continuous coverage of selected GitHub tags')
    for name, group in [('Selected', selected), ('Other', complete.difference(tags))]:
        for q in window:
            ratio = median(100 * counts[tag, 'IN', q] / counts[tag, 'US', q] for tag in group)
            yield 'india', q, f'{ratio:.1f}', 'contributors per 100 in the US', name, len(group)


def platform():
    for file in ['developers', 'repositories', 'organizations', 'git_pushes']:
        counts = quarterly(file)
        for period in quarters:
            india, us = (counts[file, code, period] for code in ['IN', 'US'])
            yield 'india', period, f'{100 * india / us:.1f}', 'per 100 in the US', file, india, us


def diffusion():
    countries = ['India', 'Bangladesh', 'Pakistan', 'Nepal', 'Sri Lanka', 'China', 'Indonesia', 'United States']
    with (args.raw / 'AI_Diffusion_Q22026_Update.csv').open(encoding='mac_roman') as f:
        rows = list(csv.DictReader(f))
    names = {r['Economy'] for r in rows}
    if len(names) != len(rows) or len(names) != 147 or not names.issuperset(countries):
        raise ValueError('Check economy coverage before updating the median')
    for q in [1, 2]:
        values = []
        for r in rows:
            value = r[f'Q{q} 2026 AI Diffusion']
            if not re.fullmatch(r'\d+(\.\d+)?%', value):
                raise ValueError(f'Expected a percentage, got {value}')
            values.append(Decimal(value[:-1]))
            if r['Economy'] in countries:
                yield r['Economy'], f'2026-Q{q}', value[:-1], '% of working-age population', 'Modelled estimate'
        yield 'Median', f'2026-Q{q}', median(values), '% of working-age population', 'Modelled estimate'


def by_year(file):
    data = json.loads((args.raw / file).read_text())
    return {int(r['key']): r['count'] for r in data['group_by']}


def publications(files, start=2010):
    for file in files:
        counts = by_year(f'{file}.json')
        for year in range(start, 2026):
            yield 'india', year, counts[year], 'works', file


def access():
    total = by_year('ai.json')
    for _, year, n, _, group in publications(['oa', 'intl']):
        if not 0 <= n <= total[year]:
            raise ValueError(f'Check {group} coverage in {year}')
        yield 'india', year, f'{100 * n / total[year]:.2f}', '% of India-affiliated AI works', group, n, total[year]


def hub():
    for group in ['models-ai4bharat', 'datasets-ai4bharat', 'models-sarvamai']:
        repos = json.loads((args.raw / f'{group}.json').read_text())
        if len(repos) >= 1000 or len({r['id'] for r in repos}) != len(repos):
            raise ValueError(f'Check pagination and duplicates for {group}')
        for period in quarters[8:] + ['2026-Q3']:
            year, q = map(int, period.split('-Q'))
            end = f'{year}-{q * 3:02}'
            n = sum(r['createdAt'][:7] <= end for r in repos)
            yield 'india', period, n, 'public repositories', group


def staff_changes():
    with (args.raw / 'by_firm.csv').open() as f:
        staff = {(r['company'], r['fy']): int(r['headcount']) for r in csv.DictReader(f)}
    for company in ['TCS', 'Infosys', 'HCLTech', 'Wipro', 'TechM']:
        for end in range(21, 27):
            previous, current = (staff[company, f'FY{y}'] for y in [end - 1, end])
            yield 'world', f'20{end - 1}-{end}', current - previous, 'change in employees', company, previous, current


def research():
    ai, total = by_year('ai.json'), by_year('all.json')
    # The current publication year is incomplete. OpenAlex also lists future issues.
    for year in range(2010, 2026):
        if not 0 <= ai[year] <= total[year]:
            raise ValueError(f'Inconsistent OpenAlex counts for {year}')
        share = Decimal(100 * ai[year]) / total[year]
        yield 'india', year, f'{share:.2f}', '% of India-affiliated works', ai[year], total[year]


def world_share():
    for field, india, world in [('AI', 'ai.json', 'known-global.json'), ('All fields', 'all.json', 'known-world.json')]:
        local, total = by_year(india), by_year(world)
        for year in range(2010, 2026):
            if not 0 <= local[year] <= total[year]:
                raise ValueError(f'Inconsistent {field} counts for {year}')
            share = Decimal(100 * local[year]) / total[year]
            yield 'india', year, f'{share:.2f}', '% of works with a known country', field, local[year], total[year]


def wikipedia():
    for lang, name in [('hi', 'Hindi'), ('mr', 'Marathi'), ('ta', 'Tamil'), ('en', 'English')]:
        for i in range(59):
            year, month = str(2022 + i // 12), f'{i % 12 + 1:02}'
            path = args.raw / 'wiki' / f'{lang}-{year}-{month}.json'
            item, = json.loads(path.read_text())['items']
            if (item['project'], item['access'], item['year'], item['month']) != (f'{lang}.wikipedia', 'all-access', year, month):
                raise ValueError(f'Unexpected Wikimedia response: {path}')
            views, = [c['views_ceil'] for c in item['countries'] if c['country'] == 'IN']
            period = f'{year}-{month}'
            note = 'Wikimedia changed its bot filters this month.' if period in ('2025-03', '2026-06') else ''
            yield 'india', period, views, 'pageviews', name, note, 'Method break' if note else ''


def firms():
    book = load_workbook(args.raw / 'wb-fig2-4.xlsx', data_only=True)
    for panel, label in [('A', 'Uses any AI'), ('B', 'Pay for AI')]:
        sheet = book[f'2.4.{panel}']
        if sheet['S3'].value != label:
            raise ValueError(f'Check World Bank figure 2.4.{panel}')
        for row in (4, 5):
            yield sheet[f'R{row}'].value, '2026', sheet[f'S{row}'].value, '% of covered firms', label, 'Survey estimate'


def policies():
    book = load_workbook(args.raw / 'wb-fig2-16.xlsx', data_only=True)
    for panel, country in [('A', 'India'), ('B', 'United States')]:
        sheet = book[f'2.16.{panel}']
        # The publisher ranks the same six policies in a different order in each country.
        for name, value in zip(sheet['R2:W2'][0], sheet['R3:W3'][0], strict=True):
            yield country, '2026', value.value, '% of covered firms', name.value.strip(), 'Survey estimate'


def it_growth():
    with (args.raw / 'by_firm.csv').open() as f:
        firms = list(csv.DictReader(f))
    with (args.raw / 'combined.csv').open() as f:
        totals = list(csv.DictReader(f))
    for column, label in [('headcount', 'Staff'), ('revenue_usd_m', 'Revenue')]:
        previous = None
        for year, row in zip(range(2020, 2027), totals, strict=True):
            members = [r for r in firms if r['fy'] == row['fy']]
            value = Decimal(row[column])
            if row['fy'] != f'FY{year % 100}' or sorted(r['company'] for r in members) != ['HCLTech', 'Infosys', 'TCS', 'TechM', 'Wipro']:
                raise ValueError(f'Check the company sample in {year}')
            if sum(Decimal(r[column]) for r in members) != value:
                raise ValueError(f'Check {column} total in {year}')
            if previous is not None:
                growth = 100 * (value / previous - 1)
                yield 'world', f'{year - 1}-{year % 100}', f'{growth:.2f}', '% change from previous year', label, previous, value
            previous = value


def plain(html):
    return ' '.join(unescape(re.sub('<[^>]+>', ' ', html)).split())


def pib_table(prid, header):
    html = (args.raw / f'pib-{prid}.html').read_text()
    for block in re.findall(r'<table\b.*?</table>', html, re.S | re.I):
        rows = [[plain(cell) for cell in re.findall(r'<t[dh]\b.*?</t[dh]>', row, re.S | re.I)]
                for row in re.findall(r'<tr\b.*?</tr>', block, re.S | re.I)]
        if rows and rows[0] == header:
            return rows[1:]
    raise ValueError(f'Check PIB release {prid}')


def compute():
    text = plain((args.raw / 'pib-2245069.html').read_text())
    match = re.search(r'Total (\d+) projects have been approved under the IndiaAI Mission. Out of these (.*?)\.', text)
    if not match:
        raise ValueError('Check the project breakdown in PIB 2245069')
    groups = re.findall(r'(\d+) projects are with ([^,]+)', match[2])
    if len(groups) != 6 or sum(int(n) for n, _ in groups) != int(match[1]):
        raise ValueError('Check IndiaAI project counts')
    for n, group in groups:
        yield 'india', '2026-03-25', n, 'approved projects', group


def outlay():
    lines = pib_table(2245233, ['Components', 'Total Expenditure (₹ Cr)'])
    label, total = lines.pop()
    if label != 'Total' or len(lines) != 8 or sum(Decimal(v) for _, v in lines) != Decimal(total.replace(',', '')):
        raise ValueError('Check the five-year plan against the published total')
    for name, value in lines:
        yield 'india', '2026-03-25', f'{Decimal(value):.2f}', '₹ crore', name


def support():
    teams = pib_table(2227612, ['SNo.', 'Name of Organization', 'Compute Support Worth (Cr)',
                                'Non-Compute Cost (Cr)', 'Total Cost (Cr)'])
    if len({r[1] for r in teams}) != len(teams) or len(teams) != 12:
        raise ValueError('Check the IndiaAI team list')
    for _, name, compute, other, total in teams:
        computing, remainder, combined = (Decimal(v.replace('₹', '').replace(',', '')) for v in (compute, other, total))
        if computing + remainder != combined:
            raise ValueError(f'Check the support for {name}')
        for kind, value in [('Computing', computing), ('Other', remainder)]:
            yield 'india', '2026-02-13', f'{value:.2f}', '₹ crore', name, kind


def claude():
    states = dict(item.split(':') for item in (
        'AP:andhra-pradesh AS:assam BR:bihar CG:chhattisgarh DL:delhi GA:goa GJ:gujarat HP:himachal-pradesh '
        'HR:haryana JH:jharkhand JK:jammu-kashmir KA:karnataka KL:kerala MH:maharashtra MN:manipur MP:madhya-pradesh '
        'OD:odisha PB:punjab RJ:rajasthan TN:tamil-nadu TS:telangana UK:uttarakhand UP:uttar-pradesh WB:west-bengal').split())
    countries = {'IND': 'India', 'USA': 'United States'}
    purposes, places, requests, automation = [], [], [], {}
    history = []
    with (args.raw / 'claude_ai.csv').open(encoding='utf-8') as f:
        # The release has 15 million rows. October is the first joint chat and Cowork sample.
        header = next(csv.reader([next(f)]))
        lines = (line for line in f if line.startswith(('2026-10-01,2026-11-01,IN', '2026-10-01,2026-11-01,USA,'))
                 or ('2024-06' <= line[:7] <= '2026-03' and line.startswith('IND,country,overall,', 22)))
        for row in csv.DictReader(lines, fieldnames=header):
            geo, metric = row['geo_id'], row['metric_id']
            period = row[header[0]][:7]
            if period != '2026-10':
                if metric.startswith('use_case_'):
                    history.append(('india', period, row['value'], '% of sample', metric[9:-4].title()))
                continue
            value = f"{Decimal(row['value']):.2f}"
            if row['category_name'] == 'overall':
                if geo.startswith('IN-') and metric == 'usage_pct':
                    places.append((states[geo[3:]], '2026-10', value, '% of Indian sample', geo))
                if geo in countries and metric.startswith('use_case_'):
                    purposes.append((countries[geo], '2026-10', value, '% of sample', metric[9:-4].title()))
            if geo in countries and row['category_name'] == 'request' and row['hierarchy_level'] == '2':
                name = row['node_name']
                if metric == 'pct':
                    requests.append((countries[geo], '2026-10', value, '% of sample', name))
                if geo == 'IND' and metric == 'collaboration_bucket_automation_pct':
                    automation[name] = value
    if len({p[0] for p in places}) != len(places) or len(places) != len(states):
        raise ValueError('Check published subregions')
    for country in countries.values():
        if sum(Decimal(p[2]) for p in purposes if p[0] == country) != 100:
            raise ValueError(f'Check purposes for {country}')
        if {p[4] for p in requests if p[0] == country} != set(automation) or len(automation) != 20:
            raise ValueError(f'Check major request groups for {country}')
    tasks = [('india', month, automation[name], '% of classified interactions', name, share)
             for country, month, share, _, name in requests if country == 'India' and Decimal(share) >= 5]
    if len(history) != 66 or len({(r[1], r[4]) for r in history}) != 66:
        raise ValueError('Check monthly purpose groups')
    return purposes, requests, places, tasks, history


def jobs():
    with ZipFile(args.raw / 'charts-2025.zip') as archive:
        book = load_workbook(BytesIO(archive.read('SADU-October-2025-Charts-Chapter-2.xlsx')), data_only=True)
    sheet = book['2.4C']
    if sheet['R7'].value != 'IND' or sum(c.value for c in sheet['S7:U7'][0]) != 100:
        raise ValueError('Check World Bank occupation groups')
    for heading, cell in zip(sheet['S2:U2'][0], sheet['S7:U7'][0], strict=True):
        yield 'india', '2023', cell.value, '% of jobs', heading.value.strip(), 'Modelled estimate'


def india_survey(figure, panels, end, unit):
    book = load_workbook(args.raw / f'wb-fig2-{figure}.xlsx', data_only=True)
    for panel, group in panels.items():
        sheet = book[f'2.{figure}.{panel}']
        if sheet['R3'].value != 'India':
            raise ValueError(f'Check World Bank figure 2.{figure}.{panel}')
        for heading, cell in zip(sheet[f'S2:{end}2'][0], sheet[f'S3:{end}3'][0], strict=True):
            yield 'india', '2026-03/2026-04', cell.value, unit, ' '.join(heading.value.split()), group, 'Survey estimate'


def capacity():
    text = plain((args.raw / 'pib-2298108.html').read_text())
    match = re.search(r'installed capacity has grown from (\d+) MW in (\d{4}) to current capacity of about (\d+) MW', text)
    if not match or 'Rajya Sabha on 07.08.2026' not in text:
        raise ValueError('Check the installed capacity comparison in PIB 2298108')
    yield 'india', match[2], match[1], 'MW', 'reported'
    yield 'india', '2026-08', match[3], 'MW', 'approximate'


def electricity():
    with pymupdf.open(args.raw / 'iea.pdf') as doc:
        text = ' '.join((doc[56].get_text() + doc[57].get_text()).split())
    for country, pattern in [('India', r'around (\d+) TWh of consumption in India'),
                             ('China', r'approximately (\d+) TWh of electricity consumption, roughly equivalent'),
                             ('United States', r'around (\d+) TWh of electricity consumption in 2024 in the United States')]:
        yield country, '2024', re.search(pattern, text)[1], 'TWh', 'approximate', 'Modelled estimate'


def equipment():
    coverage, processing = [], []
    for year in range(2022, 2026):
        trade = {}
        for code in ['847150', '847170', '847950', '848620', '851762', '854231', '854232']:
            rows = json.loads((args.raw / 'trade' / f'{year}-{code}.json').read_bytes(), parse_float=Decimal)['data']
            if sorted(r['flowCode'] for r in rows) != ['M', 'X']:
                raise ValueError(f'Check trade flows for {year} {code}')
            for r in rows:
                key = (r['period'], r['cmdCode'], r['reporterCode'], r['partnerCode'], r['partner2Code'],
                       r['classificationCode'], r['customsCode'], r['motCode'])
                if key != (str(year), code, 699, 0, 0, 'H6', 'C00', 0) or r['primaryValue'] <= 0:
                    raise ValueError(f'Check India trade coverage: {key}')
                trade[code, r['flowCode']] = r['primaryValue']
            ratio = 100 * trade[code, 'X'] / trade[code, 'M']
            coverage.append(('india', year, f'{ratio:.2f}', 'US$ exported per US$100 imported', code))
        for flow in ['M', 'X']:
            ratio = 100 * trade['847150', flow] / trade['851762', flow]
            processing.append(('india', year, f'{ratio:.2f}', 'US$ of processing units per US$100 of network equipment', flow))
    return coverage, processing


coverage, processing = equipment()
purposes, requests, places, tasks, history = claude()


datasets = {
    'github': (['geography', 'period', 'value', 'unit', 'tag'], list(contributors('topics', tags + tools))),
    'benchmark': (['geography', 'period', 'value', 'unit', 'group', 'tags'], list(benchmark(quarters[-5:]))),
    'long-benchmark': (['geography', 'period', 'value', 'unit', 'group', 'tags'], list(benchmark(quarters))),
    'languages': (['geography', 'period', 'value', 'unit', 'language'], list(contributors('languages', languages))),
    'platform': (['geography', 'period', 'value', 'unit', 'measure', 'india', 'us'], list(platform())),
    'fields': (['geography', 'period', 'value', 'unit', 'field'], list(publications(['ai', 'vision', 'hardware', 'control', 'cs', 'math', 'neuro']))),
    'titles': (['geography', 'period', 'value', 'unit', 'query'], list(publications(['titles-llm', 'titles-rl', 'titles-speech', 'titles-quantum', 'titles-robotics'], 2021))),
    'access': (['geography', 'period', 'value', 'unit', 'group', 'works', 'ai_works'], list(access())),
    'hub': (['geography', 'period', 'value', 'unit', 'group'], list(hub())),
    'staff': (['geography', 'period', 'value', 'unit', 'company', 'previous', 'current'], list(staff_changes())),
    'use': (['country', 'period', 'value', 'unit', 'status'], list(diffusion())),
    'research': (['geography', 'period', 'value', 'unit', 'ai_works', 'all_works'], list(research())),
    'compute': (['geography', 'period', 'value', 'unit', 'group'], list(compute())),
    'outlay': (['geography', 'period', 'value', 'unit', 'component'], list(outlay())),
    'support': (['geography', 'period', 'value', 'unit', 'team', 'kind'], list(support())),
    'claude-purpose': (['country', 'period', 'value', 'unit', 'purpose'], purposes),
    'claude-history': (['geography', 'period', 'value', 'unit', 'purpose'], history),
    'claude-requests': (['country', 'period', 'value', 'unit', 'request'], requests),
    'claude-states': (['geography', 'period', 'value', 'unit', 'code'], places),
    'claude-automation': (['geography', 'period', 'value', 'unit', 'request', 'request_share'], tasks),
    'exposure': (['geography', 'period', 'value', 'unit', 'group', 'status'], list(jobs())),
    'barriers': (['geography', 'period', 'value', 'unit', 'barrier', 'group', 'status'],
                 list(india_survey(7, {'A': 'Non-users', 'B': 'Users'}, 'Y', '% of establishments in group'))),
    'expectations': (['geography', 'period', 'value', 'unit', 'sector', 'group', 'status'],
                     list(india_survey(6, {'A': 'Fast minus slow'}, 'U', 'percentage points'))),
    'capacity': (['geography', 'period', 'value', 'unit', 'status'], list(capacity())),
    'electricity': (['country', 'period', 'value', 'unit', 'basis', 'status'], list(electricity())),
    'export-coverage': (['geography', 'period', 'value', 'unit', 'hs'], coverage),
    'processing': (['geography', 'period', 'value', 'unit', 'flow'], processing),
    'world-share': (['geography', 'period', 'value', 'unit', 'field', 'india_works', 'world_works'], list(world_share())),
    'wikipedia': (['geography', 'period', 'value', 'unit', 'edition', 'note', 'status'], list(wikipedia())),
    'firms': (['country', 'period', 'value', 'unit', 'measure', 'status'], list(firms())),
    'policies': (['country', 'period', 'value', 'unit', 'policy', 'status'], list(policies())),
    'it-growth': (['geography', 'period', 'value', 'unit', 'measure', 'previous', 'current'], list(it_growth())),
}
args.out.mkdir(parents=True, exist_ok=True)
for name, (header, rows) in datasets.items():
    with (args.out / f'{name}.csv').open('w', encoding='utf-8', newline='') as f:
        csv.writer(f, lineterminator='\n').writerows([header, *rows])
