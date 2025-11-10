import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const testImages = pgTable("test_images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(), // 'rorschach' or 'tat'
  imageUrl: text("image_url").notNull(),
  question: text("question"), // For TAT images
  orderIndex: integer("order_index").notNull().default(0),
});

export const imageResponses = pgTable("image_responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  imageId: varchar("image_id").notNull().references(() => testImages.id),
  response: text("response").notNull(),
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
});

export const dreamQuestions = pgTable("dream_questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  question: text("question").notNull(),
  orderIndex: integer("order_index").notNull().default(0),
});

export const dreamSubmissions = pgTable("dream_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  responses: text("responses").notNull(), // JSON string of {questionId: answer}
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
  reviewed: boolean("reviewed").notNull().default(false),
  adminNotes: text("admin_notes"),
});

export const yesNoQuestions = pgTable("yes_no_questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  question: text("question").notNull(),
  idealAnswer: boolean("ideal_answer").notNull(), // true for 'yes', false for 'no'
  orderIndex: integer("order_index").notNull().default(0),
});

export const yesNoResponses = pgTable("yes_no_responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  questionId: varchar("question_id").notNull().references(() => yesNoQuestions.id),
  userResponse: integer("user_response").notNull(), // 1 for Yes, 0 for No
  confidence: integer("confidence").notNull(), // 0-100 (will be converted to 0-1 for calculations)
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
});

export const memoryCards = pgTable("memory_cards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  content: text("content").notNull(),
  category: text("category").notNull(), // 'similar' or 'dissimilar'
  orderIndex: integer("order_index").notNull().default(0),
});

export const memoryGameResults = pgTable("memory_game_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  level: text("level").notNull().default("medium"), // Difficulty level: very-easy, easy, medium, hard, professional, legend
  timeSeconds: integer("time_seconds").notNull(),
  moves: integer("moves").notNull(),
  similarMatches: integer("similar_matches").notNull(),
  dissimilarMatches: integer("dissimilar_matches").notNull(),
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
});

export const dissonanceSubmissions = pgTable("dissonance_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  cognition1: text("cognition1").notNull(),
  cognition2: text("cognition2").notNull(),
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
  reviewed: boolean("reviewed").notNull().default(false),
  adminNotes: text("admin_notes"),
});

// Insert schemas
export const insertTestImageSchema = createInsertSchema(testImages).omit({ id: true });
export const insertImageResponseSchema = createInsertSchema(imageResponses).omit({ id: true, submittedAt: true });
export const insertDreamQuestionSchema = createInsertSchema(dreamQuestions).omit({ id: true });
export const insertDreamSubmissionSchema = createInsertSchema(dreamSubmissions).omit({ id: true, submittedAt: true, reviewed: true, adminNotes: true });
export const insertYesNoQuestionSchema = createInsertSchema(yesNoQuestions).omit({ id: true });
export const insertYesNoResponseSchema = createInsertSchema(yesNoResponses).omit({ id: true, submittedAt: true });
export const insertMemoryCardSchema = createInsertSchema(memoryCards).omit({ id: true });
export const insertMemoryGameResultSchema = createInsertSchema(memoryGameResults).omit({ id: true, submittedAt: true }).extend({
  level: z.string().optional(), // Optional level field - defaults to 'medium' if not provided
});
export const insertDissonanceSubmissionSchema = createInsertSchema(dissonanceSubmissions).omit({ id: true, submittedAt: true, reviewed: true, adminNotes: true });

// Types
export type InsertTestImage = z.infer<typeof insertTestImageSchema>;
export type TestImage = typeof testImages.$inferSelect;

export type InsertImageResponse = z.infer<typeof insertImageResponseSchema>;
export type ImageResponse = typeof imageResponses.$inferSelect;

export type InsertDreamQuestion = z.infer<typeof insertDreamQuestionSchema>;
export type DreamQuestion = typeof dreamQuestions.$inferSelect;

export type InsertDreamSubmission = z.infer<typeof insertDreamSubmissionSchema>;
export type DreamSubmission = typeof dreamSubmissions.$inferSelect;

export type InsertYesNoQuestion = z.infer<typeof insertYesNoQuestionSchema>;
export type YesNoQuestion = typeof yesNoQuestions.$inferSelect;

export type InsertYesNoResponse = z.infer<typeof insertYesNoResponseSchema>;
export type YesNoResponse = typeof yesNoResponses.$inferSelect;

export type InsertMemoryCard = z.infer<typeof insertMemoryCardSchema>;
export type MemoryCard = typeof memoryCards.$inferSelect;

export type InsertMemoryGameResult = z.infer<typeof insertMemoryGameResultSchema>;
export type MemoryGameResult = typeof memoryGameResults.$inferSelect;

export type InsertDissonanceSubmission = z.infer<typeof insertDissonanceSubmissionSchema>;
export type DissonanceSubmission = typeof dissonanceSubmissions.$inferSelect;
