// ROC Curve and AUC calculations following sklearn methodology

export interface ROCPoint {
  fpr: number; // False Positive Rate
  tpr: number; // True Positive Rate
  threshold: number;
}

export interface ROCResult {
  rocPoints: ROCPoint[];
  auc: number;
}

/**
 * Calculate ROC curve following sklearn.metrics.roc_curve methodology
 * @param yTrue - Ground truth binary labels (1 for positive class, 0 for negative)
 * @param yScore - Confidence scores (0-1 range, higher means more confident in positive class)
 * @returns ROC curve points and thresholds
 */
export function calculateROCCurve(yTrue: number[], yScore: number[]): ROCPoint[] {
  if (yTrue.length !== yScore.length) {
    throw new Error('yTrue and yScore must have the same length');
  }

  // Create array of [score, label] pairs and sort by score descending
  const pairs = yTrue.map((label, i) => ({ score: yScore[i], label }));
  pairs.sort((a, b) => b.score - a.score);

  // Get unique thresholds (scores) in descending order
  const uniqueScores = Array.from(new Set(yScore)).sort((a, b) => b - a);
  
  // Add a threshold below minimum to ensure we get (0,0) point
  const thresholds = [Infinity, ...uniqueScores, -Infinity];

  const rocPoints: ROCPoint[] = [];

  // Count total positives and negatives
  const totalPositives = yTrue.filter(y => y === 1).length;
  const totalNegatives = yTrue.filter(y => y === 0).length;

  // For each threshold, calculate TPR and FPR
  for (const threshold of thresholds) {
    let tp = 0; // True Positives
    let fp = 0; // False Positives

    // Count predictions >= threshold as positive predictions
    for (let i = 0; i < pairs.length; i++) {
      if (pairs[i].score >= threshold) {
        if (pairs[i].label === 1) {
          tp++;
        } else {
          fp++;
        }
      }
    }

    const tpr = totalPositives > 0 ? tp / totalPositives : 0;
    const fpr = totalNegatives > 0 ? fp / totalNegatives : 0;

    rocPoints.push({ fpr, tpr, threshold });
  }

  // Remove duplicate points (keep unique FPR/TPR combinations)
  const uniquePoints: ROCPoint[] = [];
  const seen = new Set<string>();
  
  for (const point of rocPoints) {
    const key = `${point.fpr},${point.tpr}`;
    if (!seen.has(key)) {
      seen.add(key);
      uniquePoints.push(point);
    }
  }

  // Sort by FPR (should already be sorted, but ensure it)
  uniquePoints.sort((a, b) => a.fpr - b.fpr);

  return uniquePoints;
}

/**
 * Calculate Area Under the ROC Curve using trapezoidal rule
 * This follows sklearn.metrics.auc methodology
 * @param rocPoints - Array of ROC points sorted by FPR
 * @returns AUC value between 0 and 1
 */
export function calculateAUC(rocPoints: ROCPoint[]): number {
  if (rocPoints.length < 2) {
    return 0;
  }

  let auc = 0;
  
  // Trapezoidal rule: sum of (x2-x1) * (y1+y2)/2
  for (let i = 1; i < rocPoints.length; i++) {
    const x1 = rocPoints[i - 1].fpr;
    const x2 = rocPoints[i].fpr;
    const y1 = rocPoints[i - 1].tpr;
    const y2 = rocPoints[i].tpr;
    
    // Add area of trapezoid
    auc += (x2 - x1) * (y1 + y2) / 2;
  }

  return auc;
}

/**
 * Calculate complete ROC curve with AUC
 * @param yTrue - Ground truth binary labels (1 for positive, 0 for negative)
 * @param yScore - Confidence scores (0-1 range)
 * @returns ROC curve points and AUC score
 */
export function calculateROC(yTrue: number[], yScore: number[]): ROCResult {
  const rocPoints = calculateROCCurve(yTrue, yScore);
  const auc = calculateAUC(rocPoints);
  
  return { rocPoints, auc };
}

/**
 * Calculate accuracy (percentage of correct predictions)
 * @param yTrue - Ground truth binary labels
 * @param yPred - Predicted binary labels
 * @returns Accuracy as percentage (0-100)
 */
export function calculateAccuracy(yTrue: number[], yPred: number[]): number {
  if (yTrue.length !== yPred.length || yTrue.length === 0) {
    return 0;
  }

  const correct = yTrue.filter((label, i) => label === yPred[i]).length;
  return (correct / yTrue.length) * 100;
}

/**
 * Calculate summary statistics for Yes/No tendency analysis
 */
export interface TendencyStats {
  yesPercentage: number; // % of times user said Yes
  alignmentPercentage: number; // % agreement with ideal responses (accuracy)
  totalQuestions: number;
  correctAnswers: number;
  auc: number;
}

export function calculateTendencyStats(
  idealResponses: number[],
  userResponses: number[],
  confidenceScores: number[]
): TendencyStats {
  const totalQuestions = userResponses.length;
  const yesCount = userResponses.filter(r => r === 1).length;
  const yesPercentage = (yesCount / totalQuestions) * 100;
  
  const accuracy = calculateAccuracy(idealResponses, userResponses);
  const correctAnswers = Math.round((accuracy / 100) * totalQuestions);
  
  const { auc } = calculateROC(idealResponses, confidenceScores);
  
  return {
    yesPercentage,
    alignmentPercentage: accuracy,
    totalQuestions,
    correctAnswers,
    auc
  };
}
