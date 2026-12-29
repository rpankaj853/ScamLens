import asyncio
import json

from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from pydantic import ValidationError

import hybrid_api
import reputation
from client_limit import client_key
from engine import Result, Submission, analyze
from provider import context, context_enabled, contextualize, prioritize

load_dotenv()
app = FastAPI()


@app.middleware("http")
async def private(request, call_next):
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store"
    return response


class LocalizedResult(Result):
    translations: dict[str, Result]


def localize(data: Submission, result: Result) -> LocalizedResult:
    # Reuse the provider decision. Only the fixed local copy changes.
    translations = {}
    order = [f.id for f in result.findings]
    for lang in ("en", "hi", "hinglish"):
        if lang == data.explanation_language:
            continue
        other = analyze(data.model_copy(update={"explanation_language": lang}))
        other.analysis_id = result.analysis_id
        other.mode = result.mode
        other.contextual = result.contextual
        other.ai_status = result.ai_status
        if result.classified:
            hybrid_api.translate(other, result, lang)
        other.findings.sort(key=lambda f: order.index(f.id))
        if result.context:
            other.context = context(set(order[:2]), lang)
        translations[lang] = other
    return LocalizedResult(**result.model_dump(), translations=translations)


@app.post("/api/v1/analyses", response_model=LocalizedResult)
async def check(request: Request):
    return await process(request, False)


@app.post("/api/v1/reputation")
async def check_reputation(request: Request):
    return await process(request, True)


async def process(request: Request, reputation_only: bool):
    body = bytearray()
    async for chunk in request.stream():
        if len(body) + len(chunk) > 65536:
            return JSONResponse({"code": "too_large"}, 413)
        body.extend(chunk)
    try:
        payload = json.loads(body)
        if reputation_only:
            if (
                not isinstance(payload, dict)
                or payload.get("consent") is not True
                or not isinstance(payload.get("url"), str)
            ):
                raise ValueError
            return {
                "status": await asyncio.to_thread(reputation.lookup, payload["url"])
            }
        data = Submission.model_validate(payload)
        data.text.encode()
        if not data.text.strip():
            raise ValueError
    except (ValidationError, ValueError, RecursionError):
        return JSONResponse({"code": "invalid_input"}, 422)
    result = analyze(data)
    if sum([data.allow_signals, data.allow_context, data.allow_hybrid]) > 1:
        return JSONResponse({"code": "conflicting_modes"}, 422)
    if not (data.allow_hybrid or data.allow_context or data.allow_signals):
        return localize(data, result)
    client = client_key(request)
    if client is None:
        result.ai_status = "limited"
        return localize(data, result)
    if data.allow_hybrid:
        await hybrid_api.classify(result, data.text, data.explanation_language, client)
    elif data.allow_context:
        await contextualize(result, data.text, data.explanation_language, client)
    elif data.allow_signals:
        await prioritize(result, data.explanation_language, client)
    return localize(data, result)


@app.get("/api/v1/features")
async def features():
    return {"context": context_enabled(), "hybrid": hybrid_api.enabled()}


@app.get("/health")
async def health():
    return {"ok": True}
