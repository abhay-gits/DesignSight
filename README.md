# DesignSight

Full-stack app for uploading UI screenshots, analyzing them with Google Gemini, and viewing structured feedback. Includes Docker for MongoDB, backend (Express), and frontend (Vite + React).

## Prerequisites
- Docker Desktop (Windows/macOS) or Docker Engine (Linux)
- (Optional) Node.js 20+ if you want to run without Docker

## Project structure
```
backend/    # Express API, MongoDB models, AI analysis (Gemini)
frontend/   # Vite + React UI
```

## Environment variables
Create `backend/.env` with at least:
```
GEMINI_API_KEY=your-key-here
# Optional overrides
# PORT=3000
# MONGO_URI=mongodb://mongo:27017/designsight
```
Notes:
- In Docker, `MONGO_URI` defaults to `mongodb://mongo:27017/designsight` via docker-compose.
- Uploaded files are saved under `backend/uploads/` and mounted as a volume in Docker.

## Run with Docker (recommended for dev)
From the repository root:
```bash
# Build images
docker compose build

# Start containers
docker compose up -d

# Tail logs (Ctrl+C to stop tailing)
docker compose logs backend -f
```
Open in your browser:
- Frontend: http://localhost:5173
- Backend health: http://localhost:3000/

Stop and clean up:
```bash
# Stop containers
docker compose down

# Stop and remove volumes (clears MongoDB data)
docker compose down -v
```

## Local development without Docker (optional)
- Start MongoDB locally and set `MONGO_URI` in `backend/.env`.
- Backend:
  ```bash
  cd backend
  npm install
  npm run dev
  ```
- Frontend:
  ```bash
  cd frontend
  npm install
  npm run dev
  ```

## API quick reference
Base URL (Docker): `http://localhost:3000`

- Projects
  - `POST /api/projects` – body `{ "name": string }` → create project
  - `GET /api/projects` – list all projects (images populated)

- Images
  - `POST /api/images/:projectId` – multipart form-data, field `image` (file). Triggers AI analysis and stores feedback.
  - `GET /api/images/:projectId` – list images for a project
  - `GET /api/images/get/:imageId` – fetch single image document
  - Static files: `GET /uploads/<filename>` – serves uploaded images

## Google Gemini setup
This app uses `@google/generative-ai` with model `gemini-1.5-flash` to analyze uploaded images.

1. Create an API key in Google AI Studio and enable Gemini API for your project.
2. Put the key in `backend/.env` as `GEMINI_API_KEY`.

### Rough cost estimates ($0.000187325 cost per call)
- `gemini-1.5-flash` is designed for lower-latency and lower-cost usage than Pro models.
- Each upload triggers one `generateContent` call with one image + prompt.
- If you do N analyses per day, monthly cost ≈ `N × $0.000187325 × 30`.
- For small images and short prompts on Flash, per-call cost is often in the fractions-of-a-cent to a few cents range.

## Troubleshooting
- Ports in use: change `3000:3000` or `5173:5173` mappings in `docker-compose.yml` and restart.
- Env vars not loading: ensure `backend/.env` exists; then `docker compose up -d --force-recreate`.
- DB connection issues: check `docker compose logs mongo` and the value of `MONGO_URI`.

## Production notes
- The frontend Dockerfile supports a production image (Nginx) via the `prod` target.
- For production compose, build the frontend with `target: prod` and expose port 80; remove dev bind mounts.
- Run backend with `npm run start`
