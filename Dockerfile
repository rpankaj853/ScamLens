FROM ghcr.io/astral-sh/uv:0.9.24 AS uv
FROM python:3.13-slim
COPY --from=uv /uv /usr/local/bin/uv
WORKDIR /app
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 UV_PYTHON_DOWNLOADS=never SCAMLENS_BUDGET_DB=/data/budget.sqlite3 ENABLE_OPENAI=false ENABLE_SAFE_BROWSING=false
COPY backend/pyproject.toml backend/uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project && mkdir /data && chown 10001:10001 /data
COPY backend/*.py ./
USER 10001:10001
CMD ["sh","-c","exec .venv/bin/uvicorn main:app --host 0.0.0.0 --port \"${PORT:-8000}\" --no-access-log"]
