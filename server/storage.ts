import {
  type TestImage,
  type InsertTestImage,
  type ImageResponse,
  type InsertImageResponse,
  type DreamQuestion,
  type InsertDreamQuestion,
  type DreamSubmission,
  type InsertDreamSubmission,
  type YesNoQuestion,
  type InsertYesNoQuestion,
  type YesNoResponse,
  type InsertYesNoResponse,
  type MemoryCard,
  type InsertMemoryCard,
  type MemoryGameResult,
  type InsertMemoryGameResult,
  type DissonanceSubmission,
  type InsertDissonanceSubmission,
  type TatSubmission,
  type InsertTatSubmission,
  type TatImageScore,
  type InsertTatImageScore,
  type TatSummaryReport,
  type InsertTatSummaryReport,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Test Images (Rorschach/TAT)
  getTestImages(type: string): Promise<TestImage[]>;
  getTestImage(id: string): Promise<TestImage | undefined>;
  createTestImage(image: InsertTestImage): Promise<TestImage>;
  deleteTestImage(id: string): Promise<boolean>;
  createImageResponse(response: InsertImageResponse): Promise<ImageResponse>;
  getImageResponsesBySessionId(sessionId: string): Promise<ImageResponse[]>;
  
  // Dream Questions
  getDreamQuestions(): Promise<DreamQuestion[]>;
  createDreamQuestion(question: InsertDreamQuestion): Promise<DreamQuestion>;
  deleteDreamQuestion(id: string): Promise<boolean>;
  
  // Dream Submissions
  getDreamSubmissions(): Promise<DreamSubmission[]>;
  createDreamSubmission(submission: InsertDreamSubmission): Promise<DreamSubmission>;
  updateDreamSubmission(id: string, updates: Partial<DreamSubmission>): Promise<DreamSubmission | undefined>;
  
  // Yes/No Questions
  getYesNoQuestions(): Promise<YesNoQuestion[]>;
  createYesNoQuestion(question: InsertYesNoQuestion): Promise<YesNoQuestion>;
  deleteYesNoQuestion(id: string): Promise<boolean>;
  
  // Yes/No Responses
  createYesNoResponse(response: InsertYesNoResponse): Promise<YesNoResponse>;
  getYesNoResponses(): Promise<YesNoResponse[]>;
  
  // Memory Cards
  getMemoryCards(): Promise<MemoryCard[]>;
  createMemoryCard(card: InsertMemoryCard): Promise<MemoryCard>;
  deleteMemoryCard(id: string): Promise<boolean>;
  
  // Memory Game Results
  createMemoryGameResult(result: InsertMemoryGameResult): Promise<MemoryGameResult>;
  
  // Cognitive Dissonance
  getDissonanceSubmissions(): Promise<DissonanceSubmission[]>;
  createDissonanceSubmission(submission: InsertDissonanceSubmission): Promise<DissonanceSubmission>;
  updateDissonanceSubmission(id: string, updates: Partial<DissonanceSubmission>): Promise<DissonanceSubmission | undefined>;
  
  // TAT Scoring
  getTatSubmissions(): Promise<TatSubmission[]>;
  getTatSubmission(id: string): Promise<TatSubmission | undefined>;
  createTatSubmission(submission: InsertTatSubmission): Promise<TatSubmission>;
  updateTatSubmission(id: string, updates: Partial<TatSubmission>): Promise<TatSubmission | undefined>;
  
  getTatImageScores(submissionId: string): Promise<TatImageScore[]>;
  createTatImageScore(score: InsertTatImageScore): Promise<TatImageScore>;
  updateTatImageScore(id: string, updates: Partial<TatImageScore>): Promise<TatImageScore | undefined>;
  
  getTatSummaryReport(submissionId: string): Promise<TatSummaryReport | undefined>;
  createTatSummaryReport(report: InsertTatSummaryReport): Promise<TatSummaryReport>;
  updateTatSummaryReport(id: string, updates: Partial<TatSummaryReport>): Promise<TatSummaryReport | undefined>;
}

export class MemStorage implements IStorage {
  private testImages: Map<string, TestImage>;
  private imageResponses: Map<string, ImageResponse>;
  private dreamQuestions: Map<string, DreamQuestion>;
  private dreamSubmissions: Map<string, DreamSubmission>;
  private yesNoQuestions: Map<string, YesNoQuestion>;
  private yesNoResponses: Map<string, YesNoResponse>;
  private memoryCards: Map<string, MemoryCard>;
  private memoryGameResults: Map<string, MemoryGameResult>;
  private dissonanceSubmissions: Map<string, DissonanceSubmission>;
  private tatSubmissions: Map<string, TatSubmission>;
  private tatImageScores: Map<string, TatImageScore>;
  private tatSummaryReports: Map<string, TatSummaryReport>;

