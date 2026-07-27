# Mini Content Engine — Assignments 1 & 2

GlitrAI-style product content generation service with ComfyUI Img2Img + upscaler integration.

## Live demo

Deploy with one click:

```bash
docker compose up --build
```

Then open **http://localhost:5000** (production build with React UI + API).

For public hosting, push to GitHub and deploy on [Render](https://render.com) using the included `render.yaml` (free tier).

---

## Assignment 1 checklist

| Requirement | Endpoint / feature | Status |
|---|---|---|
| Submit product job | `POST /generate` | Done |
| Health check | `GET /health` | Done |
| Job status + result | `GET /jobs/:id` | Done |
| Job list (frontend) | `GET /jobs` | Done |
| LLM prompt generation | Gemini API + fallback | Done |
| Image from prompt + reference | Pollinations / reference-aware mock | Done |
| PostgreSQL persistence | Prisma + migrations | Done |
| Frontend UI | React app + static HTML fallback | Done |
| Public hosting | Docker + Render config | Done |

---

## Assignment 2 checklist

| Requirement | Implementation | Status |
|---|---|---|
| ComfyUI on Google Colab | `Colab-ComfyUI.ipynb` | Done |
| Img2Img + reference image + prompt | Workflow nodes 1–6 | Done |
| Upscaler node | `UpscaleImageBy` 2x (node 8) | Done |
| Connect Assignment 1 → ComfyUI | `comfyuiService.js` full API pipeline | Done |
| Workflow JSON | `comfyui/comfyui_workflow_img2img_upscale.json` | Done |
| Status API | `GET /comfyui/status` | Done |

See full guide: [`comfyui/comfyui_guide.md`](comfyui/comfyui_guide.md)

### Connect ComfyUI (3 steps)

1. Run `Colab-ComfyUI.ipynb` on Google Colab (GPU) → copy ngrok URL
2. Set `COMFYUI_URL=https://your-ngrok-url` in `backend/.env`
3. Submit a job **with reference image** — backend auto-routes to ComfyUI Img2Img + upscale

```bash
curl http://localhost:5000/comfyui/status
```

---

## API (Assignment spec)

### `GET /health`

```json
{
  "status": "OK",
  "message": "Mini Content Engine is running",
  "timestamp": "2026-07-27T12:00:00.000Z"
}
```

### `POST /generate`

Multipart form fields:

- `productName` (required)
- `description`
- `image` (product reference file)

```json
{
  "id": 1,
  "jobId": 1,
  "status": "pending",
  "productName": "Florentine Wooden Salad Bowl",
  "description": "...",
  "imagePath": "/uploads/abc.jpg",
  "message": "Job created successfully"
}
```

### `GET /jobs/:id`

Returns job with `status`, `prompt`, `outputImage` when complete.

### `GET /jobs`

Returns array of all jobs (newest first).

---

## Quick start (local development)

### 1. Start PostgreSQL

```bash
docker compose up postgres -d
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Add your GEMINI_API_KEY from https://aistudio.google.com/apikey
npm install
npx prisma migrate deploy
npm run dev
```

Backend runs at **http://localhost:5000**

### 3. Frontend (dev mode)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs at **http://localhost:3000** (proxies API to backend).

---

## Production (single container)

Builds React frontend and serves it from the backend:

```bash
docker compose up --build
```

- App: http://localhost:5000
- API: http://localhost:5000/health
- PostgreSQL: localhost:5432

---

## Deploy to Render (public URL)

1. Push repo to GitHub
2. Create a new **Blueprint** on Render and connect the repo
3. Set `GEMINI_API_KEY` in Render dashboard environment variables
4. Render provisions PostgreSQL + web service automatically via `render.yaml`
5. Share the public URL (e.g. `https://mini-content-engine.onrender.com`)

---

## Sample test (curl)

```bash
curl http://localhost:5000/health

curl -X POST http://localhost:5000/generate \
  -F "productName=Florentine Wooden Salad Bowl" \
  -F "description=A match made in summer - salads and wooden bowls." \
  -F "image=@./sample-product.jpg"

curl http://localhost:5000/jobs/1
```

---

## Environment variables

See `backend/.env.example` and `frontend/.env.example`.

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `GEMINI_API_KEY` | Google Gemini API key for LLM prompts |
| `PORT` | Server port (default 5000) |
| `COMFYUI_URL` | ComfyUI tunnel URL (Assignment 2) |
| `COMFYUI_CHECKPOINT` | SD checkpoint name in ComfyUI |
| `COMFYUI_DENOISE` | Img2Img denoise strength (default 0.65) |

---

## Project structure

```
backend/
  src/
    routes/assignment.routes.js   # POST /generate, GET /jobs/:id, GET /health
    controllers/                  # Request handlers
    services/
      comfyuiService.js           # Full ComfyUI API integration
      imageGenService.js          # Routes to ComfyUI when configured
comfyui/
  comfyui_workflow_img2img_upscale.json
  comfyui_guide.md
Colab-ComfyUI.ipynb               # Google Colab setup
  src/pages/                      # React UI (code-split)
docker-compose.yml                # Postgres + full app
Dockerfile                        # Production build
render.yaml                       # Render.com deployment
```
