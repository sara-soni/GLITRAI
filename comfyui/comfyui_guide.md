# ComfyUI Product Img2Img + Upscale Workflow — Assignment 2

## Requirements covered

| Requirement | Implementation |
|---|---|
| ComfyUI on Google Colab | `Colab-ComfyUI.ipynb` (GPU + ngrok tunnel) |
| Reference image + text prompt | Node 1 `LoadImage` + Node 2 `CLIPTextEncode` |
| Img2Img pipeline | Node 5 `VAEEncode` + Node 6 `KSampler` (denoise 0.65) |
| Upscaler node | Node 8 `UpscaleImageBy` (2x bicubic) |
| Connect to Assignment 1 | `COMFYUI_URL` + `comfyuiService.js` full API integration |

---

## Workflow architecture

```
LoadImage (reference) ──► VAEEncode ──► KSampler (Img2Img) ──► VAEDecode ──► UpscaleImageBy (2x) ──► SaveImage
                                ▲              ▲
                     CLIPTextEncode (+)    CLIPTextEncode (-)
                                ▲
                     CheckpointLoaderSimple
```

Workflow file: `comfyui/comfyui_workflow_img2img_upscale.json`

---

## Step 1 — Run ComfyUI on Google Colab

1. Upload/open **`Colab-ComfyUI.ipynb`** in [Google Colab](https://colab.research.google.com)
2. **Runtime → Change runtime type → T4 GPU**
3. Run all cells in order:
   - Installs ComfyUI + dependencies
   - Mounts Google Drive (optional, for persistent models)
   - Downloads `v1-5-pruned-emaonly.safetensors` checkpoint
   - Installs ComfyUI Manager
   - Starts ngrok tunnel → prints **public URL**
   - Starts ComfyUI on port 8188

4. Copy the ngrok URL from notebook output, e.g.:
   ```
   https://abc123.ngrok-free.app
   ```

---

## Step 2 — Import workflow in ComfyUI GUI

1. Open the ngrok URL in your browser
2. Download workflow: **GET** `/comfyui/workflow/download` from Mini Content Engine, or use `comfyui/comfyui_workflow_img2img_upscale.json`
3. Drag & drop the JSON into the ComfyUI canvas
4. Upload a product image into **Node 1 (LoadImage)**
5. Edit the positive prompt in **Node 2** or use the LLM prompt from a job
6. Click **Queue Prompt** to verify the workflow runs

---

## Step 3 — Connect Assignment 1 backend (Brownie Points)

1. Add to `backend/.env`:
   ```env
   COMFYUI_URL=https://your-ngrok-url.ngrok-free.app
   COMFYUI_CHECKPOINT=v1-5-pruned-emaonly.safetensors
   COMFYUI_DENOISE=0.65
   ```

2. Restart backend:
   ```bash
   cd backend && npm run dev
   ```

3. Verify connection:
   ```bash
   curl http://localhost:5000/comfyui/status
   ```

4. Submit a job **with a reference image** on the Generator tab:
   ```bash
   curl -X POST http://localhost:5000/generate \
     -F "productName=Florentine Wooden Salad Bowl" \
     -F "description=A match made in summer..." \
     -F "image=@product.jpg"
   ```

### What happens automatically

1. LLM generates creative prompt (Gemini or fallback)
2. Backend uploads reference image to ComfyUI `/upload/image`
3. Loads workflow JSON, injects prompt + image filename + random seed
4. Queues prompt via ComfyUI `/prompt` API
5. Polls `/history/{prompt_id}` until Img2Img + upscale completes
6. Downloads output via `/view` and saves to `/generated/`
7. Job status updates to `completed` with `outputImage` path

---

## API endpoints (Assignment 2)

| Method | Path | Description |
|---|---|---|
| GET | `/comfyui/status` | Connection status + workflow info |
| GET | `/comfyui/workflow` | Workflow JSON (API format) |
| GET | `/comfyui/workflow/download` | Download workflow file |

---

## Environment variables

| Variable | Default | Description |
|---|---|---|
| `COMFYUI_URL` | — | Public ComfyUI tunnel URL (required) |
| `COMFYUI_WORKFLOW_PATH` | `comfyui/comfyui_workflow_img2img_upscale.json` | Workflow template path |
| `COMFYUI_CHECKPOINT` | `v1-5-pruned-emaonly.safetensors` | SD checkpoint name |
| `COMFYUI_DENOISE` | `0.65` | Img2Img denoise strength |
| `COMFYUI_POLL_INTERVAL_MS` | `2000` | Poll interval for job completion |
| `COMFYUI_TIMEOUT_MS` | `300000` | Max wait time (5 min) |

---

## Troubleshooting

| Issue | Fix |
|---|---|
| ComfyUI unreachable | Ensure ngrok cell is running; copy fresh URL to `.env` |
| Checkpoint not found | Run checkpoint download cell in Colab notebook |
| No reference image | ComfyUI Img2Img requires uploaded product image |
| Timeout | Increase `COMFYUI_TIMEOUT_MS`; Colab GPU may be cold-starting |
| Falls back to Pollinations | ComfyUI failed — check backend logs for `[ComfyUI]` messages |
