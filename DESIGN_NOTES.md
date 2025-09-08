# Design Notes

This document summarizes the key architectural decisions and tradeoffs for DesignSight.

## Architecture Overview
- Frontend: React + Vite .
- Backend: Node.js (Express) API, responsible for project/image CRUD, file uploads, and invoking AI analysis.
- Database: MongoDB (Mongoose) to store projects, images, and feedback arrays.
- AI Service: Google Gemini via `@google/generative-ai` called server-side.
- Storage: Uploaded images stored on local filesystem (`backend/uploads/`).
- Containerization: Docker Compose orchestrates `mongo`, `backend`, and `frontend` services.

## Key Decisions & Rationale
- Express + Mongoose:
  - Simple, well-known stack with minimal boilerplate.
  - Mongoose schemas map naturally to JSON-like documents for projects/images/feedback.
- Local filesystem for uploads:
  - Very fast and simple for a single-node dev setup.
  - Mapped as a bind mount in Docker for persistence across restarts.
- AI processing in the backend process:
  - Keeps API key secure (never exposed to the browser).
  - Simplifies flow: upload → analyze → persist result in one request.
- Vite for frontend:
  - Extremely fast and lightweight configuration.
  - `VITE_API_BASE_URL` ensures browser requests hit `http://localhost:3000` during dev.
- Docker for dev parity:
  - Compose spins up MongoDB, API, and UI together.

## API/Model Design
- `Project` documents reference many `Image` documents.
- `Image` documents include filename, path, and `feedbackItems` returned by Gemini.
- Endpoints :
  - Projects: `POST /api/projects`, `GET /api/projects`.
  - Images: `POST /api/images/:projectId` (upload + analyze), `GET /api/images/:projectId`, `GET /api/images/get/:imageId`.
- Static serving of `uploads/` for convenient access to stored files.

## Security & Privacy Tradeoffs
- API key management:
  - `GEMINI_API_KEY` loaded server-side from `backend/.env`. Never present in the browser.
- No auth/authorization:
  - Simplifies demo; not suitable for multi-tenant or public exposure.
  - Add auth (e.g., JWT/OAuth) and role checks before production use.
- File handling:
  - Accepts image uploads and writes to disk; ensure file-type validation and size limits (Multer) to reduce risk.

## Scalability & Reliability Considerations
- Single-process backend:
  - Fine for demos; scale horizontally behind a load balancer when needed.
- Local disk storage:
  - Not suitable for multi-instance deployments. Migrate to object storage (S3/GCS) and serve via CDN for Production.
- MongoDB single container:
  - Good for development; use a managed cluster or replica set for production.
- AI call latency & cost:
  - Gemini calls are synchronous in the request path for simplicity. For higher throughput, offload to a queue/worker and return a 202 + polling/webhooks.

## Cost & Performance Choices
- `gemini-1.5-flash` model:
  - Chosen for lower latency and cost compared to Pro models.
  - Single-call per upload keeps complexity down; caching results can reduce repeat costs.
- Vite dev server + HMR:
  - Faster developer feedback loop; production can swap to Nginx-served static build.

## Environment & Configuration
- Backend `.env` holds secrets and service URLs, injected via Compose `env_file`.
- Frontend uses `VITE_API_BASE_URL` to target the API through the host port (`http://localhost:3000`).
- Compose:
  - Binds `backend/` and `frontend/` for live reload.
  - Provides `mongo` service and network; `MONGO_URI` defaults to `mongodb://mongo:27017/designsight`.

## Alternatives Considered
- Object storage (S3/GCS) for uploads:
  - Better for production and scaling; postponed to keep demo simple.
- Background jobs for AI analysis:
  - Improves responsiveness and resilience; postponed in favor of simpler synchronous flow.

## Future Enhancements
- Add authentication/authorization and rate limiting.
- Move uploads to S3/GCS and serve via CDN.
- Introduce a job queue (BullMQ/Cloud Tasks) for AI processing.
- Implement retries, circuit breakers, and observability (metrics/tracing).
- Add tests and CI (lint, unit/integration tests, container builds).
