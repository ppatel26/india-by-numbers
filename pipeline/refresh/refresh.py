"""Weekday data refresh: fetch the sources that have a machine-readable feed and merge new or revised rows
into their CSVs, then write a report for the data refresh pull request.

Usage, from the repository root:
  python3 -I pipeline/refresh/refresh.py --raw raw/refresh --report refresh-report.md --changed refresh-files.txt

Sources: FBIL USD/INR reference rate, MoSPI CPI (base 2024=100), IIP (base 2022-23), PLFS monthly bulletin and
quarterly GDP (base 2022-23). Each one rewrites only rows the publisher still serves: it adds new periods and
overwrites revised values, and never deletes a row. A source that fails (blocked, timed out, changed format)
is a line in the report, not a failed run. The report also lists the releases in release-calendar.csv that are
due, and the files the script does not update.

Every download is saved under --raw with its URL and sha256 in the report. Downloads are read only as data.
"""
import argparse
import csv
import hashlib
import io
import json
import re
import urllib.error
import urllib.parse
import urllib.request
from collections import defaultdict
from datetime import date, timedelta
from decimal import Decimal
from pathlib import Path

UA = "IndiaByNumbers/1.0 (+https://indiabynumbers.org/about/)"
DATA = Path("research/data")
MONTHS = {m: i for i, m in enumerate(["January", "February", "March", "April", "May", "June", "July", "August",
                                      "September", "October", "November", "December"], 1)}
FETCHED: list[tuple[str, str]] = []  # (url, sha256) of every download


class SourceError(Exception):
    pass


# ---------------------------------------------------------------- fetch

