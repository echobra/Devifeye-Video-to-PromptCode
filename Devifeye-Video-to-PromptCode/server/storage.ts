import { 
  users, 
  type User, 
  type InsertUser, 
  processingJobs,
  type ProcessingJob,
  type InsertJob,
  videoFrames,
  type VideoFrame,
  type InsertFrame
} from "@shared/schema";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Processing job methods
  createJob(job: InsertJob): Promise<ProcessingJob>;
  getJob(id: number): Promise<ProcessingJob | undefined>;
  getJobByVideoId(videoId: string): Promise<ProcessingJob | undefined>;
  updateJobStatus(id: number, status: string): Promise<ProcessingJob>;
  updateJobResult(id: number, result: string): Promise<ProcessingJob>;
  getAllJobs(): Promise<ProcessingJob[]>;
  
  // Video frame methods
  addFrame(frame: InsertFrame): Promise<VideoFrame>;
  getFramesByJobId(jobId: number): Promise<VideoFrame[]>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private jobs: Map<number, ProcessingJob>;
  private frames: Map<number, VideoFrame>;
  private userIdCounter: number;
  private jobIdCounter: number;
  private frameIdCounter: number;

  constructor() {
    this.users = new Map();
    this.jobs = new Map();
    this.frames = new Map();
    this.userIdCounter = 1;
    this.jobIdCounter = 1;
    this.frameIdCounter = 1;
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userIdCounter++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Processing job methods
  async createJob(insertJob: InsertJob): Promise<ProcessingJob> {
    const id = this.jobIdCounter++;
    const job: ProcessingJob = { 
      ...insertJob, 
      id, 
      status: "pending", 
      outputType: insertJob.outputType || 'code',
      videoType: insertJob.videoType || 'website',
      language: insertJob.language || null, 
      includeDocs: insertJob.includeDocs || true,
      frameCount: 0,
      result: null,
      createdAt: new Date().toISOString() 
    };
    this.jobs.set(id, job);
    return job;
  }

  async getJob(id: number): Promise<ProcessingJob | undefined> {
    return this.jobs.get(id);
  }

  async getJobByVideoId(videoId: string): Promise<ProcessingJob | undefined> {
    return Array.from(this.jobs.values()).find(
      (job) => job.videoId === videoId
    );
  }

  async updateJobStatus(id: number, status: string): Promise<ProcessingJob> {
    const job = await this.getJob(id);
    if (!job) {
      throw new Error(`Job with id ${id} not found`);
    }
    
    const updatedJob = { ...job, status };
    this.jobs.set(id, updatedJob);
    return updatedJob;
  }

  async updateJobResult(id: number, result: string): Promise<ProcessingJob> {
    const job = await this.getJob(id);
    if (!job) {
      throw new Error(`Job with id ${id} not found`);
    }
    
    const updatedJob = { ...job, result, status: "completed" };
    this.jobs.set(id, updatedJob);
    return updatedJob;
  }
  
  async getAllJobs(): Promise<ProcessingJob[]> {
    return Array.from(this.jobs.values());
  }

  // Video frame methods
  async addFrame(insertFrame: InsertFrame): Promise<VideoFrame> {
    const id = this.frameIdCounter++;
    const frame: VideoFrame = {
      ...insertFrame,
      id,
      createdAt: new Date().toISOString()
    };
    this.frames.set(id, frame);
    
    // Update frame count in the job
    const job = await this.getJob(insertFrame.jobId);
    if (job) {
      const updatedJob = { ...job, frameCount: job.frameCount + 1 };
      this.jobs.set(job.id, updatedJob);
    }
    
    return frame;
  }

  async getFramesByJobId(jobId: number): Promise<VideoFrame[]> {
    return Array.from(this.frames.values())
      .filter((frame) => frame.jobId === jobId)
      .sort((a, b) => a.frameNumber - b.frameNumber);
  }
}

export const storage = new MemStorage();
