import { writeFileSync } from "node:fs";

const origin = process.env.RAILWAY_API_ORIGIN;
if (!/^https:\/\/[a-z0-9-]+\.up\.railway\.app$/.test(origin)) {
  throw new Error("Set RAILWAY_API_ORIGIN to the ScamLens Railway HTTPS origin without a trailing slash");
}
writeFileSync("dist/_redirects", `/api/*  ${origin}/api/:splat  200!\n`);
