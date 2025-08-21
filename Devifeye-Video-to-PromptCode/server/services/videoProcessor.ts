import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs/promises';
import { storage } from '../storage';

const execAsync = promisify(exec);

interface ExtractedFrame {
  number: number;
  path: string;
}

class VideoProcessor {
  /**
   * Extract frames from a video file
   * @param videoPath Path to the video file
   * @param outputDir Directory to save extracted frames
   * @param videoId Unique identifier for the video
   * @returns Array of extracted frame paths
   */
  async extractFrames(
    videoPath: string,
    outputDir: string,
    videoId: string
  ): Promise<ExtractedFrame[]> {
    try {
      // Create a job in storage
      const job = await storage.createJob({
        videoId,
        outputType: 'code',
        language: 'html',
        includeDocs: true
      });

      // Create a subdirectory for this video's frames
      const frameSubDir = path.join(outputDir, videoId);
      await fs.mkdir(frameSubDir, { recursive: true });

      // Get video duration
      const { stdout: durationOutput } = await execAsync(
        `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${videoPath}"`
      );
      
      const duration = parseFloat(durationOutput.trim());
      
      // Verify video duration is within 30 seconds
      if (duration > 30) {
        throw new Error('Video duration exceeds 30 seconds limit');
      }

      // Calculate the number of frames to extract (4 per second for smoother animation capture)
      const frameCount = Math.ceil(duration * 4);
      
      // Extract frames (4 per second) with high quality preservation
      await execAsync(
        `ffmpeg -i "${videoPath}" -vf "fps=4,scale=800:-1" -q:v 1 "${frameSubDir}/%03d.jpg"`
      );

      // Update job status
      await storage.updateJobStatus(job.id, 'frames_extracted');

      // Build array of frame information
      const frames: ExtractedFrame[] = [];
      for (let i = 1; i <= frameCount; i++) {
        const framePath = path.join(frameSubDir, `${i.toString().padStart(3, '0')}.jpg`);
        
        try {
          // Check if the frame file exists
          await fs.access(framePath);
          
          // Add frame to storage
          await storage.addFrame({
            jobId: job.id,
            frameNumber: i,
            filePath: framePath,
          });
          
          frames.push({
            number: i,
            path: framePath
          });
        } catch (error) {
          // Frame file doesn't exist, which is possible if the video is shorter
          console.log(`Frame ${i} does not exist, stopping extraction`);
          break;
        }
      }

      return frames;
    } catch (error) {
      console.error('Error extracting frames:', error);
      throw error;
    }
  }

  /**
   * Delete frames and video files for a given job
   * @param videoId Unique identifier for the video
   */
  async cleanupFiles(videoId: string): Promise<void> {
    try {
      const job = await storage.getJobByVideoId(videoId);
      if (!job) return;

      const frames = await storage.getFramesByJobId(job.id);
      
      // Delete frame files
      for (const frame of frames) {
        try {
          await fs.unlink(frame.filePath);
        } catch (error) {
          console.error(`Error deleting frame ${frame.filePath}:`, error);
        }
      }
      
      // Delete frame directory
      const frameDir = path.join(path.dirname(frames[0]?.filePath || ''));
      try {
        await fs.rmdir(frameDir);
      } catch (error) {
        console.error(`Error deleting frame directory ${frameDir}:`, error);
      }
    } catch (error) {
      console.error('Error cleaning up files:', error);
    }
  }
}

export const videoProcessor = new VideoProcessor();
