import express from 'express';
import multer from 'multer';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { uploadFile, createConversionTask, getTaskStatus } from './utils/kieClient.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Health check route
app.get('/', (req, res) => {
  res.json({ status: 'running', message: 'Clip-Snap Backend API is up and running' });
});

// Ensure uploads directory exists
const uploadDir = path.join(os.tmpdir(), 'clip-snap-uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({ storage });

/**
 * API Endpoint to initiate image conversion tasks
 * Body: { styles: string | string[], prompt?: string }
 * File: image
 */
app.post('/api/convert', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No image file provided' });
    }

    let styles: string[] = [];
    if (typeof req.body.styles === 'string') {
      try {
        styles = JSON.parse(req.body.styles);
      } catch (e) {
        styles = req.body.styles.split(',').map((s: string) => s.trim());
      }
    } else if (Array.isArray(req.body.styles)) {
      styles = req.body.styles;
    }

    if (styles.length === 0) {
      return res.status(400).json({ success: false, error: 'At least one style must be specified' });
    }

    const basePrompt = req.body.prompt || '';
    const filePath = req.file.path;

    // 1. Upload file to kie.ai
    const remoteImageUrl = await uploadFile(filePath);

    // 2. Process each style (creates tasks)
    const conversionPromises = styles.map(style => createConversionTask(remoteImageUrl, style, basePrompt));
    const tasks = await Promise.all(conversionPromises);

    // 3. Clean up local file
    fs.unlinkSync(filePath);

    // 4. Return task IDs
    res.json({
      success: true,
      original_url: remoteImageUrl,
      tasks_requested: styles.length,
      tasks: tasks
    });
  } catch (error: any) {
    console.error('Conversion error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create conversion tasks',
      message: error.message,
    });
  }
});

/**
 * API Endpoint to poll task statuses
 * Body: { task_ids: string[] }
 */
app.post('/api/status', async (req, res) => {
  try {
    const { task_ids } = req.body;
    
    if (!task_ids || !Array.isArray(task_ids) || task_ids.length === 0) {
      return res.status(400).json({ success: false, error: 'task_ids array is required and must not be empty' });
    }
    
    if (task_ids.length > 10) {
      return res.status(400).json({ success: false, error: 'A maximum of 10 task_ids can be polled at once' });
    }
    
    const statusPromises = task_ids.map(id => getTaskStatus(id));
    const results = await Promise.all(statusPromises);
    
    res.json({
      success: true,
      results
    });
    
  } catch (error: any) {
    console.error('Status polling error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve task statuses',
      message: error.message,
    });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
