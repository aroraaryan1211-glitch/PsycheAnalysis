// Data normalization helpers for Yes/No Tendency Test

import { YesNoQuestion, YesNoResponse } from "@shared/schema";

/**
 * Normalize confidence from 0-100 (storage format) to 0-1 (ROC calculation format)
 */
export function normalizeConfidence(confidence: number): number {
  return confidence / 100;
}

/**
 * Convert boolean ideal answer to 1/0 for ROC calculations
 */
export function normalizeIdealAnswer(idealAnswer: boolean): number {
  return idealAnswer ? 1 : 0;
}

/**
 * Prepare data for ROC curve calculations from questions and responses
 * Returns arrays of ideal answers, user responses, and probability scores
 * 
 * IMPORTANT: Probability scores encode both answer direction AND confidence:
 * - If user said Yes (1) with 75% confidence → score = 0.75
 * - If user said No (0) with 60% confidence → score = 0.40 (1 - 0.60)
 * This ensures ROC curve reflects discriminatory power correctly
 */
export function prepareROCData(
  questions: YesNoQuestion[],
  responses: YesNoResponse[]
): {
  idealAnswers: number[];
  userResponses: number[];
  probabilityScores: number[]; // Renamed from confidenceScores to clarify purpose
} {
  // Create a map of questionId -> response
  const responseMap = new Map<string, YesNoResponse>();
  responses.forEach(response => {
    responseMap.set(response.questionId, response);
  });

  const idealAnswers: number[] = [];
  const userResponses: number[] = [];
  const probabilityScores: number[] = [];

  // Process in question order
  questions.forEach(question => {
    const response = responseMap.get(question.id);
    if (response) {
      idealAnswers.push(normalizeIdealAnswer(question.idealAnswer));
      userResponses.push(response.userResponse);
      
      // Calculate probability score that encodes direction + confidence
      // If user said Yes (1): score = confidence/100
      // If user said No (0): score = 1 - confidence/100
      const probabilityScore = response.userResponse === 1
        ? normalizeConfidence(response.confidence)
        : 1 - normalizeConfidence(response.confidence);
      
      probabilityScores.push(probabilityScore);
    }
  });

  return { idealAnswers, userResponses, probabilityScores };
}

/**
 * Calculate yes-saying tendency percentage
 * This measures how often the user said "Yes" weighted by confidence
 */
export function calculateYesTendency(responses: YesNoResponse[]): number {
  if (responses.length === 0) return 0;

  const yesResponses = responses.filter(r => r.userResponse === 1);
  const weightedYesSum = yesResponses.reduce((sum, r) => sum + r.confidence, 0);
  const maxPossible = responses.length * 100;

  return (weightedYesSum / maxPossible) * 100;
}
