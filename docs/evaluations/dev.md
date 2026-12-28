# Rules only · dev

60 synthetic families, 180 messages. Local analyzer p95 0.060 ms. All responses parsed and all offsets were in bounds.

| Language | TP | FP | FN | Benign low | Precision | Recall | F1 | FPR | FNR | Category | Inconclusive | Ambiguous abstention | Strict accuracy |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| All | 67 | 17 | 23 | 2 | 79.8% | 74.4% | 77.0% | 27.0% | 25.6% | 62.2% | 50.0% | 85.2% | 45.1% |
| en | 24 | 8 | 6 | 2 | 75.0% | 80.0% | 77.4% | 38.1% | 20.0% | 66.7% | 40.0% | 77.8% | 51.0% |
| hi | 22 | 4 | 8 | 0 | 84.6% | 73.3% | 78.6% | 19.0% | 26.7% | 60.0% | 55.0% | 88.9% | 43.1% |
| hinglish | 21 | 5 | 9 | 0 | 80.8% | 70.0% | 75.0% | 23.8% | 30.0% | 60.0% | 55.0% | 88.9% | 41.2% |

Approximate 95% family bootstrap ranges. PRECISION 65.6%–91.5%, RECALL 58.1%–87.9%, FPR 12.3%–43.3%.

See [method](../../datasets/README.md) and [per-case results](./dev.csv).
