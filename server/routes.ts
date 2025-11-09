import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertTestImageSchema,
  insertImageResponseSchema,
  insertDreamQuestionSchema,
  insertDreamSubmissionSchema,
  insertYesNoQuestionSchema,
  insertYesNoResponseSchema,
  insertMemoryCardSchema,
  insertMemoryGameResultSchema,
  insertDissonanceSubmissionSchema,
  insertTatSubmissionSchema,
  insertTatImageScoreSchema,
  insertTatSummaryReportSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Rorschach/TAT Test Routes
  app.get("/api/test-images/:type", async (req, res) => {
    try {
      const { type } = req.params;
      if (type !== "rorschach" && type !== "tat") {
        return res.status(400).json({ error: "Invalid test type" });
      }
      const images = await storage.getTestImages(type);
      res.json(images);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch test images" });
    }
  });

  app.post("/api/test-images", async (req, res) => {
    try {
      const validatedData = insertTestImageSchema.parse(req.body);
      const image = await storage.createTestImage(validatedData);
      res.status(201).json(image);
    } catch (error) {
      res.status(400).json({ error: "Invalid image data" });
    }
  });

  app.delete("/api/test-images/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteTestImage(id);
      if (deleted) {
        res.status(204).send();
      } else {
        res.status(404).json({ error: "Image not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to delete image" });
    }
  });

  app.post("/api/image-responses", async (req, res) => {
    try {
      const validatedData = insertImageResponseSchema.parse(req.body);
      const response = await storage.createImageResponse(validatedData);
      res.status(201).json(response);
    } catch (error) {
      res.status(400).json({ error: "Invalid response data" });
    }
  });

  app.get("/api/image-responses/session/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const responses = await storage.getImageResponsesBySessionId(sessionId);
      res.json(responses);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch image responses" });
    }
  });

  // Dream Report Routes
  app.get("/api/dream-questions", async (req, res) => {
    try {
      const questions = await storage.getDreamQuestions();
      res.json(questions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch questions" });
    }
  });

  app.post("/api/dream-questions", async (req, res) => {
    try {
      const validatedData = insertDreamQuestionSchema.parse(req.body);
      const question = await storage.createDreamQuestion(validatedData);
      res.status(201).json(question);
    } catch (error) {
      res.status(400).json({ error: "Invalid question data" });
    }
  });

  app.delete("/api/dream-questions/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteDreamQuestion(id);
      if (deleted) {
        res.status(204).send();
      } else {
        res.status(404).json({ error: "Question not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to delete question" });
    }
  });

  app.get("/api/dream-submissions", async (req, res) => {
    try {
      const submissions = await storage.getDreamSubmissions();
      res.json(submissions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch submissions" });
    }
  });

  app.post("/api/dream-submissions", async (req, res) => {
    try {
      const validatedData = insertDreamSubmissionSchema.parse(req.body);
      const submission = await storage.createDreamSubmission(validatedData);
      res.status(201).json(submission);
    } catch (error) {
      res.status(400).json({ error: "Invalid submission data" });
    }
  });

  app.patch("/api/dream-submissions/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { reviewed, adminNotes } = req.body;
      const updated = await storage.updateDreamSubmission(id, { reviewed, adminNotes });
      if (updated) {
        res.json(updated);
      } else {
        res.status(404).json({ error: "Submission not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to update submission" });
    }
  });

  // Yes/No Tendency Test Routes
  app.get("/api/yesno-questions", async (req, res) => {
    try {
      const questions = await storage.getYesNoQuestions();
      res.json(questions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch questions" });
    }
  });

  app.post("/api/yesno-questions", async (req, res) => {
    try {
      const validatedData = insertYesNoQuestionSchema.parse(req.body);
      const question = await storage.createYesNoQuestion(validatedData);
      res.status(201).json(question);
    } catch (error) {
      res.status(400).json({ error: "Invalid question data" });
    }
  });

  app.delete("/api/yesno-questions/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteYesNoQuestion(id);
      if (deleted) {
        res.status(204).send();
      } else {
        res.status(404).json({ error: "Question not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to delete question" });
    }
  });

  app.post("/api/yesno-responses", async (req, res) => {
    try {
      const validatedData = insertYesNoResponseSchema.parse(req.body);
      const response = await storage.createYesNoResponse(validatedData);
      res.status(201).json(response);
    } catch (error) {
      res.status(400).json({ error: "Invalid response data" });
    }
  });

  app.get("/api/yesno-responses", async (req, res) => {
    try {
      const responses = await storage.getYesNoResponses();
      res.json(responses);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch responses" });
    }
  });

  // Memory Game Routes
  app.get("/api/memory-cards", async (req, res) => {
    try {
      const cards = await storage.getMemoryCards();
      res.json(cards);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch cards" });
    }
  });

  app.post("/api/memory-cards", async (req, res) => {
    try {
      const validatedData = insertMemoryCardSchema.parse(req.body);
      const card = await storage.createMemoryCard(validatedData);
      res.status(201).json(card);
    } catch (error) {
      res.status(400).json({ error: "Invalid card data" });
    }
  });

  app.delete("/api/memory-cards/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteMemoryCard(id);
      if (deleted) {
        res.status(204).send();
      } else {
        res.status(404).json({ error: "Card not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to delete card" });
    }
  });

  app.post("/api/memory-game-results", async (req, res) => {
    try {
      const validatedData = insertMemoryGameResultSchema.parse(req.body);
      const result = await storage.createMemoryGameResult(validatedData);
      res.status(201).json(result);
    } catch (error) {
      res.status(400).json({ error: "Invalid result data" });
    }
  });

  // Cognitive Dissonance Routes
  app.get("/api/dissonance-submissions", async (req, res) => {
    try {
      const submissions = await storage.getDissonanceSubmissions();
      res.json(submissions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch submissions" });
    }
  });

  app.post("/api/dissonance-submissions", async (req, res) => {
    try {
      const validatedData = insertDissonanceSubmissionSchema.parse(req.body);
      const submission = await storage.createDissonanceSubmission(validatedData);
      res.status(201).json(submission);
    } catch (error) {
      res.status(400).json({ error: "Invalid submission data" });
    }
  });

  app.patch("/api/dissonance-submissions/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { reviewed, adminNotes } = req.body;
      const updated = await storage.updateDissonanceSubmission(id, { reviewed, adminNotes });
      if (updated) {
        res.json(updated);
      } else {
        res.status(404).json({ error: "Submission not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to update submission" });
    }
  });

  // TAT Scoring Routes
  app.get("/api/tat-submissions", async (req, res) => {
    try {
      const submissions = await storage.getTatSubmissions();
      res.json(submissions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch TAT submissions" });
    }
  });

  app.get("/api/tat-submissions/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const submission = await storage.getTatSubmission(id);
      if (submission) {
        res.json(submission);
      } else {
        res.status(404).json({ error: "Submission not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch submission" });
    }
  });

  app.post("/api/tat-submissions", async (req, res) => {
    try {
      const validatedData = insertTatSubmissionSchema.parse(req.body);
      const submission = await storage.createTatSubmission(validatedData);
      res.status(201).json(submission);
    } catch (error) {
      res.status(400).json({ error: "Invalid submission data" });
    }
  });

  app.patch("/api/tat-submissions/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updated = await storage.updateTatSubmission(id, req.body);
      if (updated) {
        res.json(updated);
      } else {
        res.status(404).json({ error: "Submission not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to update submission" });
    }
  });

  app.get("/api/tat-image-scores/:submissionId", async (req, res) => {
    try {
      const { submissionId } = req.params;
      const scores = await storage.getTatImageScores(submissionId);
      res.json(scores);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch scores" });
    }
  });

  app.post("/api/tat-image-scores", async (req, res) => {
    try {
      const validatedData = insertTatImageScoreSchema.parse(req.body);
      const score = await storage.createTatImageScore(validatedData);
      res.status(201).json(score);
    } catch (error) {
      res.status(400).json({ error: "Invalid score data" });
    }
  });

  app.patch("/api/tat-image-scores/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updated = await storage.updateTatImageScore(id, req.body);
      if (updated) {
        res.json(updated);
      } else {
        res.status(404).json({ error: "Score not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to update score" });
    }
  });

  app.get("/api/tat-summary-reports/:submissionId", async (req, res) => {
    try {
      const { submissionId } = req.params;
      const report = await storage.getTatSummaryReport(submissionId);
      if (report) {
        res.json(report);
      } else {
        res.status(404).json({ error: "Report not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch report" });
    }
  });

  app.post("/api/tat-summary-reports", async (req, res) => {
    try {
      const validatedData = insertTatSummaryReportSchema.parse(req.body);
      const report = await storage.createTatSummaryReport(validatedData);
      res.status(201).json(report);
    } catch (error) {
      res.status(400).json({ error: "Invalid report data" });
    }
  });

  app.patch("/api/tat-summary-reports/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updated = await storage.updateTatSummaryReport(id, req.body);
      if (updated) {
        res.json(updated);
      } else {
        res.status(404).json({ error: "Report not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to update report" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
