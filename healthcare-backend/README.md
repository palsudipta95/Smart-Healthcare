# Smart Healthcare Monitoring Platform: Backend

Django REST Framework API for the React frontend. It follows the "Backend Requirements" document: camelCase JSON, string ids, JWT for doctors, `X-Device-Key` for wearables.

## Run locally (SQLite)

    python -m venv .venv && source .venv/bin/activate
    pip install -r requirements.txt -r requirements-dev.txt
    export DJANGO_DEBUG=1
    python manage.py migrate
    python manage.py seed_demo          # doctor@example.com / doctor123, 4 patients, 5 devices
    python manage.py runserver          # http://localhost:8000
    python manage.py simulate_vitals    # second terminal: fake readings every 2 s

Swagger UI is at `/api/docs/`. Click Authorize, paste the `access` token from `POST /api/auth/login/`. The ingest endpoint uses the `deviceKey` scheme instead.

## Run with Docker (PostgreSQL)

    cp .env.example .env                # set DJANGO_SECRET_KEY and POSTGRES_PASSWORD
    docker compose up --build -d
    docker compose exec web python manage.py seed_demo
    docker compose --profile demo up -d simulator

The `web` container runs migrations on start and serves gunicorn on port 8000 with a health check on `/api/health/`.

## Tests and CI/CD

    python manage.py test
    ruff check .

GitHub Actions (`.github/workflows/ci.yml`) runs lint, a migration check, the tests against PostgreSQL and an OpenAPI schema check on every push and pull request. A push to `main` also builds the Docker image and publishes it to GitHub Container Registry as `ghcr.io/<owner>/<repo>:latest` and `:sha-<commit>`. Where the image is deployed is still an open decision in the requirements document.

## Connect the frontend

Set `VITE_API_URL=http://localhost:8000` in the frontend `.env`. CORS allows `http://localhost:5173` by default; change `CORS_ALLOWED_ORIGINS` for other origins.

## Behaviour the document left open

- Alerts: the default list shows unresolved, unacknowledged alerts. `?acknowledged=true` shows acknowledged ones. Resolved alerts are never listed.
- An alert that escalates from warning to critical is marked unacknowledged again.
- A reading with an older timestamp than the patient's newest reading is stored but does not change alerts.
- Alert messages always include the value, for example "Heart rate very high (128 bpm)".
- Device `patientId` is left out of the response when the device is unassigned.
- With the default thresholds, 128 bpm is critical (above 100 + 20).
- Patients are global. Per-doctor filtering, per-patient thresholds, WebSockets and notifications are not built.
