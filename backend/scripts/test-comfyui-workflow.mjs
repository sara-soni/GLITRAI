import { loadWorkflowTemplate, getWorkflowFilePath } from "../src/services/comfyuiService.js";

const workflow = loadWorkflowTemplate();
const requiredNodes = ["LoadImage", "CLIPTextEncode", "VAEEncode", "KSampler", "UpscaleImageBy", "SaveImage"];
const found = Object.values(workflow).map((n) => n.class_type);

for (const node of requiredNodes) {
  if (!found.includes(node)) {
    console.error(`Missing required node: ${node}`);
    process.exit(1);
  }
}

const ksampler = Object.values(workflow).find((n) => n.class_type === "KSampler");
const upscaler = Object.values(workflow).find((n) => n.class_type === "UpscaleImageBy");

if (ksampler.inputs.denoise !== 0.65) {
  console.error("KSampler denoise should be 0.65 for Img2Img");
  process.exit(1);
}

if (upscaler.inputs.scale_by !== 2.0) {
  console.error("Upscaler scale_by should be 2.0");
  process.exit(1);
}

console.log("ComfyUI workflow validation passed");
console.log("Workflow file:", getWorkflowFilePath());
console.log("Nodes:", found.join(", "));
