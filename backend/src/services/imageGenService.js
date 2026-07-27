import axios from "axios";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { config } from "../config/env.js";
import {
  generateViaComfyUI as runComfyUIGeneration,
  resolveLocalReferencePath,
} from "./comfyuiService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.join(__dirname, "../..");
const GENERATED_DIR = path.join(BACKEND_ROOT, config.generatedDir);

if (!fs.existsSync(GENERATED_DIR)) {
  fs.mkdirSync(GENERATED_DIR, { recursive: true });
}

function resolveReferenceFile(referenceImagePath) {
  return resolveLocalReferencePath(referenceImagePath) || (
    referenceImagePath?.startsWith("http://") || referenceImagePath?.startsWith("https://")
      ? referenceImagePath
      : null
  );
}

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".gif") return "image/gif";
  return "image/jpeg";
}

async function loadReferenceData(referenceImagePath) {
  const resolved = resolveLocalReferencePath(referenceImagePath);
  if (!resolved) {
    if (referenceImagePath?.startsWith("http://") || referenceImagePath?.startsWith("https://")) {
      try {
        const response = await axios.get(referenceImagePath, {
          responseType: "arraybuffer",
          timeout: 15000,
        });
        const contentType = response.headers["content-type"] || "image/jpeg";
        return {
          mimeType: contentType.split(";")[0],
          base64: Buffer.from(response.data).toString("base64"),
        };
      } catch (err) {
        console.warn("Could not download reference image:", err.message);
      }
    }
    return null;
  }

  const buffer = fs.readFileSync(resolved);
  return {
    mimeType: getMimeType(resolved),
    base64: buffer.toString("base64"),
  };
}

export async function generateImage(prompt, productName = "Product", referenceImagePath = null) {
  const filename = `gen_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.jpg`;
  const outputPath = path.join(GENERATED_DIR, filename);
  const localReferencePath = resolveLocalReferencePath(referenceImagePath);
  const referenceData = await loadReferenceData(referenceImagePath);
  const enrichedPrompt = referenceData
    ? `${prompt} Preserve the core product shape, material, and color palette from the uploaded reference image.`
    : prompt;

  if (config.comfyuiUrl && localReferencePath) {
    try {
      const comfyResult = await runComfyUIGeneration(
        enrichedPrompt,
        localReferencePath,
        productName
      );
      if (comfyResult) return comfyResult;
    } catch (e) {
      console.warn("ComfyUI generation failed, falling back:", e.message);
    }
  } else if (config.comfyuiUrl && !localReferencePath) {
    console.warn("ComfyUI configured but no local reference image — using fallback generator");
  }

  try {
    const encodedPrompt = encodeURIComponent(enrichedPrompt.substring(0, 400));
    const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=1024&seed=${Math.floor(Math.random() * 99999)}&nologo=true&model=flux`;

    const response = await axios.get(imageUrl, {
      responseType: "arraybuffer",
      timeout: 45000,
    });

    if (response.status === 200 && response.data.length > 5000) {
      fs.writeFileSync(outputPath, response.data);
      return `/generated/${filename}`;
    }
  } catch (err) {
    console.warn("Pollinations.ai generation failed, using reference-aware mock:", err.message);
  }

  if (referenceData) {
    return generateMockImageWithReference(productName, enrichedPrompt, referenceData, filename);
  }

  return generateMockImage(productName, filename);
}

function generateMockImageWithReference(productName, prompt, referenceData, filename) {
  const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1e1e2f"/>
      <stop offset="100%" stop-color="#12121c"/>
    </linearGradient>
    <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#6366f1"/>
      <stop offset="100%" stop-color="#a855f7"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#bgGrad)" />
  <rect x="64" y="64" width="896" height="640" rx="24" fill="#111827" stroke="#6366f1" stroke-width="2"/>
  <image href="data:${referenceData.mimeType};base64,${referenceData.base64}" x="96" y="96" width="832" height="576" preserveAspectRatio="xMidYMid slice" />
  <rect x="64" y="736" width="896" height="224" rx="24" fill="rgba(17,24,39,0.92)" />
  <text x="96" y="790" fill="#ffffff" font-family="Arial, sans-serif" font-size="34" font-weight="700">${escapeXml(productName)}</text>
  <text x="96" y="835" fill="#a5b4fc" font-family="Arial, sans-serif" font-size="18">Reference-guided creative output</text>
  <text x="96" y="900" fill="#9ca3af" font-family="Arial, sans-serif" font-size="16">${escapeXml(prompt.substring(0, 120))}...</text>
  <rect x="700" y="860" width="220" height="48" rx="24" fill="url(#accentGrad)"/>
  <text x="810" y="892" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-size="16" font-weight="700">GlitrAI Output</text>
</svg>`;

  const svgPath = path.join(GENERATED_DIR, filename.replace(".jpg", ".svg"));
  fs.writeFileSync(svgPath, svgContent, "utf-8");
  return `/generated/${filename.replace(".jpg", ".svg")}`;
}

function generateMockImage(productName, filename) {
  const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1e1e2f"/>
      <stop offset="50%" stop-color="#2a2a40"/>
      <stop offset="100%" stop-color="#12121c"/>
    </linearGradient>
    <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#6366f1"/>
      <stop offset="100%" stop-color="#a855f7"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#bgGrad)" />
  <circle cx="512" cy="400" r="280" fill="url(#accentGrad)" opacity="0.15" />
  <rect x="212" y="200" width="600" height="400" rx="24" fill="#2d2d44" stroke="#4f46e5" stroke-width="2" opacity="0.9"/>
  <text x="512" y="520" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-weight="700" font-size="32">${escapeXml(productName)}</text>
  <text x="512" y="565" text-anchor="middle" fill="#a5b4fc" font-family="Arial, sans-serif" font-weight="500" font-size="20">AI Visual Generation Engine</text>
  <rect x="362" y="670" width="300" height="50" rx="25" fill="url(#accentGrad)"/>
  <text x="512" y="702" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-weight="600" font-size="18">Mini Content Engine Output</text>
</svg>`;

  const svgPath = path.join(GENERATED_DIR, filename.replace(".jpg", ".svg"));
  fs.writeFileSync(svgPath, svgContent, "utf-8");
  return `/generated/${filename.replace(".jpg", ".svg")}`;
}

function escapeXml(unsafe) {
  return String(unsafe).replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case "<": return "&lt;";
      case ">": return "&gt;";
      case "&": return "&amp;";
      case "'": return "&apos;";
      case '"': return "&quot;";
      default: return c;
    }
  });
}
