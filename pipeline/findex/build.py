"""Extract India's published adult estimates from the World Bank Global Findex CSV."""

import argparse
import csv
import hashlib
from decimal import Decimal
from pathlib import Path


SHA256 = "dce89f60a9aceaf60a7be62b56b6a52e4d47405ee48fe2e2227da60f2a9d51cd"
MEASURES = (
    "account_t_d", "fiaccount_t_d",
    "g20_any", "g20_made", "g20_received", "merchant_pay",
    "save_any_t_d", "fin17a", "fin17a_17a1_d",
    "borrow_any_t_d", "fin22a_22a1_22g_d", "fin22a_22g",
    "fin24aSD_ND",
)


def extract(path: Path) -> list[tuple]:
    with path.open("rb") as source:
        digest = hashlib.file_digest(source, "sha256").hexdigest()
    if digest != SHA256:
        raise ValueError(f"{path}: unreviewed release ({digest}); check definitions and coverage")

    records = {}
    with path.open(encoding="utf-8-sig", newline="") as source:
        for row in csv.DictReader(source):
            if row["codewb"] != "IND":
                continue
            key = row["year"], row["group"], row["group2"]
            if key in records:
                raise ValueError(f"Duplicate India record: {key}")
            records[key] = row

    output = []
    for key, row in sorted(records.items()):
        for measure in MEASURES:
            raw = row[measure]
            if raw == "NA":
                value, status = "", "not-available"
            else:
                share = Decimal(raw)
                if not 0 <= share <= 1:
                    raise ValueError(f"Invalid share for {key}, {measure}: {raw}")
                value, status = format(share.scaleb(2), "f"), "estimate"
            output.append(("india", *key, measure, value, "percent", status))
    return output


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--raw", type=Path, default=Path("raw/findex"))
    parser.add_argument("--out", type=Path, default=Path("research/data/findex"))
    args = parser.parse_args()
    rows = extract(args.raw / "findex.csv")
    args.out.mkdir(parents=True, exist_ok=True)
    with (args.out / "india.csv").open("w", encoding="utf-8", newline="") as output:
        writer = csv.writer(output, lineterminator="\n")
        writer.writerow(("geography", "period", "group", "group2", "measure", "value", "unit", "status"))
        writer.writerows(rows)
    print(f"{len(rows)} rows, {sum(r[-1] == 'estimate' for r in rows)} estimates")


if __name__ == "__main__":
    main()