def get(url: str, raw: Path, name: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            body = r.read()
    except urllib.error.HTTPError as e:
        raise SourceError(f"{url}: HTTP {e.code}. The publisher refused the request.") from None
    except (urllib.error.URLError, TimeoutError) as e:
        raise SourceError(f"{url}: {e}") from None
    raw.mkdir(parents=True, exist_ok=True)
    (raw / name).write_bytes(body)
    FETCHED.append((url, hashlib.sha256(body).hexdigest()))
    return body


def get_json(url: str, raw: Path, name: str):
    body = get(url, raw, name)
    try:
        return json.loads(body, parse_float=Decimal)
    except ValueError:
        raise SourceError(f"{url}: the reply is not JSON (a challenge page?).") from None


def mospi(path: str, params: dict, raw: Path, name: str) -> list[dict]:
    """Every page of an eSankhyiki API query."""
    rows, page = [], 1
    while True:
        url = f"https://api.mospi.gov.in/api/{path}?" + urllib.parse.urlencode({**params, "limit": 100, "page": page})
        d = get_json(url, raw, f"{name}.p{page}.json")
        if not isinstance(d, dict):
            raise SourceError(f"{url}: unexpected reply")
        rows += d.get("data") or []
        pages = int((d.get("meta_data") or {}).get("totalPages", 1))
        if page >= pages:
            return rows
        if not d.get("data"):
            raise SourceError(f"{url}: page {page} of {pages} is empty")
        page += 1


def ym(year, month: str) -> str:
    return f"{int(year):04d}-{MONTHS[month]:02d}"


# ---------------------------------------------------------------- merge

class Change:
    """The rows a merge adds and revises. `text` is the new file, written only when the whole source succeeds."""

    def __init__(self, file: str):
        self.file, self.added, self.revised, self.notes = file, [], [], []
        self.rows: list[dict] = []
        self.text: str | None = None


def merge(file: str, new: list[dict], key: tuple, update: tuple, order) -> Change:
    """Add rows whose key is new and overwrite the `update` columns of rows whose key exists.

    `order` is the file's sort key. The merge stops if the file is not already in that order, if its keys are not
    unique, or if reading and writing it again would change it, so a refresh never reorders or reformats a file.
    """
    path = DATA / file
    text = path.read_bytes().decode("utf-8")
    eol = "\r\n" if "\r\n" in text else "\n"
    rows = list(csv.DictReader(io.StringIO(text, newline="")))
    header = list(rows[0].keys()) if rows else next(csv.reader(io.StringIO(text)))

    def dump(rs: list[dict]) -> str:
        out = io.StringIO(newline="")
        w = csv.DictWriter(out, header, lineterminator=eol)
        w.writeheader()
        w.writerows(rs)
        return out.getvalue()

    if dump(rows) != text:
        raise SourceError(f"{file}: writing the file back would change it; update it by hand")
    if sorted(rows, key=order) != rows:
        raise SourceError(f"{file}: the rows are not in the order the script expects")
    index = {tuple(r[k] for k in key): r for r in rows}
    if len(index) != len(rows):
        raise SourceError(f"{file}: two rows share a key {key}")

    change, seen = Change(file), set()
    for n in new:
        if set(n) - set(header):
            raise SourceError(f"{file}: no column for {sorted(set(n) - set(header))}")
        k = tuple(n[c] for c in key)
        if k in seen:
            raise SourceError(f"{file}: the feed gives two rows for {k}")
        seen.add(k)
        if k in index:
            old = index[k]
            for c in update:
                if n[c] != old[c]:
                    change.revised.append((k, c, old[c], n[c]))
                    old[c] = n[c]
        else:
            row = {h: n.get(h, "") for h in header}
            rows.append(row)
            index[k] = row
            change.added.append(k)
    change.rows = sorted(rows, key=order)
    if change.added or change.revised:
        change.text = dump(change.rows)
    return change


def periods(file: str, column: str = "period") -> set[str]:
    with open(DATA / file, encoding="utf-8", newline="") as f:
        return {r[column] for r in csv.DictReader(f)}


def month_desc(p: str) -> int:
    return -(int(p[:4]) * 12 + int(p[5:7]))


# ---------------------------------------------------------------- sources

DAILY = "economy/usd-inr-daily-2026.csv"


def fbil(raw: Path, today: date) -> list[Change]:
    """FBIL USD/INR reference rate, from the FBIL date-range feed. Rebuilds the 2026 months of the monthly average."""
    year = int(re.search(r"(\d{4})\.csv$", DAILY)[1])
    have = sorted(periods(DAILY, "date"))
    start = date.fromisoformat(have[-1]) - timedelta(days=14)
    end = min(today, date(year, 12, 31))
    url = f"https://www.fbil.org.in/wasdm/refrates/fetchfiltered?fromDate={start}&toDate={today}&authenticated=false"
    feed = get_json(url, raw, "fbil-refrates.json")
    rates = {r["processRunDate"][:10]: f"{r['rate']:.4f}" for r in feed if r["subProdName"] == "INR / 1 USD"}
    if not rates:
        raise SourceError(f"{url}: no INR / 1 USD rates")
    later = sorted(d for d in rates if d > str(end))
    new = [{"geography": "india", "date": d, "value": v, "unit": "rupees per US dollar", "measure": "FBIL reference rate"}
           for d, v in sorted(rates.items()) if d <= str(end)]
    daily = merge(DAILY, new, ("date",), ("value",), lambda r: r["date"])
    if later:
        daily.notes.append(f"{len(later)} rates from {later[0]} are not added: a new year needs a new file and chart.")

    by_month = defaultdict(list)
    for r in daily.rows:
        by_month[r["date"][:7]].append(float(r["value"]))
    monthly = [{"geography": "india", "period": m, "value": f"{sum(v) / len(v):.4f}", "unit": "rupees per US dollar",
                "measure": "monthly average of daily reference rates", "days": str(len(v)), "source": "FBIL reference rate"}
               for m, v in sorted(by_month.items())]
    return [daily, merge("economy/usd-inr-monthly.csv", monthly, ("period",), ("value", "days"), lambda r: r["period"])]


def geo_slugs() -> dict[str, str]:
    with open(DATA / "geography.csv", encoding="utf-8", newline="") as f:
        slugs = {g["name"].lower(): g["slug"] for g in csv.DictReader(f)}
    # The names the MoSPI API uses, as in pipeline/prices/build_prices_economy.py.
    return slugs | {"all india": "india", "andaman and nicobar islands": "andaman-nicobar",
                    "andaman & nicobar islands": "andaman-nicobar", "jammu and kashmir": "jammu-kashmir",
                    "jammu & kashmir": "jammu-kashmir", "nct of delhi": "delhi",
                    "the dadra and nagar haveli and daman and diu": "dnh-dd"}


def cpi(raw: Path, today: date) -> list[Change]:
    """CPI base 2024=100: all-India inflation (combined, and rural and urban) and inflation by state and UT.
    The latest month is provisional; MoSPI finalises it with the next release."""
    years = ",".join(str(y) for y in range(2026, today.year + 1))
    api = [r for r in mospi("cpi/getCPIData", {"base_year": 2024, "series": "Current", "year": years, "division_code": 0},
                            raw, "cpi24-general") if r["division"] == "CPI (General)"]
    if not api:
        raise SourceError("CPI: the API returned no rows")
    latest = max(ym(r["year"], r["month"]) for r in api if r["inflation"] not in (None, ""))
    status = lambda p: "provisional" if p == latest else "final"
    slugs = geo_slugs()

    india = [{"geography": "india", "period": ym(r["year"], r["month"]), "value": r["inflation"], "unit": "percent",
              "sector": r["sector"].lower(), "base": "2024=100", "series": "current series", "index": r["index"],
              "status": status(ym(r["year"], r["month"]))}
             for r in api if r["state"] == "All India" and r["inflation"] is not None]
    if not india:
        raise SourceError("CPI: no all-India rows")
    key, update = ("period", "sector", "base", "series"), ("value", "index", "status")
    sector = {"rural": 0, "urban": 1, "combined": 2}
    out = [merge("prices/cpi-inflation-monthly.csv", [r for r in india if r["sector"] == "combined"], key, update,
                 lambda r: r["period"]),
           merge("prices/cpi-inflation-rural-urban.csv", india, key, update,
                 lambda r: (r["period"], sector[r["sector"]]))]

    states = []
    for r in api:
        name = re.sub(r"\s+", " ", r["state"].strip()).lower()
        if name not in slugs:
            raise SourceError(f"CPI: unknown state name {r['state']!r}")
        p = ym(r["year"], r["month"])
        states.append({"geography": slugs[name], "period": p, "value": r["inflation"] or "", "unit": "percent",
                       "sector": r["sector"].lower(), "base": "2024=100", "index": r["index"] or "", "status": status(p)})
    out.append(merge("prices/cpi-inflation-by-state.csv", states, ("geography", "period", "sector"), update,
                     lambda r: (month_desc(r["period"]), r["sector"], r["geography"] != "india", r["geography"])))
    return out


def iip(raw: Path, today: date) -> list[Change]:
    """Index of Industrial Production, base 2022-23: general index and the three sectors. MoSPI revises earlier months."""
    api = mospi("iip/getIIPData", {"Format": "JSON", "base_year": "2022-23", "frequency": "Monthly",
                                   "category_code": "4,12,2,13"}, raw, "iip2223-monthly")
    new = [{"geography": "india", "period": ym(r["year"], r["month"]), "value": r["growth_rate"], "unit": "percent",
            "category": r["category"], "base": "2022-23", "index": r["index"]}
           for r in api if not r["sub_category"] and ym(r["year"], r["month"]) >= "2024-04" and r["growth_rate"] not in (None, "")]
    if not new:
        raise SourceError("IIP: the API returned no rows")
    return [merge("economy/iip-growth-monthly.csv", new, ("period", "category", "base"), ("value", "index"),
                  lambda r: (r["base"], r["category"] != "General", r["category"], r["period"]))]


def plfs(raw: Path, today: date) -> list[Change]:
    """PLFS monthly bulletin: labour force participation, worker population ratio and unemployment, all India."""
    sectors = {"rural": "rural", "urban": "urban", "rural + urban": "rural+urban"}
    ages = {"15 years and above": "15+", "15-29 years": "15-29"}
    new = []
    for code, indicator in ((1, "LFPR"), (2, "WPR"), (3, "UR")):
        for r in mospi("plfs/getData", {"indicator_code": code, "frequency_code": 3}, raw, f"plfs-monthly-{indicator.lower()}"):
            if r["state"] != "All India" or r["AgeGroup"] not in ages:
                continue
            new.append({"geography": "india", "period": ym(r["year"], r["month"]), "indicator": indicator,
                        "sector": sectors[r["sector"]], "sex": r["gender"], "age_group": ages[r["AgeGroup"]],
                        "value": f"{float(r['value']):.1f}", "unit": "per cent",
                        "source_note": "MoSPI eSankhyiki API (PLFS monthly)"})
    if not new:
        raise SourceError("PLFS: the API returned no rows")
    return [merge("jobs/jobs-monthly-lfpr-wpr-ur.csv", new, ("period", "indicator", "sector", "sex", "age_group"),
                  ("value", "source_note"), lambda r: (r["indicator"], r["sector"], r["sex"], r["age_group"], r["period"]))]


def gdp(raw: Path, today: date) -> list[Change]:
    """Quarterly real GDP growth, base 2022-23, with nominal growth beside it."""
    api = mospi("nas/getNASData", {"base_year": "2022-23", "series": "Current", "frequency_code": "Quarterly",
                                   "indicator_code": 22}, raw, "nas2223-quarterly-gdp")
    by_period = defaultdict(set)
    for r in api:
        if r["constant_price"]:
            by_period[f"{r['year']} {r['quarter']}"].add((r["constant_price"], r["current_price"] or ""))
    if not by_period:
        raise SourceError("GDP: the API returned no rows")
    if any(len(v) > 1 for v in by_period.values()):
        raise SourceError("GDP: the API gives two estimates for one quarter; choose the revision by hand")
    new = [{"geography": "india", "period": p, "value": real, "unit": "percent", "measure": "real (constant prices)",
            "base": "2022-23", "nominal_growth": nominal} for p, ((real, nominal),) in sorted(by_period.items())]
    return [merge("economy/gdp-growth-quarterly.csv", new, ("period", "base", "measure"), ("value", "nominal_growth"),
                  lambda r: (r["base"], r["period"]))]


# The release-calendar.csv name of each release a source covers, and the file and column that show whether its
# period is in the data.
SOURCES = {
    "fbil": (fbil, "USD/INR reference rate", DAILY, "date"),
    "cpi": (cpi, "Consumer Price Index", "prices/cpi-inflation-by-state.csv", "period"),
    "iip": (iip, "Index of Industrial Production", "economy/iip-growth-monthly.csv", "period"),
    "plfs": (plfs, "PLFS monthly bulletin", "jobs/jobs-monthly-lfpr-wpr-ur.csv", "period"),
    "gdp": (gdp, "Quarterly GDP estimates", "economy/gdp-growth-quarterly.csv", "period"),
}

NOT_AUTOMATED = [
    "CPI by division and group (`prices/cpi-inflation-by-division-*.csv`) and the food index (`prices/cfpi-inflation-2026.csv`, press release PDF)",
    "RBI repo rate (`prices/repo-rate.csv`): the MPC resolution is a press release",
    "Every other topic: annual or rarer reports, mostly PDF. \"Releases due by today\" above lists the ones that are due",
]


# ---------------------------------------------------------------- report

def calendar(today: date) -> tuple[list[str], str]:
    with open(DATA / "release-calendar.csv", encoding="utf-8", newline="") as f:
        cal = list(csv.DictReader(f))
    covered = {release: (name, file, col) for name, (_, release, file, col) in SOURCES.items()}
    lines, fbil_due = [], []
    for r in sorted(cal, key=lambda r: r["expected_date"]):
        if r["status"] == "released" or r["expected_date"] > str(today):
            continue
        if r["release"] in covered:
            name, file, col = covered[r["release"]]
            state = f"in the data ({name})" if r["period_covered"] in periods(file, col) else f"not in the data yet ({name})"
            if name == "fbil":
                fbil_due.append((r["period_covered"], state))
                continue
        else:
            state = "check by hand"
        lines.append(f"- {r['expected_date']} ({r['status']}): {r['publisher']}, {r['release']}, {r['period_covered']}: {state}")
    if fbil_due:
        missing = [p for p, s in fbil_due if s.startswith("not")]
        lines.insert(0, f"- FBIL USD/INR reference rate: {len(fbil_due)} working days due, {len(missing)} not in the data"
                        + (f" ({', '.join(missing)})" if missing else ""))
    last = max((r["expected_date"] for r in cal if r["status"] == "announced"), default="")
    runway = ""
    if last < str(today + timedelta(days=45)):
        runway = (f"The last announced date in `research/data/release-calendar.csv` is {last or 'missing'}. "
                  "Add the next publisher dates, or this list goes quiet.")
    return lines, runway


def report(results: dict, today: date) -> str:
    out = [f"# Data refresh, {today}", "", "Made by `.github/workflows/refresh.yml` with `pipeline/refresh/refresh.py`.", ""]
    out += ["## Sources", ""]
    for name, res in results.items():
        if isinstance(res, Exception):
            out.append(f"- **{name}: failed.** {res}")
            continue
        for c in res:
            out += [f"- {name}: {n}" for n in c.notes]
            if not (c.added or c.revised):
                out.append(f"- {name}: `{c.file}` has no change.")
                continue
            parts = []
            if c.added:
                keys = sorted(c.added)
                parts.append(f"{len(keys)} new rows ({' / '.join(keys[0])} to {' / '.join(keys[-1])})")
            if c.revised:
                parts.append(f"{len(c.revised)} revised values")
            out.append(f"- {name}: `{c.file}`: {', '.join(parts)}.")
            for k, col, old, new in c.revised[:20]:
                out.append(f"  - {' / '.join(k)}, {col}: {old or '(empty)'} to {new}")
            if len(c.revised) > 20:
                out.append(f"  - and {len(c.revised) - 20} more")
    due, runway = calendar(today)
    out += ["", "## Releases due by today", "", "From `research/data/release-calendar.csv`.", ""] + (due or ["- None."])
    if runway:
        out += ["", f"**{runway}**"]
    out += ["", "## Not updated by the script", ""] + [f"- {x}" for x in NOT_AUTOMATED]
    out += ["", "<details><summary>Files fetched</summary>", "", "| URL | sha256 |", "| --- | --- |"]
    out += [f"| {u} | `{h}` |" for u, h in FETCHED] + ["", "</details>"]
    return "\n".join(out) + "\n"


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--raw", default="raw/refresh", help="folder for the downloads")
    ap.add_argument("--report", default="refresh-report.md")
    ap.add_argument("--changed", default="refresh-files.txt", help="writes the changed CSVs, one per line")
    ap.add_argument("--only", nargs="*", choices=list(SOURCES), help="run some sources only")
    ap.add_argument("--today", type=date.fromisoformat, default=date.today())
    args = ap.parse_args()

    results = {}
    for name, (run, *_rest) in SOURCES.items():
        if args.only and name not in args.only:
            continue
        try:
            results[name] = run(Path(args.raw) / name, args.today)
        except (SourceError, KeyError, TypeError, ValueError, AttributeError) as e:
            results[name] = e if isinstance(e, SourceError) else SourceError(f"unexpected reply: {e!r}")
    changed = sorted({c.file for res in results.values() if not isinstance(res, Exception) for c in res if c.text})
    for res in results.values():
        for c in [] if isinstance(res, Exception) else res:
            if c.text:
                (DATA / c.file).write_bytes(c.text.encode("utf-8"))
    Path(args.report).write_text(report(results, args.today), encoding="utf-8")
    Path(args.changed).write_text("".join(f"research/data/{f}\n" for f in changed), encoding="utf-8")
    print(f"{len(changed)} files changed; report in {args.report}")


if __name__ == "__main__":
    main()
