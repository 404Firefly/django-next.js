FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_PROJECT_ENVIRONMENT=/opt/venv \
    UV_NO_SYNC=1 \
    PATH="/opt/venv/bin:$PATH"

WORKDIR /app

COPY --from=ghcr.io/astral-sh/uv:0.8.15 /uv /uvx /bin/
COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-dev --no-install-project

COPY . .
RUN SECRET_KEY=collectstatic-build-only-placeholder DEBUG=False \
    uv run --no-sync python manage.py collectstatic --noinput

RUN groupadd --system django \
    && useradd --system --gid django --create-home django \
    && mkdir -p /app/media \
    && chown -R django:django /app /opt/venv

USER django

EXPOSE 8000

CMD ["sh", "-c", "uv run --no-sync python manage.py migrate && exec uv run --no-sync gunicorn config.wsgi:application --bind 0.0.0.0:${PORT:-8000}"]
