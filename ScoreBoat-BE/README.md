# scoreboat-api — Backend

Quick notes to run the backend locally.

Prerequisites
- Node.js >= 18
- Docker & Docker Compose (optional, for local Mongo+Redis)

Using local environment (.env)
1. Copy `.env.example` to `.env` and fill any missing values:

```
cp .env.example .env
```

2. Install and run in development mode:

```bash
npm install
npm run dev
```

Check the health endpoint:

```bash
curl http://localhost:4000/
```

Using Docker Compose (runs Mongo + Redis + app)

```bash
docker compose up --build
```

Notes
- The app reads configuration from environment variables (see `.env.example`).
- If you use managed services (Atlas, Upstash) set `MONGO_URI` and `REDIS_URL` accordingly.
- Avoid committing `.env` to version control.
