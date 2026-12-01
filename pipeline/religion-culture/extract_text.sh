#!/bin/sh
# Make the text inputs of build_pilgrims.py from the raw PDFs.
# Usage: pipeline/religion-culture/extract_text.sh [--raw raw/religion-culture] [--work work/religion-culture]
set -e
raw=raw/religion-culture; work=work/religion-culture
while [ $# -gt 0 ]; do case "$1" in --raw) raw="$2"; shift 2;; --work) work="$2"; shift 2;; *) echo "unknown $1" >&2; exit 2;; esac; done
mkdir -p "$work"
pdftotext -layout "$raw/smvdsb/Administrative_Report_2023-24.pdf" "$work/smvdsb-2023-24.txt"
pdftotext -layout "$raw/jk-des/digest-of-statistics-2024-25.pdf" "$work/jk-digest-2024-25.txt"
