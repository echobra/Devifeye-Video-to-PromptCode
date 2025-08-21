import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { v4 as uuidv4 } from 'uuid';
import multer from 'multer';
import { videoProcessor } from "./services/videoProcessor";
import { openRouterClient } from "./services/openRouterClient";
import fs from 'fs/promises';
import path from 'path';
import { processVideoSchema, generateSchema } from "@shared/schema";

// Create upload directory if it doesn't exist
const uploadDir = path.join(process.cwd(), 'uploads');
const frameDir = path.join(uploadDir, 'frames');

async function ensureDirectories() {
  try {
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.mkdir(frameDir, { recursive: true });
  } catch (error) {
    console.error('Error creating directories:', error);
  }
}

// Configure multer for video uploads
const videoStorage = multer.diskStorage({
  destination: async (req, file, cb) => {
    await ensureDirectories();
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniquePrefix = uuidv4();
    const extension = file.originalname.split('.').pop();
    cb(null, `${uniquePrefix}-${Date.now()}.${extension}`);
  }
});

// Configure multer upload with file size limit (50MB)
const upload = multer({
  storage: videoStorage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
  },
  fileFilter: (req, file, cb) => {
    // Only accept video files
    if (file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  await ensureDirectories();
  
  // Process video and extract frames
  app.post('/api/process-video', upload.single('video'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No video file uploaded' });
      }

      // Generate a unique ID for this video processing job
      const videoId = uuidv4();
      
      // Extract frames from the video
      const frames = await videoProcessor.extractFrames(req.file.path, frameDir, videoId);
      
      // Convert frames to high-quality base64 with error handling
      const base64Frames = await Promise.all(
        frames.map(async (frame) => {
          try {
            // Read the image at full quality
            const imageBuffer = await fs.readFile(frame.path);
            
            // Convert to base64 and add JPEG mime type prefix with proper encoding
            return `data:image/jpeg;base64,${imageBuffer.toString('base64')}`;
          } catch (err) {
            console.error(`Error processing frame ${frame.number}:`, err);
            return ''; // Return empty string for failed frames
          }
        })
      );

      // Filter out any empty frames and ensure we have a valid sequence
      const validFrames = base64Frames.filter(frame => frame !== '');
      
      // Log the number of frames being sent to the client
      console.log(`Sending ${validFrames.length} frames to client from video ID: ${videoId}`);

      // Clean up the uploaded video to save space
      try {
        await fs.unlink(req.file.path);
      } catch (err) {
        console.error('Error deleting uploaded video:', err);
      }

      res.json({ frames: validFrames });
    } catch (error) {
      console.error('Error processing video:', error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : 'Error processing video' 
      });
    }
  });

  // We've removed Anthropic and now use only OpenRouter with Gemini 2.0 Flash

  // Generate code or prompt from frames (using single-frame approach for better accuracy)
  app.post('/api/generate', async (req: Request, res: Response) => {
    try {
      // Validate request body
      const validationResult = generateSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: 'Invalid request data', 
          errors: validationResult.error.errors 
        });
      }
      
      const { type, videoType, language, includeDocs, frames } = validationResult.data;
      
      // Ensure we have valid frames and validate their format
      if (!frames || frames.length === 0) {
        return res.status(400).json({
          message: 'No frames provided for generation'
        });
      }
      
      console.log(`Received ${frames.length} frames for processing (${type} generation)`);
      
      // Check frame validity - frames should be base64 strings
      const validFrames = frames.filter(frame => {
        if (!frame || frame === '') {
          console.log('Found empty frame, filtering out');
          return false;
        }
        if (!frame.startsWith('data:image')) {
          console.log('Found invalid frame format, must start with data:image');
          return false;
        }
        return true;
      });
      
      if (validFrames.length === 0) {
        return res.status(400).json({
          message: 'No valid frames available for processing'
        });
      }
      
      console.log(`After filtering, ${validFrames.length} valid frames remain`);
      
      // Select key frames that represent different states of the animation/UI
      // This is a major improvement - instead of using all frames or just one frame,
      // we select a few representative frames that capture different states
      const selectedFrames: string[] = [];
      
      if (validFrames.length > 0) {
        // Always include the first frame
        selectedFrames.push(validFrames[0]);
        
        // For animations/videos with enough frames, add more key frames
        if (validFrames.length >= 10) {
          // Add a frame from the 25% mark
          const quarterIndex = Math.floor(validFrames.length * 0.25);
          selectedFrames.push(validFrames[quarterIndex]);
          
          // Add a frame from the middle (50% mark)
          const middleIndex = Math.floor(validFrames.length * 0.5);
          selectedFrames.push(validFrames[middleIndex]);
          
          // Add a frame from the 75% mark
          const threeQuarterIndex = Math.floor(validFrames.length * 0.75);
          selectedFrames.push(validFrames[threeQuarterIndex]);
          
          // Always include the last frame to show the final state
          selectedFrames.push(validFrames[validFrames.length - 1]);
        } else {
          // For shorter animations, just add the middle and last frame
          if (validFrames.length > 2) {
            const middleIndex = Math.floor(validFrames.length / 2);
            selectedFrames.push(validFrames[middleIndex]);
          }
          
          // Add last frame if we have more than one frame
          if (validFrames.length > 1) {
            selectedFrames.push(validFrames[validFrames.length - 1]);
          }
        }
      }
      
      console.log(`Using ${selectedFrames.length} key frames for more accurate generation`);
      
      // Direct approach: Process frames without OCR/YOLO
      let result = '';
      
      // Process the selected frames and maintain original frames
      console.log('Using direct frame method without OCR or YOLO detection');
      
      // Use the frames directly with no modifications - Gemini can process them directly
      const processedFrames = selectedFrames;
      
      // Call the OpenRouter API to generate code or prompt with the raw base64 images
      result = await openRouterClient.generateFromFrames({
        type,
        videoType,
        includeDocs: includeDocs ?? true,
        frames: processedFrames
      });

      // Extract videoId from the first frame's data URL
      // Example frame URL format: data:image/jpeg;base64,...
      // We need to detect which video these frames belong to
      try {
        // Find if there's a processing job that matches the frame count
        // In a real implementation, you'd have a better way to identify the videoId from request
        // For now, we'll clean up all frame files since they've already been processed
        const jobs = await storage.getAllJobs();
        
        for (const job of jobs) {
          if (job.status === 'frames_extracted') {
            // Clean up the frame files as they're no longer needed
            await videoProcessor.cleanupFiles(job.videoId);
            
            // Mark the job as completed
            await storage.updateJobStatus(job.id, 'completed');
          }
        }
      } catch (error) {
        console.error('Error cleaning up frame files:', error);
        // Don't throw an error here, as we still want to return the result
      }

      res.json({ result });
    } catch (error) {
      console.error('Error generating output:', error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : 'Error generating output' 
      });
    }
  });
  
  // Test route for viewing our loading animation
  app.get('/test-loading', (_req: Request, res: Response) => {
    res.sendFile(path.resolve(process.cwd(), './test/loading-test.html'));
  });

  const httpServer = createServer(app);
  return httpServer;
}
