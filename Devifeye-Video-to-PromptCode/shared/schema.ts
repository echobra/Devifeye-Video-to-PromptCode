import { pgTable, text, serial, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Store user video processing sessions
export const processingJobs = pgTable("processing_jobs", {
  id: serial("id").primaryKey(),
  videoId: text("video_id").notNull().unique(),
  status: text("status").notNull().default("pending"),
  outputType: text("output_type").notNull().default("code"),
  videoType: text("video_type").default("website"),
  language: text("language"),
  includeDocs: boolean("include_docs").default(true),
  frameCount: integer("frame_count").default(0),
  result: text("result"),
  createdAt: text("created_at").notNull(),
});

export const insertJobSchema = createInsertSchema(processingJobs).pick({
  videoId: true,
  outputType: true,
  videoType: true,
  language: true,
  includeDocs: true,
});

export type InsertJob = z.infer<typeof insertJobSchema>;
export type ProcessingJob = typeof processingJobs.$inferSelect;

// Frames associated with a processing job
export const videoFrames = pgTable("video_frames", {
  id: serial("id").primaryKey(),
  jobId: integer("job_id").notNull(),
  frameNumber: integer("frame_number").notNull(),
  filePath: text("file_path").notNull(),
  createdAt: text("created_at").notNull(),
});

export const insertFrameSchema = createInsertSchema(videoFrames).pick({
  jobId: true,
  frameNumber: true,
  filePath: true,
});

export type InsertFrame = z.infer<typeof insertFrameSchema>;
export type VideoFrame = typeof videoFrames.$inferSelect;

// Define video types for clearer context
export const videoTypes = ['animation', 'website', 'mobile_app', 'desktop_app', 'game', 'tutorial'] as const;

// Request schemas for API validation
export const processVideoSchema = z.object({
  outputType: z.enum(["code", "prompt", "debug"]),
  videoType: z.enum(videoTypes).default('website'),
  language: z.string().optional(),
  includeDocs: z.boolean().optional(),
});

export const generateSchema = z.object({
  type: z.enum(["code", "prompt", "debug"]),
  videoType: z.enum(videoTypes).default('website'),
  language: z.string().optional(),
  includeDocs: z.boolean().optional(),
  frames: z.array(z.string()),
});

// User schema
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