  constructor() {
    this.testImages = new Map();
    this.imageResponses = new Map();
    this.dreamQuestions = new Map();
    this.dreamSubmissions = new Map();
    this.yesNoQuestions = new Map();
    this.yesNoResponses = new Map();
    this.memoryCards = new Map();
    this.memoryGameResults = new Map();
    this.dissonanceSubmissions = new Map();
    this.tatSubmissions = new Map();
    this.tatImageScores = new Map();
    this.tatSummaryReports = new Map();
    
    this.seedInitialData();
  }

  private seedInitialData() {
    // Seed Rorschach Test Images
    const rorschachImages = [
      "@assets/image_1762695355484.png",
      "@assets/image_1762695421000.png",
      "@assets/image_1762695450624.png",
      "@assets/image_1762695464333.png",
      "@assets/image_1762695480018.png",
      "@assets/image_1762695496901.png",
      "@assets/image_1762695506893.png",
      "@assets/image_1762695517205.png",
      "@assets/image_1762695527779.png",
      "@assets/image_1762695541692.png",
    ];
    rorschachImages.forEach((imageUrl, i) => {
      const id = randomUUID();
      this.testImages.set(id, { id, type: "rorschach", imageUrl, question: null, orderIndex: i + 1 });
    });

    // Seed TAT (Thematic Apperception Test) Images
    const tatImages = [
      "@assets/image_1762696228027.png",
      "@assets/image_1762696243799.png",
      "@assets/image_1762696252681.png",
      "@assets/image_1762696263855.png",
      "@assets/image_1762696281329.png",
      "@assets/image_1762696290936.png",
      "@assets/image_1762696308849.png",
      "@assets/image_1762696324649.png",
      "blank" // Blank page option for creative writing
    ];
    const tatQuestions = [
      "What is happening here? What led up to this? What are the characters thinking and feeling? How will this turn out?",
      "What is happening here? What led up to this? What are the characters thinking and feeling? How will this turn out?",
      "What is happening here? What led up to this? What are the characters thinking and feeling? How will this turn out?",
      "What is happening here? What led up to this? What are the characters thinking and feeling? How will this turn out?",
      "What is happening here? What led up to this? What are the characters thinking and feeling? How will this turn out?",
      "What is happening here? What led up to this? What are the characters thinking and feeling? How will this turn out?",
      "What is happening here? What led up to this? What are the characters thinking and feeling? How will this turn out?",
      "What is happening here? What led up to this? What are the characters thinking and feeling? How will this turn out?",
      "Create your own story. What is happening? What led up to this? What are the characters thinking and feeling? How will this turn out?"
    ];
    tatImages.forEach((imageUrl, i) => {
      const id = randomUUID();
      this.testImages.set(id, { 
        id, 
        type: "tat", 
        imageUrl, 
        question: tatQuestions[i], 
        orderIndex: i + 1 
      });
    });

    // Seed Dream Questions
    const dreamQs = [
      "Describe your most recent dream in detail.",
      "What emotions did you experience during the dream?",
      "Were there any recurring symbols or themes?",
      "How did the dream make you feel upon waking?",
      "Do you see any connection between this dream and your waking life?"
    ];
    dreamQs.forEach((q, i) => {
      const id = randomUUID();
      this.dreamQuestions.set(id, { id, question: q, orderIndex: i });
    });

    // Seed Yes/No Questions
    const yesNoQs = [
      "Do you often agree with others to avoid conflict?",
      "Do you find it difficult to say no to requests?",
      "Do you believe most people are trustworthy?",
      "Do you prefer working in groups rather than alone?",
      "Do you often second-guess your decisions?",
      "Do you feel comfortable expressing disagreement?",
      "Do you tend to follow your intuition?",
      "Do you enjoy taking on leadership roles?"
    ];
    yesNoQs.forEach((q, i) => {
      const id = randomUUID();
      this.yesNoQuestions.set(id, { id, question: q, orderIndex: i });
    });

    // Seed Memory Cards
    const cardPairs = [
      { content: "CAT", category: "similar" },
      { content: "CAT", category: "similar" },
      { content: "BAT", category: "similar" },
      { content: "BAT", category: "similar" },
      { content: "HAT", category: "similar" },
      { content: "HAT", category: "similar" },
      { content: "TREE", category: "dissimilar" },
      { content: "TREE", category: "dissimilar" },
      { content: "MOON", category: "dissimilar" },
      { content: "MOON", category: "dissimilar" },
      { content: "STAR", category: "dissimilar" },
      { content: "STAR", category: "dissimilar" },
    ];
    cardPairs.forEach((card, i) => {
      const id = randomUUID();
      this.memoryCards.set(id, { id, content: card.content, category: card.category, orderIndex: i });
    });
  }

