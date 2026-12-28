# Trust boundaries and release checks
| Boundary | Failure | Control and verification |
|---|---|---|
| Browser → API | Secret exposure | In-memory only, no storage or analytics capture. Inspect synthetic browser session after reset. |
| API → logs | Validation leaks | Suppress request bodies and exception inputs. Check logs for fixture markers on 422 and 500. |
| API → provider | Sensitive fields or instructions | Mask locally, fail closed, no tools, inspect mock payloads. Verify provider terms before activation. |
| Model → result | Unsupported advice or attribution | Allow only known evidence and advice IDs. Reject invalid output. |
| Text → DOM | Executable markup or links | Render plain text spans only. Verify no outbound navigation or requests. |
| Public API → budget | Excess requests | Bound bytes, time, concurrency and request rates. Verify rejection before provider call. |

Residual risks include missed identifiers, language ambiguity and incorrect reassurance. Keep external processing disabled until reviewed. Never use real private submissions for development without owner approval.
