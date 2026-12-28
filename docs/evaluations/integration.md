# ScamLens hybrid trial • 28 December 2026

**Keep AI disabled by default.** The first live trial missed five of nine synthetic scams and flagged one benign Hindi warning about keeping an OTP private.

Six fresh synthetic scenarios were each written in English, Hindi and Hinglish and frozen before testing through FastAPI. These are related translations from the same author, not an independent audit. The earlier V2 benchmark used different examples and input context. Its scores do not describe this integration.

| Initial outcome | Local rules | Hybrid |
|---|---:|---:|
| Scams flagged | 0/9 | 4/9 |
| Benign messages flagged | 0/6 | 1/6 |
| Ambiguous messages left inconclusive | 3/3 | 3/3 |

Hybrid flagged two scams in English, none in Hindi and two in Hinglish. All flags were Suspicious. All other results were Inconclusive. The 19 log entries cover 18 cases. One Hinglish supplier case hit the local rate limit before transmission. The table uses its completed result after waiting. Six cases lacked sufficient evidence for a request. The 12 gpt-4.1-mini calls used 3,869 input and 252 output tokens. No real messages were used.

## After reviewing errors

Added local patterns for redirected payments, gift card code requests and remote access paired with banking instructions. Added negation checks including Hindi न. Offline replay flagged all nine known scams and left all nine other messages inconclusive. Mocked provider tests cover negated warnings. These examples informed the changes and cannot establish accuracy on new messages. The updated hybrid path has not been retested live.

Before deployment, use a new independently labeled multilingual set including legitimate payment changes and safety warnings. Review privacy and implement persistent shared spending controls across workers. Current process limits reset on restart.
