# ScamLens multilingual follow-up

The revised local detector flagged 15 of 18 synthetic scams (83.3% recall), up from 7 on the same fresh set. Hold deployment pending broader testing.

| Evaluation | English | Hindi | Hinglish | Benign flags |
|---|---:|---:|---:|---:|
| Previous rules | 3/6 | 4/6 | 0/6 | 0/12 |
| Frozen update | 5/6 | 6/6 | 4/6 | 1/12 |
| After QR correction, same examples | 5/6 | 6/6 | 4/6 | 0/12 |

All six ambiguous cases remained inconclusive. The update missed cashback prompts in English and Hinglish and a Hinglish request to forward a verification code. All three returned Inconclusive. A regular bookstore payment was flagged in Hinglish. After adding regression tests, the QR rule now requires evidence of incoming money for generic payment wording. The corrected replay is not a fresh estimate.

The previous readiness examples informed the changes. On replay 18/18 scams were flagged with no benign flags. The follow-up used 12 new synthetic scenarios in three languages created after freezing the first update. The author knew the rules. The variants are related and labels have no independent human review. No live AI calls were made.

Run from backend with the project Python environment using `python readiness.py --set followup`. Compare with replay.csv. The initial updated detection.py digest was 824c70af8a517be8a19820498a072884bdfddf32c56e8d61b4c08cc618508220. The fixture digest is pinned in readiness.py.
