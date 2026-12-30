# DoseClock

Bilingual (English & हिंदी) medication & health companion prototype.

> Synthetic demo only. Never upload real patient data. Not a medical device or clinical advice.

## Project Structure

- `backend/` — Spring Boot 3.4 (Java 17+) REST API with H2 in-memory database (PostgreSQL-ready)
- `frontend/` — Next.js 16 (React 19, Tailwind CSS v4) web application

## Local Development

### 1. Run Both Together (Recommended)

```bash
npm run dev
```

Starts the Spring Boot backend on `http://localhost:8081` (health check: `GET /api/health`) and the Next.js frontend on `http://localhost:3000`.

### 2. Run Individually

Backend:
```bash
cd backend
./gradlew bootRun    # Windows: gradlew.bat bootRun
```

Frontend:
```bash
cd frontend
npm install
npm run dev
```

Runs on `http://localhost:3000`. Set `NEXT_PUBLIC_API_URL=http://localhost:8081/api` in `frontend/.env.local` if using a non-default backend URL.

## Production Build & Deployment

### Frontend (Vercel / Node / Docker)

- Root directory: `frontend`
- Install command: `npm ci`
- Build command: `npm run build`
- Start command: `npm run start`
- Environment variable: `NEXT_PUBLIC_API_URL=https://<your-backend-domain>/api`

### Backend (Render / Railway / Docker)

- Root directory: `backend`
- Build command: `./gradlew bootJar` (or use `backend/Dockerfile`)
- Start command: `java -jar build/libs/backend-0.0.1-SNAPSHOT.jar`
- Environment variables:
  - `PORT` (auto-set by most cloud hosts, defaults to `8081`)
  - `CORS_ALLOWED_ORIGINS` (e.g. `https://your-frontend.vercel.app`)
  - Optional Postgres/Supabase: `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_DRIVER_CLASS_NAME=org.postgresql.Driver`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`
