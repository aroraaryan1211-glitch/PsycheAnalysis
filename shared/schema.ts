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
  sessionId: varchar("session_id"), // Links to TAT submissions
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
  orderIndex: integer("order_index").notNull().default(0),
});

export const yesNoResponses = pgTable("yes_no_responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  questionId: varchar("question_id").notNull().references(() => yesNoQuestions.id),
  answer: text("answer").notNull(), // 'yes' or 'no'
  confidence: integer("confidence").notNull(), // 0-100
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

export const tatSubmissions = pgTable("tat_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull(),
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
  reviewed: boolean("reviewed").notNull().default(false),
  expertNotes: text("expert_notes"),
});

export const tatImageScores = pgTable("tat_image_scores", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  submissionId: varchar("submission_id").notNull().references(() => tatSubmissions.id),
  imageId: varchar("image_id").notNull().references(() => testImages.id),
  responseId: varchar("response_id").notNull().references(() => imageResponses.id),
  
  // Content Themes (12 binary flags)
  themeAchievement: boolean("theme_achievement").notNull().default(false),
  themeAttachment: boolean("theme_attachment").notNull().default(false),
  themeSeparation: boolean("theme_separation").notNull().default(false),
  themeAggression: boolean("theme_aggression").notNull().default(false),
  themeGuilt: boolean("theme_guilt").notNull().default(false),
  themeCaregiving: boolean("theme_caregiving").notNull().default(false),
  themeControl: boolean("theme_control").notNull().default(false),
  themeLoss: boolean("theme_loss").notNull().default(false),
  themeRomantic: boolean("theme_romantic").notNull().default(false),
  themeEscape: boolean("theme_escape").notNull().default(false),
  themeSelfCriticism: boolean("theme_self_criticism").notNull().default(false),
  themeHope: boolean("theme_hope").notNull().default(false),
  
  // Dominant Motive & Affect Ratings (0-3 scale)
  dominantMotive: integer("dominant_motive").notNull().default(0), // 0-3
  motiveType: text("motive_type"), // 'achievement', 'affiliation', 'power', 'intimacy'
  affectTone: integer("affect_tone").notNull().default(0), // 0-3
  affectType: text("affect_type"), // 'joy', 'anger', 'sadness', 'fear', 'neutral'
  conflictType: integer("conflict_type").notNull().default(0), // 0-3
  conflictCategory: text("conflict_category"), // 'approach-approach', 'approach-avoidance', etc.
  defenseMechanism: integer("defense_mechanism").notNull().default(0), // 0-3
  defenseType: text("defense_type"), // 'denial', 'projection', 'rationalization', etc.
  interpersonalStyle: integer("interpersonal_style").notNull().default(0), // 0-3
  interpersonalType: text("interpersonal_type"), // 'dependent', 'avoidant', 'hostile', etc.
  outcomeExpectancy: integer("outcome_expectancy").notNull().default(0), // 0-3
  outcomeType: text("outcome_type"), // 'positive', 'negative', 'ambiguous'
  
  // Narrative Structure (0-3 scale)
  narrativeLengthFluency: integer("narrative_length_fluency").notNull().default(0),
  narrativePerspectiveTaking: integer("narrative_perspective_taking").notNull().default(0),
  narrativeReparativeCapacity: integer("narrative_reparative_capacity").notNull().default(0),
  narrativeCoherence: integer("narrative_coherence").notNull().default(0),
  
  scoredAt: timestamp("scored_at").notNull().defaultNow(),
  scoredBy: text("scored_by"), // Optional: expert identifier
});

export const tatSummaryReports = pgTable("tat_summary_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  submissionId: varchar("submission_id").notNull().references(() => tatSubmissions.id),
  
  // Aggregate theme counts
  totalThemes: integer("total_themes").notNull().default(0),
  themeBreakdown: text("theme_breakdown").notNull(), // JSON string of theme counts
  
  // Dominant patterns across all images
  primaryMotive: text("primary_motive"),
  primaryAffect: text("primary_affect"),
  primaryConflict: text("primary_conflict"),
  primaryDefense: text("primary_defense"),
  primaryInterpersonal: text("primary_interpersonal"),
  primaryOutcome: text("primary_outcome"),
  
  // Average narrative scores
  avgLengthFluency: integer("avg_length_fluency").notNull().default(0),
  avgPerspectiveTaking: integer("avg_perspective_taking").notNull().default(0),
  avgReparativeCapacity: integer("avg_reparative_capacity").notNull().default(0),
  avgCoherence: integer("avg_coherence").notNull().default(0),
  
  // Clinical summary
  clinicalSummary: text("clinical_summary"),
  recommendations: text("recommendations"),
  
  generatedAt: timestamp("generated_at").notNull().defaultNow(),
  finalizedAt: timestamp("finalized_at"),
  isFinal: boolean("is_final").notNull().default(false),
});

// Insert schemas
export const insertTestImageSchema = createInsertSchema(testImages).omit({ id: true });
export const insertImageResponseSchema = createInsertSchema(imageResponses).omit({ id: true, submittedAt: true });
export const insertDreamQuestionSchema = createInsertSchema(dreamQuestions).omit({ id: true });
export const insertDreamSubmissionSchema = createInsertSchema(dreamSubmissions).omit({ id: true, submittedAt: true, reviewed: true, adminNotes: true });
export const insertYesNoQuestionSchema = createInsertSchema(yesNoQuestions).omit({ id: true });
export const insertYesNoResponseSchema = createInsertSchema(yesNoResponses).omit({ id: true, submittedAt: true });
export const insertMemoryCardSchema = createInsertSchema(memoryCards).omit({ id: true });
export const insertMemoryGameResultSchema = createInsertSchema(memoryGameResults).omit({ id: true, submittedAt: true });
export const insertDissonanceSubmissionSchema = createInsertSchema(dissonanceSubmissions).omit({ id: true, submittedAt: true, reviewed: true, adminNotes: true });
export const insertTatSubmissionSchema = createInsertSchema(tatSubmissions).omit({ id: true, submittedAt: true, reviewed: true, expertNotes: true });
export const insertTatImageScoreSchema = createInsertSchema(tatImageScores).omit({ id: true, scoredAt: true });
export const insertTatSummaryReportSchema = createInsertSchema(tatSummaryReports).omit({ id: true, generatedAt: true });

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

export type InsertTatSubmission = z.infer<typeof insertTatSubmissionSchema>;
export type TatSubmission = typeof tatSubmissions.$inferSelect;

export type InsertTatImageScore = z.infer<typeof insertTatImageScoreSchema>;
export type TatImageScore = typeof tatImageScores.$inferSelect;

export type InsertTatSummaryReport = z.infer<typeof insertTatSummaryReportSchema>;
export type TatSummaryReport = typeof tatSummaryReports.$inferSelect;
