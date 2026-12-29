# ScamLens • activating optional hybrid checks

Keep ENABLE_OPENAI=false until the new code is live on both services. The deployed revision e442d50 includes per-client controls and the SQLite permission repair. These instructions also apply to a new deployment.

## 1. Deploy the change with AI off

Use the repository Dockerfile and its default command. Remove custom start commands that bypass launch.py. Verify Netlify uses frontend as its base and deploys the analysis Edge Function. Its upstream is pinned to https://scamlens-production.up.railway.app. Update the function if that domain changes.

## 2. Connect a dedicated volume

In the Railway production project, right-click the canvas, create a volume, attach it to the ScamLens API and mount it at /data. Use one replica. A volume can add storage costs. Leave existing Google settings alone. Set these service variables after the new launcher is deployed.

```env
RAILWAY_RUN_UID=0
SCAMLENS_BUDGET_DB=/data/budget.sqlite3
SCAMLENS_DAILY_CALLS=20
ENABLE_CONTEXT=false
ENABLE_HYBRID=false
ENABLE_OPENAI=false
```

Railway mounts volumes as root. The launcher assigns /data to UID 10001, drops groups and root privileges, then opens SQLite and starts Uvicorn. Never set the root override on the old launcher. Railway supplies RAILWAY_PROJECT_ID and RAILWAY_VOLUME_MOUNT_PATH automatically. Do not set them manually.

Deploy and inspect startup logs for `Budget volume: initialized`. Redeploy without deleting the volume. Confirm `Budget volume: existing marker found`. Stop if the marker does not persist. Check the mount, permissions and startup command. Deleting the volume resets the budget.

## 3. Configure proxy authentication

Generate a fresh random secret locally with `openssl rand -hex 32`. Save it privately. Use the identical value for SCAMLENS_PROXY_SECRET in Railway service variables and Netlify's production environment variables with Functions scope. Redeploy both services. Keep it out of VITE variables, previews, source and logs. Never put the OpenAI API key in Netlify.

Netlify forwards the platform client IP over HTTPS only on the opted-in route. The backend verifies the shared secret, groups IPv6 by /64 and stores a keyed digest instead of the address. Shared networks can share a quota. Changing networks can evade a client cap, so the global cap remains essential. Local development without Railway metadata or a proxy secret retains the global budget only.

## 4. Turn on hybrid analysis

On Railway only, create OPENAI_API_KEY using the private value. Seal it if desired. Change ENABLE_OPENAI and ENABLE_HYBRID to true. Leave ENABLE_CONTEXT=false. Hybrid currently uses gpt-4.1-mini directly. OPENAI_MODEL does not override it. The existing signal-ranking API is also enabled by ENABLE_OPENAI and shares both budgets.

Deploy changes. Check https://getscamlens.netlify.app/api/v1/features for hybrid true and context false. These flags show configuration only. A separately approved synthetic opt-in request can verify provider access and may incur a charge. Test ordinary analysis without consent first. If the first opted-in request shows limited, check the Edge Function deployment, matching secrets, volume marker and remaining quota.

At most two provider attempts per minute and five per rolling 24 hours per client. Global limits are six per minute and the configured 20 per rolling day. All modes share reservations. Timeouts count. These limits bound application attempts, not dollar spend or unrelated uses of the key. Disable ENABLE_OPENAI and redeploy to stop new app calls.

References: [Railway volumes](https://docs.railway.com/volumes), [service variables](https://docs.railway.com/variables), [Netlify Edge API](https://docs.netlify.com/build/edge-functions/api/).