  // Test Images
  async getTestImages(type: string): Promise<TestImage[]> {
    return Array.from(this.testImages.values())
      .filter((img) => img.type === type)
      .sort((a, b) => a.orderIndex - b.orderIndex);
  }

  async getTestImage(id: string): Promise<TestImage | undefined> {
    return this.testImages.get(id);
  }

  async createTestImage(insertImage: InsertTestImage): Promise<TestImage> {
    const id = randomUUID();
    const image: TestImage = {
      id,
      type: insertImage.type,
      imageUrl: insertImage.imageUrl,
      question: insertImage.question ?? null,
      orderIndex: insertImage.orderIndex ?? 0,
    };
    this.testImages.set(id, image);
    return image;
  }

  async deleteTestImage(id: string): Promise<boolean> {
    return this.testImages.delete(id);
  }

  async createImageResponse(insertResponse: InsertImageResponse): Promise<ImageResponse> {
    const id = randomUUID();
    const response: ImageResponse = {
      ...insertResponse,
      id,
      submittedAt: new Date(),
    };
    this.imageResponses.set(id, response);
    return response;
  }

  async getImageResponsesBySessionId(sessionId: string): Promise<ImageResponse[]> {
    return Array.from(this.imageResponses.values())
      .filter(response => response.sessionId === sessionId)
      .sort((a, b) => a.submittedAt.getTime() - b.submittedAt.getTime());
  }

  // Dream Questions
  async getDreamQuestions(): Promise<DreamQuestion[]> {
    return Array.from(this.dreamQuestions.values()).sort((a, b) => a.orderIndex - b.orderIndex);
  }

  async createDreamQuestion(insertQuestion: InsertDreamQuestion): Promise<DreamQuestion> {
    const id = randomUUID();
    const question: DreamQuestion = {
      id,
      question: insertQuestion.question,
      orderIndex: insertQuestion.orderIndex ?? 0,
    };
    this.dreamQuestions.set(id, question);
    return question;
  }

  async deleteDreamQuestion(id: string): Promise<boolean> {
    return this.dreamQuestions.delete(id);
  }

  // Dream Submissions
  async getDreamSubmissions(): Promise<DreamSubmission[]> {
    return Array.from(this.dreamSubmissions.values()).sort(
      (a, b) => b.submittedAt.getTime() - a.submittedAt.getTime()
    );
  }

  async createDreamSubmission(insertSubmission: InsertDreamSubmission): Promise<DreamSubmission> {
    const id = randomUUID();
    const submission: DreamSubmission = {
      ...insertSubmission,
      id,
      submittedAt: new Date(),
      reviewed: false,
      adminNotes: null,
    };
    this.dreamSubmissions.set(id, submission);
    return submission;
  }

  async updateDreamSubmission(id: string, updates: Partial<DreamSubmission>): Promise<DreamSubmission | undefined> {
    const submission = this.dreamSubmissions.get(id);
    if (!submission) return undefined;
    
    const updated = { ...submission, ...updates };
    this.dreamSubmissions.set(id, updated);
    return updated;
  }

  // Yes/No Questions
  async getYesNoQuestions(): Promise<YesNoQuestion[]> {
    return Array.from(this.yesNoQuestions.values()).sort((a, b) => a.orderIndex - b.orderIndex);
  }

  async createYesNoQuestion(insertQuestion: InsertYesNoQuestion): Promise<YesNoQuestion> {
    const id = randomUUID();
    const question: YesNoQuestion = {
      id,
      question: insertQuestion.question,
      orderIndex: insertQuestion.orderIndex ?? 0,
    };
    this.yesNoQuestions.set(id, question);
    return question;
  }

  async deleteYesNoQuestion(id: string): Promise<boolean> {
    return this.yesNoQuestions.delete(id);
  }

  // Yes/No Responses
  async createYesNoResponse(insertResponse: InsertYesNoResponse): Promise<YesNoResponse> {
    const id = randomUUID();
    const response: YesNoResponse = {
      ...insertResponse,
      id,
      submittedAt: new Date(),
    };
    this.yesNoResponses.set(id, response);
    return response;
  }

  async getYesNoResponses(): Promise<YesNoResponse[]> {
    return Array.from(this.yesNoResponses.values());
  }

