# Rules only · holdout

20 synthetic families, 60 messages. Local analyzer p95 0.081 ms. All responses parsed and all offsets were in bounds.

| Language | TP | FP | FN | Benign low | Precision | Recall | F1 | FPR | FNR | Category | Inconclusive | Ambiguous abstention | Strict accuracy |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| All | 10 | 4 | 20 | 0 | 71.4% | 33.3% | 45.5% | 19.0% | 66.7% | 30.0% | 71.7% | 66.7% | 19.6% |
| en | 3 | 3 | 7 | 0 | 50.0% | 30.0% | 37.5% | 42.9% | 70.0% | 30.0% | 65.0% | 66.7% | 17.6% |
| hi | 4 | 0 | 6 | 0 | 100.0% | 40.0% | 57.1% | 0.0% | 60.0% | 30.0% | 75.0% | 66.7% | 23.5% |
| hinglish | 3 | 1 | 7 | 0 | 75.0% | 30.0% | 42.9% | 14.3% | 70.0% | 30.0% | 75.0% | 66.7% | 17.6% |

Approximate 95% family bootstrap ranges. PRECISION 25.0%–100.0%, RECALL 6.1%–63.3%, FPR 0.0%–38.9%.

See [method](../../datasets/README.md) and [per-case results](./holdout.csv).
