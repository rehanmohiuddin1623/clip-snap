import axios from "axios";
import fs from "fs";
import FormData from "form-data";
import dotenv from "dotenv";

dotenv.config();

const KIE_AI_API_KEY = process.env.KIE_AI_API_KEY;
const KIE_AI_BASE_URL = "https://api.kie.ai/api/v1"; 

/**
 * Uploads a file to kie.ai and returns the file information (including URL).
 */
export async function uploadFile(filePath: string): Promise<string> {
  try {
    const form = new FormData();
    form.append("file", fs.createReadStream(filePath));
    form.append("uploadPath", "images");

    const response = await axios.post(`https://kieai.redpandaai.co/api/file-stream-upload`, form, {
      headers: {
        ...form.getHeaders(),
        Authorization: `Bearer ${KIE_AI_API_KEY}`,
      },
    });

    return response.data.data?.downloadUrl || response.data.url;
  } catch (error: any) {
    console.error("Upload error:", error.message);
    throw error;
  }
}

/**
 * Gets the status of a single task.
 */
export async function getTaskStatus(taskId: string) {
  try {
    const response = await axios.get(`${KIE_AI_BASE_URL}/jobs/recordInfo`, {
      params: { taskId },
      headers: {
        Authorization: `Bearer ${KIE_AI_API_KEY}`,
      },
    });

    const { state, resultJson, failMsg, completeTime, createTime } = response.data.data || {};

    let result_img_url = null;
    let isSuccess = false;

    if (state === "success" && resultJson) {
      isSuccess = true;
      try {
        const parsedResult = JSON.parse(resultJson);
        if (parsedResult.resultUrls && parsedResult.resultUrls.length > 0) {
          result_img_url = parsedResult.resultUrls[0];
        }
      } catch (e) {
        console.warn("Failed to parse resultJson", resultJson);
      }
    }

    return {
      task_id: taskId,
      success: isSuccess,
      state: state, // Waiting, running, success, fail
      result_img_url: result_img_url,
      created_at: new Date(completeTime || createTime || Date.now()).toISOString()
    };
  } catch (error: any) {
    console.error(`Error querying task ${taskId}:`, error.message);
    return {
      task_id: taskId,
      success: false,
      state: "error",
      result_img_url: null,
      created_at: new Date().toISOString()
    };
  }
}

/**
 * Creates a conversion task using Qwen Image-to-Image API.
 * Returns the task ID.
 */
export async function createConversionTask(
  imageUrl: string,
  style: string,
  basePrompt: string = "",
): Promise<{style: string, task_id: string}> {
  try {
    const stylePrompts: Record<string, string> = {
      Cartoon: "in cartoon style",
      "Flat illustration": "as a flat illustration",
      Anime: "in anime style",
      "Pixel art": "in pixel art style",
      Sketch: "as a pencil sketch",
    };

    const stylePrompt = stylePrompts[style] || style;
    const fullPrompt = `${basePrompt} ${stylePrompt}`.trim();

    const response = await axios.post(
      `${KIE_AI_BASE_URL}/jobs/createTask`,
      {
        model: "qwen/image-to-image",
        input: {
          prompt: fullPrompt,
          image_url: imageUrl,
          strength: 0.8,
          output_format: "png",
          acceleration: "none",
          negative_prompt: "blurry, ugly",
          num_inference_steps: 30,
          guidance_scale: 2.5,
          enable_safety_checker: true
        },
      },
      {
        headers: {
          Authorization: `Bearer ${KIE_AI_API_KEY}`,
          "Content-Type": "application/json",
        },
      },
    );

    if (response.data.code !== 200) {
      throw new Error(`Failed to create task: ${response.data.msg}`);
    }

    const taskId = response.data.data.taskId;
    return { style, task_id: taskId };
  } catch (error: any) {
    console.error("Conversion error:", error.message);
    throw error;
  }
}