  // Memory Cards
  async getMemoryCards(): Promise<MemoryCard[]> {
    return Array.from(this.memoryCards.values()).sort((a, b) => a.orderIndex - b.orderIndex);
  }

  async createMemoryCard(insertCard: InsertMemoryCard): Promise<MemoryCard> {
    const id = randomUUID();
    const card: MemoryCard = {
      id,
      content: insertCard.content,
      category: insertCard.category,
      orderIndex: insertCard.orderIndex ?? 0,
    };
    this.memoryCards.set(id, card);
    return card;
  }

  async deleteMemoryCard(id: string): Promise<boolean> {
    return this.memoryCards.delete(id);
  }

  // Memory Game Results
  async createMemoryGameResult(insertResult: InsertMemoryGameResult): Promise<MemoryGameResult> {
    const id = randomUUID();
    const result: MemoryGameResult = {
      ...insertResult,
      id,
      submittedAt: new Date(),
    };
    this.memoryGameResults.set(id, result);
    return result;
  }

  // Cognitive Dissonance
  async getDissonanceSubmissions(): Promise<DissonanceSubmission[]> {
    return Array.from(this.dissonanceSubmissions.values()).sort(
      (a, b) => b.submittedAt.getTime() - a.submittedAt.getTime()
    );
  }

  async createDissonanceSubmission(insertSubmission: InsertDissonanceSubmission): Promise<DissonanceSubmission> {
    const id = randomUUID();
    const submission: DissonanceSubmission = {
      ...insertSubmission,
      id,
      submittedAt: new Date(),
      reviewed: false,
      adminNotes: null,
    };
    this.dissonanceSubmissions.set(id, submission);
    return submission;
  }

  async updateDissonanceSubmission(id: string, updates: Partial<DissonanceSubmission>): Promise<DissonanceSubmission | undefined> {
    const submission = this.dissonanceSubmissions.get(id);
    if (!submission) return undefined;
    
    const updated = { ...submission, ...updates };
    this.dissonanceSubmissions.set(id, updated);
    return updated;
  }

  // TAT Scoring
  async getTatSubmissions(): Promise<TatSubmission[]> {
    return Array.from(this.tatSubmissions.values()).sort(
      (a, b) => b.submittedAt.getTime() - a.submittedAt.getTime()
    );
  }

  async getTatSubmission(id: string): Promise<TatSubmission | undefined> {
    return this.tatSubmissions.get(id);
  }

  async createTatSubmission(insertSubmission: InsertTatSubmission): Promise<TatSubmission> {
    const id = randomUUID();
    const submission: TatSubmission = {
      ...insertSubmission,
      id,
      submittedAt: new Date(),
      reviewed: false,
      expertNotes: null,
    };
    this.tatSubmissions.set(id, submission);
    return submission;
  }

  async updateTatSubmission(id: string, updates: Partial<TatSubmission>): Promise<TatSubmission | undefined> {
    const submission = this.tatSubmissions.get(id);
    if (!submission) return undefined;
    
    const updated = { ...submission, ...updates };
    this.tatSubmissions.set(id, updated);
    return updated;
  }

  async getTatImageScores(submissionId: string): Promise<TatImageScore[]> {
    return Array.from(this.tatImageScores.values())
      .filter(score => score.submissionId === submissionId);
  }

  async createTatImageScore(insertScore: InsertTatImageScore): Promise<TatImageScore> {
    const id = randomUUID();
    const score: TatImageScore = {
      ...insertScore,
      id,
      scoredAt: new Date(),
    };
    this.tatImageScores.set(id, score);
    return score;
  }

  async updateTatImageScore(id: string, updates: Partial<TatImageScore>): Promise<TatImageScore | undefined> {
    const score = this.tatImageScores.get(id);
    if (!score) return undefined;
    
    const updated = { ...score, ...updates };
    this.tatImageScores.set(id, updated);
    return updated;
  }

  async getTatSummaryReport(submissionId: string): Promise<TatSummaryReport | undefined> {
    return Array.from(this.tatSummaryReports.values())
      .find(report => report.submissionId === submissionId);
  }

  async createTatSummaryReport(insertReport: InsertTatSummaryReport): Promise<TatSummaryReport> {
    const id = randomUUID();
    const report: TatSummaryReport = {
      ...insertReport,
      id,
      generatedAt: new Date(),
    };
    this.tatSummaryReports.set(id, report);
    return report;
  }

  async updateTatSummaryReport(id: string, updates: Partial<TatSummaryReport>): Promise<TatSummaryReport | undefined> {
    const report = this.tatSummaryReports.get(id);
    if (!report) return undefined;
    
    const updated = { ...report, ...updates };
    this.tatSummaryReports.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
