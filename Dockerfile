FROM node:24-bookworm-slim AS frontend
WORKDIR /build
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM python:3.12-slim-bookworm
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1
WORKDIR /app
COPY backend/requirements.txt backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt && useradd --create-home --uid 10001 tutor
COPY backend/ backend/
COPY --from=frontend /build/dist/ frontend/dist/
COPY scripts/start.sh scripts/start.sh
RUN chmod -R a+rX backend frontend scripts
USER tutor
CMD ["sh", "scripts/start.sh"]
