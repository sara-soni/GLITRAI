import { config } from "../config/env.js";
import prisma from "../db/prisma.js";
import { generateCreativePrompt } from "./llmService.js";
import { generateImage } from "./imageGenService.js";

// In-memory store fallback if Postgres/Prisma is offline
const inMemoryJobs = new Map();
let autoIncrementId = 1;
let usePrisma = config.enablePrisma;

async function checkDbConnection() {
  if (!usePrisma) {
    console.log("PostgreSQL not configured. Set DATABASE_URL in .env to enable persistence.");
    return;
  }
  try {
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("DB Timeout")), 5000)
    );
    await Promise.race([prisma.$queryRaw`SELECT 1`, timeoutPromise]);
    console.log("PostgreSQL/Prisma database connection verified.");
  } catch (err) {
    usePrisma = false;
    console.error("PostgreSQL connection failed:", err.message);
    console.error("Jobs will not persist until PostgreSQL is available.");
  }
}

// Initial DB check
checkDbConnection();

export async function createJob({ productName, description, imagePath }) {
  let job;
  
  if (usePrisma) {
    try {
      job = await prisma.job.create({
        data: {
          productName,
          description: description || "",
          imagePath: imagePath || null,
          status: "pending",
        },
      });
    } catch (e) {
      console.warn("Prisma job creation failed, falling back to memory store:", e.message);
      usePrisma = false;
    }
  }

  if (!usePrisma) {
    const id = autoIncrementId++;
    job = {
      id,
      productName,
      description: description || "",
      imagePath: imagePath || null,
      prompt: null,
      outputImage: null,
      status: "pending",
      error: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    inMemoryJobs.set(id, job);
  }

  // Trigger async background processing
  processJob(job.id).catch((err) => {
    console.error(`Background job ${job.id} execution failed:`, err);
  });

  return job;
}

export async function getJobById(id) {
  const numericId = parseInt(id, 10);
  if (isNaN(numericId)) return null;

  if (usePrisma) {
    try {
      const job = await prisma.job.findUnique({
        where: { id: numericId },
      });
      if (job) return job;
    } catch (e) {
      console.warn("Prisma fetch failed, using memory store:", e.message);
    }
  }

  return inMemoryJobs.get(numericId) || null;
}

export async function getAllJobs() {
  if (usePrisma) {
    try {
      return await prisma.job.findMany({
        orderBy: { createdAt: "desc" },
      });
    } catch (e) {
      console.warn("Prisma findMany failed, fallback to memory store:", e.message);
    }
  }

  return Array.from(inMemoryJobs.values()).sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
}

async function updateJob(id, data) {
  if (usePrisma) {
    try {
      return await prisma.job.update({
        where: { id },
        data: {
          ...data,
          updatedAt: new Date(),
        },
      });
    } catch (e) {
      console.warn(`Prisma update failed for job ${id}:`, e.message);
    }
  }

  const existing = inMemoryJobs.get(id);
  if (existing) {
    const updated = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    inMemoryJobs.set(id, updated);
    return updated;
  }
}

async function processJob(jobId) {
  try {
    const job = await getJobById(jobId);
    if (!job) return;

    // 1. Mark as processing
    await updateJob(jobId, { status: "processing" });

    // 2. Generate prompt using LLM
    console.log(`[Job ${jobId}] Synthesizing LLM prompt...`);
    const prompt = await generateCreativePrompt(job.productName, job.description);
    await updateJob(jobId, { prompt });

    // 3. Generate image
    console.log(`[Job ${jobId}] Generating product image...`);
    const outputImage = await generateImage(prompt, job.productName, job.imagePath);

    // 4. Mark completed
    await updateJob(jobId, {
      outputImage,
      status: "completed",
    });
    console.log(`[Job ${jobId}] Successfully completed! Output: ${outputImage}`);
  } catch (err) {
    console.error(`[Job ${jobId}] Error during processing:`, err);
    await updateJob(jobId, {
      status: "failed",
      error: err.message || "Image generation pipeline error",
    });
  }
}
