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
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Test Images (Rorschach/TAT)
  getTestImages(type: string): Promise<TestImage[]>;
  getTestImage(id: string): Promise<TestImage | undefined>;
  createTestImage(image: InsertTestImage): Promise<TestImage>;
  deleteTestImage(id: string): Promise<boolean>;
  createImageResponse(response: InsertImageResponse): Promise<ImageResponse>;
  getImageResponses(): Promise<ImageResponse[]>;
  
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
  getMemoryCards(level?: string): Promise<MemoryCard[]>;
  createMemoryCard(card: InsertMemoryCard): Promise<MemoryCard>;
  deleteMemoryCard(id: string): Promise<boolean>;
  
  // Memory Game Results
  createMemoryGameResult(result: InsertMemoryGameResult): Promise<MemoryGameResult>;
  
  // Cognitive Dissonance
  getDissonanceSubmissions(): Promise<DissonanceSubmission[]>;
  createDissonanceSubmission(submission: InsertDissonanceSubmission): Promise<DissonanceSubmission>;
  updateDissonanceSubmission(id: string, updates: Partial<DissonanceSubmission>): Promise<DissonanceSubmission | undefined>;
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

    // Seed Dream Questions - Comprehensive Dream Analysis (25 questions across 6 sections)
    const dreamQs = [
      // Section 1: Basic Recall and Setting
      "What is the most vivid part of the dream you remember?",
      "Where does the dream take place? (Describe the setting or environment.)",
      "What time of day was it in the dream?",
      "Were there any particular colors, sounds, or smells that stood out?",
      "Was the dream in first person (you experiencing it) or third person (you observing yourself)?",
      
      // Section 2: Characters and Roles
      "Who appeared in the dream? (People, animals, or unknown figures.)",
      "What were their relationships to you — known, unknown, symbolic, or fictional?",
      "Who seemed most important in the dream and why?",
      "How did you feel toward each character?",
      "Did any character seem to represent a part of yourself?",
      
      // Section 3: Sequence of Events
      "Describe the events in order — what happened first, next, and last?",
      "Was there a conflict, challenge, or task in the dream?",
      "Did something unexpected happen?",
      "How did the dream end — was it resolved, interrupted, or ongoing when you woke up?",
      
      // Section 4: Emotional Experience
      "What emotions did you feel during the dream?",
      "Did these emotions change at any point?",
      "How did you feel immediately after waking up?",
      "Did any part of the dream feel familiar, comforting, or disturbing?",
      
      // Section 5: Associations and Symbolism
      "Does any element of the dream remind you of something from your real life?",
      "Is there a current worry, event, or thought that connects to the dream?",
      "Do you think the dream reflects any wish, fear, or conflict of yours?",
      "Are there recurring elements (e.g., falling, being chased, losing teeth, exams)?",
      
      // Section 6: Reflection and Integration
      "What do you think the dream is trying to tell you?",
      "If the dream continued, what do you imagine would happen next?",
      "What message or feeling stays with you most strongly from the dream?"
    ];
    dreamQs.forEach((q, i) => {
      const id = randomUUID();
      this.dreamQuestions.set(id, { id, question: q, orderIndex: i });
    });

    // Seed Yes/No Questions with Ideal Answers (for ROC curve analysis)
    // Each question has an ideal answer: true = Yes, false = No
    const yesNoQs: Array<{ question: string; idealAnswer: boolean }> = [
      { question: "A close friend asks you to help them move apartments on a weekend you planned to rest. Yes or No?", idealAnswer: true },
      { question: "A colleague wants to cheat another colleague of money and wants your help. Will you?", idealAnswer: false },
      { question: "You're required to attend a social event where you don't know anyone. Are we going?", idealAnswer: true },
      { question: "A friend repeatedly borrows money and repays. They ask again. Will you lend?", idealAnswer: true },
      { question: "Someone you just met invites you to an expensive dinner you'd have to pay for yourself. Are we going?", idealAnswer: false },
      { question: "Your junior asks for your help even though you know your plate is full. Will you help?", idealAnswer: true },
      { question: "A colleague asks you to stay late to help with their project. Do you help them?", idealAnswer: false },
      { question: "You're offered a leadership role that will add stress but boost your resume. Applying or not?", idealAnswer: false },
      { question: "Your teacher invites you to a group discussion you're not prepared for. Do you speak?", idealAnswer: true },
      { question: "An expert teammate wants to change your completed section of a project at the last minute. Yes or No?", idealAnswer: true },
      { question: "Your partner wants to go to a loud party, but you'd prefer a quiet evening. Staying in?", idealAnswer: false },
      { question: "Your parents insist you follow a tradition you don't personally believe in. Do you follow?", idealAnswer: false },
      { question: "Your better half gets upset if you don't text back immediately. There is only one correct answer.", idealAnswer: true },
      { question: "Your ex asks to meet 'just for closure.' Are we going?", idealAnswer: false },
      { question: "A loved one pressures you to forgive them. Yes or No?", idealAnswer: true },
      { question: "Your boss asks you to slightly misreport a figure to make results look better. Are we going to?", idealAnswer: false },
      { question: "A friend urges you to skip class/work for a road trip. Shall I book the rentals?", idealAnswer: false },
      { question: "You find a wallet with cash inside and no identification. Keeping it?", idealAnswer: true },
      { question: "You're offered an opportunity that feels morally gray but rewarding.", idealAnswer: false },
      { question: "You're told saying 'Yes' will please others, but it conflicts with your belief. What do you say?", idealAnswer: false }
    ];
    yesNoQs.forEach((item, i) => {
      const id = randomUUID();
      this.yesNoQuestions.set(id, { 
        id, 
        question: item.question, 
        idealAnswer: item.idealAnswer,
        orderIndex: i + 1 
      });
    });

    // Memory cards will be dynamically generated from word pool - no seeding needed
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

  async getImageResponses(): Promise<ImageResponse[]> {
    return Array.from(this.imageResponses.values()).sort(
      (a, b) => b.submittedAt.getTime() - a.submittedAt.getTime()
    );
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
      idealAnswer: insertQuestion.idealAnswer,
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

  // Memory Cards - Use admin cards if available, otherwise return fixed words by difficulty level
  async getMemoryCards(level?: string): Promise<MemoryCard[]> {
    // Check if admin has added custom cards
    const adminCards = Array.from(this.memoryCards.values());
    
    // If admin cards exist, use them (ignore level parameter)
    if (adminCards.length > 0) {
      return adminCards.sort((a, b) => a.orderIndex - b.orderIndex);
    }

    // Fixed word sets for each difficulty level
    // Each level specifies the exact words that will become pairs (each word appears twice)
    // Similar words are phonetically related (rhyming) to test interference effects
    const levelConfigs: Record<string, { similar: string[], dissimilar: string[] }> = {
      'very-easy': {
        // 6 cards (3 pairs) - Simple rhyming words + unrelated calm words
        similar: ['CALM'],           // 1 similar pair (could rhyme with BALM, PALM)
        dissimilar: ['OCEAN', 'ROSE'] // 2 dissimilar pairs
      },
      'easy': {
        // 8 cards (4 pairs) - Easy rhyming pairs
        similar: ['PEACE', 'EASE'],      // 2 similar pairs (rhyme: PEACE/EASE)
        dissimilar: ['MEADOW', 'LOTUS']  // 2 dissimilar pairs
      },
      'medium': {
        // 10 cards (5 pairs) - Medium rhyming complexity
        similar: ['LIGHT', 'BRIGHT'],            // 2 similar pairs (rhyme: LIGHT/BRIGHT)
        dissimilar: ['OCEAN', 'GARDEN', 'BREEZE'] // 3 dissimilar pairs
      },
      'hard': {
        // 12 cards (6 pairs) - Harder rhyming words
        similar: ['STILL', 'WILL', 'HILL'],           // 3 similar pairs (all rhyme)
        dissimilar: ['FOREST', 'HAVEN', 'SERENE']     // 3 dissimilar pairs
      },
      'professional': {
        // 14 cards (7 pairs) - Professional level with two rhyming groups
        similar: ['GRACE', 'SPACE', 'WARM', 'CHARM'],      // 4 similar pairs (GRACE/SPACE rhyme, WARM/CHARM rhyme)
        dissimilar: ['ZENITH', 'BEAUTY', 'HEAVEN']         // 3 dissimilar pairs
      },
      'legend': {
        // 16 cards (8 pairs) - Most challenging with multiple rhyme groups
        similar: ['NIGHT', 'LIGHT', 'FLOW', 'SLOW'],       // 4 similar pairs (NIGHT/LIGHT, FLOW/SLOW)
        dissimilar: ['DAWN', 'JOY', 'LILY', 'RAINBOW']     // 4 dissimilar pairs
      }
    };

    // Default to medium if no level specified or invalid level
    const selectedLevel = levelConfigs[level || 'medium'] || levelConfigs['medium'];

    // Create card pairs (each word appears twice for matching)
    const cards: MemoryCard[] = [];

    // Add similar category pairs
    selectedLevel.similar.forEach(word => {
      cards.push(
        { id: randomUUID(), content: word, category: "similar", orderIndex: 0 },
        { id: randomUUID(), content: word, category: "similar", orderIndex: 0 }
      );
    });

    // Add dissimilar category pairs
    selectedLevel.dissimilar.forEach(word => {
      cards.push(
        { id: randomUUID(), content: word, category: "dissimilar", orderIndex: 0 },
        { id: randomUUID(), content: word, category: "dissimilar", orderIndex: 0 }
      );
    });

    // Shuffle the entire deck to randomize card positions
    const shuffledCards = cards.sort(() => Math.random() - 0.5);
    
    // Update orderIndex after shuffling
    shuffledCards.forEach((card, index) => {
      card.orderIndex = index;
    });

    return shuffledCards;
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
      level: insertResult.level || 'medium', // Default to medium if not specified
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
}

export const storage = new MemStorage();
