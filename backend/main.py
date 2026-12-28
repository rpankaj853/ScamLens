import json

from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from pydantic import ValidationError

from engine import Result, Submission, analyze
from provider import prioritize

load_dotenv()
app = FastAPI()


@app.middleware("http")
async def private(request, call_next):
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store"
    return response


@app.post("/api/v1/analyses", response_model=Result)
async def check(request: Request):
    body = bytearray()
    async for chunk in request.stream():
        if len(body) + len(chunk) > 65536:
            return JSONResponse({"code": "too_large"}, 413)
        body.extend(chunk)
    try:
        data = Submission.model_validate(json.loads(body))
        data.text.encode()
        if not data.text.strip():
            raise ValueError
    except (ValidationError, ValueError, RecursionError):
        return JSONResponse({"code": "invalid_input"}, 422)
    result = analyze(data)
    await prioritize(result, data.explanation_language)
    return result
