FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 HOST=0.0.0.0 PORT=8000 COOKIE_SECURE=true RAJDOOT_DB=/var/lib/rajdoot/rajdoot.sqlite3
WORKDIR /app
COPY . /app
RUN mkdir -p /var/lib/rajdoot && useradd --system --uid 10001 appuser && chown -R appuser:appuser /var/lib/rajdoot /app
USER appuser
EXPOSE 8000
CMD ["python", "server.py", "serve"]
