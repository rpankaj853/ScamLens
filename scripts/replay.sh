#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p reports
for dataset in readiness followup; do
  backend/.venv/bin/python backend/readiness.py --set "$dataset" > "reports/$dataset.csv"
  case "$dataset" in
    readiness) expected=docs/evaluations/followup/previous-replay.csv ;;
    followup) expected=docs/evaluations/cashback/replay.csv ;;
  esac
  diff -u "$expected" "reports/$dataset.csv"
  echo "$dataset matched the frozen replay"
done
