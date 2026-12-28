# Cashback and login-code checks

Local detection on the previously reviewed follow-up set improved from 15 to 17 of 18 scam messages, with zero of 12 benign messages flagged. Both cashback misses are now flagged. A Hinglish request to forward a verification code remains inconclusive locally.

Hybrid review now requires a nearby request before considering an otherwise unflagged credential mention. In offline tests, the English login-code notice changed from Suspicious to Inconclusive and skipped the provider. The Hinglish forwarding request still triggered Suspicious in the simulation. The mock reused recorded risk and category with an assumed credential evidence tag because evidence was omitted from the log. This is not a new live result. Requests split across sentences can be missed.

In 15 additional synthetic checks across three languages, local rules flagged all six QR reward demands and left all nine routine messages inconclusive. These small, author-written tests do not establish real-world accuracy. Backend tests passed 181/181. No paid requests or deployment.
