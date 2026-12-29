// Use a fixed upstream and a fresh header list. Never forward credentials to redirects.
export default async function analysis(request, context) {
  const secret = Netlify.env.get("SCAMLENS_PROXY_SECRET");
  if (
    request.method !== "POST" ||
    request.headers.get("X-ScamLens-AI") !== "1" ||
    !secret ||
    !context.ip
  ) {
    return context.next();
  }
  return fetch("https://scamlens-production.up.railway.app/api/v1/analyses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-ScamLens-Secret": secret,
      "X-ScamLens-IP": context.ip,
    },
    body: request.body,
    redirect: "error",
  });
}

export const config = { path: "/api/v1/analyses" };
