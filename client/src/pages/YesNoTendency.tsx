import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import ProgressIndicator from "@/components/ProgressIndicator";
import ConfidenceSlider from "@/components/ConfidenceSlider";
import ROCCurveChart from "@/components/ROCCurveChart";
import ThemeToggle from "@/components/ThemeToggle";
import OmSymbol from "@/components/OmSymbol";
import { Home } from "lucide-react";
import { Link } from "wouter";

interface QuestionResponse {
  answer: "yes" | "no" | null;
  confidence: number;
}

export default function YesNoTendency() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState<Record<number, QuestionResponse>>({});
  const [showResults, setShowResults] = useState(false);

  // Mock questions - admin will customize these
  const questions = [
    "Do you often agree with others to avoid conflict?",
    "Do you find it difficult to say no to requests?",
    "Do you prefer to maintain harmony in social situations?",
    "Do you tend to defer to authority figures?",
    "Do you often change your opinion based on others' reactions?",
    "Do you avoid expressing disagreement in group settings?",
    "Do you feel uncomfortable when someone disagrees with you?",
    "Do you prioritize others' needs over your own?",
  ];

  const currentResponse = responses[currentQuestion] || { answer: null, confidence: 50 };

  const handleAnswerChange = (answer: "yes" | "no") => {
    setResponses({
      ...responses,
      [currentQuestion]: { ...currentResponse, answer },
    });
  };

  const handleConfidenceChange = (confidence: number) => {
    setResponses({
      ...responses,
      [currentQuestion]: { ...currentResponse, confidence },
    });
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      calculateResults();
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const calculateResults = () => {
    console.log("Calculating ROC curve...", responses);
    setShowResults(true);
  };

  // Mock ROC data calculation
  const generateROCData = () => {
    const yesResponses = Object.values(responses).filter(r => r.answer === "yes");
    const totalResponses = Object.values(responses).length;
    
    // Generate ROC curve points based on confidence thresholds
    const data = [];
    for (let threshold = 0; threshold <= 100; threshold += 5) {
      const tp = yesResponses.filter(r => r.confidence >= threshold).length;
      const fp = totalResponses - yesResponses.length;
      const tpr = yesResponses.length > 0 ? tp / yesResponses.length : 0;
      const fpr = fp > 0 ? (totalResponses - yesResponses.length - fp) / fp : 0;
      
      data.push({ fpr: Math.max(0, Math.min(1, fpr)), tpr: Math.max(0, Math.min(1, tpr)), threshold });
    }
    return data.sort((a, b) => a.fpr - b.fpr);
  };

  const calculateYesTendency = () => {
    const yesResponses = Object.values(responses).filter(r => r.answer === "yes");
    if (yesResponses.length === 0) return 0;
    
    const weightedSum = yesResponses.reduce((sum, r) => sum + r.confidence, 0);
    const maxPossible = Object.values(responses).length * 100;
    return (weightedSum / maxPossible) * 100;
  };

  if (showResults) {
    const yesTendency = calculateYesTendency();
    const rocData = generateROCData();
    const auc = 0.5 + (yesTendency / 200); // Simplified AUC calculation

    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card/50 backdrop-blur-sm">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-home">
                <Home className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              <OmSymbol size="sm" className="text-secondary" />
              <h1 className="text-xl font-serif font-semibold">Results: Yes/No Tendency</h1>
            </div>
            <ThemeToggle />
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-6 py-8">
          <div className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle className="font-serif text-2xl">Your Response Analysis</CardTitle>
                <CardDescription>
                  Weighted confidence-based yes-saying tendency score
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-6xl font-bold text-primary" data-testid="text-tendency-score">
                      {yesTendency.toFixed(1)}%
                    </div>
                    <p className="text-muted-foreground mt-2">Yes-Saying Tendency Score</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4 pt-4">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-2xl font-semibold" data-testid="text-yes-count">
                        {Object.values(responses).filter(r => r.answer === "yes").length}
                      </div>
                      <p className="text-sm text-muted-foreground">Yes Responses</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-2xl font-semibold" data-testid="text-no-count">
                        {Object.values(responses).filter(r => r.answer === "no").length}
                      </div>
                      <p className="text-sm text-muted-foreground">No Responses</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-2xl font-semibold" data-testid="text-avg-confidence">
                        {(Object.values(responses).reduce((sum, r) => sum + r.confidence, 0) / Object.values(responses).length).toFixed(0)}%
                      </div>
                      <p className="text-sm text-muted-foreground">Avg Confidence</p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            <ROCCurveChart data={rocData} auc={auc} />

            <div className="flex justify-center">
              <Button onClick={() => setShowResults(false)} variant="outline" data-testid="button-retake">
                Retake Test
              </Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" size="icon" data-testid="button-home">
              <Home className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <OmSymbol size="sm" className="text-secondary" />
            <h1 className="text-xl font-serif font-semibold">Yes/No Response Tendency</h1>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-serif font-light">Response Pattern Assessment</h2>
            <p className="text-muted-foreground">
              Answer each question and indicate your confidence level
            </p>
          </div>

          <ProgressIndicator current={currentQuestion + 1} total={questions.length} />

          <Card>
            <CardHeader>
              <CardTitle className="font-serif text-xl">Question {currentQuestion + 1}</CardTitle>
              <CardDescription className="text-base leading-relaxed pt-2">
                {questions[currentQuestion]}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <RadioGroup
                value={currentResponse.answer || ""}
                onValueChange={(value) => handleAnswerChange(value as "yes" | "no")}
              >
                <div className="flex items-center space-x-3 p-4 rounded-lg border hover-elevate">
                  <RadioGroupItem value="yes" id="yes" data-testid="radio-yes" />
                  <Label htmlFor="yes" className="flex-1 cursor-pointer text-base">Yes</Label>
                </div>
                <div className="flex items-center space-x-3 p-4 rounded-lg border hover-elevate">
                  <RadioGroupItem value="no" id="no" data-testid="radio-no" />
                  <Label htmlFor="no" className="flex-1 cursor-pointer text-base">No</Label>
                </div>
              </RadioGroup>

              {currentResponse.answer && (
                <ConfidenceSlider
                  value={currentResponse.confidence}
                  onChange={handleConfidenceChange}
                  label="How confident are you in this answer?"
                />
              )}
            </CardContent>
          </Card>

          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
              data-testid="button-previous"
            >
              Previous
            </Button>

            <Button
              onClick={handleNext}
              disabled={!currentResponse.answer}
              data-testid="button-next"
            >
              {currentQuestion === questions.length - 1 ? "View Results" : "Next Question"}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
