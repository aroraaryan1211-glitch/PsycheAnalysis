import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import ProgressIndicator from "@/components/ProgressIndicator";
import ConfidenceSlider from "@/components/ConfidenceSlider";
import ROCCurveChart from "@/components/ROCCurveChart";
import ThemeToggle from "@/components/ThemeToggle";
import OmSymbol from "@/components/OmSymbol";
import { Home, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { YesNoQuestion } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface QuestionResponse {
  answer: "yes" | "no" | null;
  confidence: number;
}

export default function YesNoTendency() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, QuestionResponse>>({});
  const [showResults, setShowResults] = useState(false);
  const { toast } = useToast();

  // Fetch questions from API
  const { data: questions, isLoading, error } = useQuery<YesNoQuestion[]>({
    queryKey: ["/api/yesno-questions"],
  });

  // Mutation to submit individual responses
  const submitResponseMutation = useMutation({
    mutationFn: async (data: { questionId: string; answer: string; confidence: number }) => {
      await apiRequest("POST", "/api/yesno-responses", data);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to submit response: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const currentQuestion = questions?.[currentQuestionIndex];
  const currentResponse = currentQuestion
    ? responses[currentQuestion.id] || { answer: null, confidence: 50 }
    : { answer: null, confidence: 50 };

  const handleAnswerChange = (answer: "yes" | "no") => {
    if (!currentQuestion) return;
    setResponses({
      ...responses,
      [currentQuestion.id]: { ...currentResponse, answer },
    });
  };

  const handleConfidenceChange = (confidence: number) => {
    if (!currentQuestion) return;
    setResponses({
      ...responses,
      [currentQuestion.id]: { ...currentResponse, confidence },
    });
  };

  const handleNext = () => {
    if (!questions) return;
    
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      calculateResults();
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const calculateResults = async () => {
    if (!questions) return;

    // Submit all responses to the backend
    const submissionPromises = questions.map((question) => {
      const response = responses[question.id];
      if (response && response.answer) {
        return submitResponseMutation.mutateAsync({
          questionId: question.id,
          answer: response.answer,
          confidence: response.confidence,
        });
      }
      return Promise.resolve();
    });

    try {
      await Promise.all(submissionPromises);
      await queryClient.invalidateQueries({ queryKey: ["/api/yesno-responses"] });
      toast({
        title: "Success",
        description: "Your responses have been submitted successfully.",
      });
      setShowResults(true);
    } catch (error) {
      // Error already handled by mutation's onError
      console.error("Error submitting responses:", error);
    }
  };

  // ROC curve calculation comparing user responses to ideal answers
  const generateROCData = () => {
    if (!questions || questions.length === 0) return [];
    
    // Generate ROC curve points based on confidence thresholds
    const data = [];
    
    for (let threshold = 0; threshold <= 100; threshold += 5) {
      let truePositives = 0;
      let falsePositives = 0;
      let trueNegatives = 0;
      let falseNegatives = 0;
      
      questions.forEach((question) => {
        const response = responses[question.id];
        const idealIsYes = question.idealAnswer;
        
        // If no response, treat as "no" with 0 confidence
        const userSaidYes = response?.answer === "yes";
        const confidence = response?.confidence ?? 0;
        
        // At this threshold, we predict "yes" if user said yes AND confidence >= threshold
        const predictYes = userSaidYes && confidence >= threshold;
        
        if (idealIsYes) {
          // Ideal answer is "yes"
          if (predictYes) {
            truePositives++; // Correctly predicted "yes"
          } else {
            falseNegatives++; // Missed a "yes" (said no or low confidence)
          }
        } else {
          // Ideal answer is "no"
          if (predictYes) {
            falsePositives++; // Incorrectly predicted "yes"
          } else {
            trueNegatives++; // Correctly predicted "no"
          }
        }
      });
      
      // Calculate rates
      const totalPositives = truePositives + falseNegatives; // Total ideal "yes"
      const totalNegatives = falsePositives + trueNegatives; // Total ideal "no"
      
      const tpr = totalPositives > 0 ? truePositives / totalPositives : 0;
      const fpr = totalNegatives > 0 ? falsePositives / totalNegatives : 0;
      
      data.push({ 
        fpr: Math.max(0, Math.min(1, fpr)), 
        tpr: Math.max(0, Math.min(1, tpr)), 
        threshold 
      });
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

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Loading questions...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card/50 backdrop-blur-sm">
          <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-home">
                <Home className="w-5 h-5" />
              </Button>
            </Link>
            <ThemeToggle />
          </div>
        </header>
        <main className="max-w-4xl mx-auto px-6 py-8">
          <Card>
            <CardHeader>
              <CardTitle>Error Loading Questions</CardTitle>
              <CardDescription>
                {error instanceof Error ? error.message : "Failed to load questions. Please try again later."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => window.location.reload()} data-testid="button-retry">
                Retry
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  // No questions available
  if (!questions || questions.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card/50 backdrop-blur-sm">
          <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-home">
                <Home className="w-5 h-5" />
              </Button>
            </Link>
            <ThemeToggle />
          </div>
        </header>
        <main className="max-w-4xl mx-auto px-6 py-8">
          <Card>
            <CardHeader>
              <CardTitle>No Questions Available</CardTitle>
              <CardDescription>
                There are no questions available for this test. Please contact the administrator.
              </CardDescription>
            </CardHeader>
          </Card>
        </main>
      </div>
    );
  }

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
              <Button 
                onClick={() => {
                  setShowResults(false);
                  setCurrentQuestionIndex(0);
                  setResponses({});
                }} 
                variant="outline" 
                data-testid="button-retake"
              >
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

          <ProgressIndicator current={currentQuestionIndex + 1} total={questions.length} />

          <Card>
            <CardHeader>
              <CardTitle className="font-serif text-xl">Question {currentQuestionIndex + 1}</CardTitle>
              <CardDescription className="text-base leading-relaxed pt-2">
                {currentQuestion?.question}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <RadioGroup
                value={currentResponse.answer || ""}
                onValueChange={(value) => handleAnswerChange(value as "yes" | "no")}
                disabled={submitResponseMutation.isPending}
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
              disabled={currentQuestionIndex === 0 || submitResponseMutation.isPending}
              data-testid="button-previous"
            >
              Previous
            </Button>

            <Button
              onClick={handleNext}
              disabled={!currentResponse.answer || submitResponseMutation.isPending}
              data-testid="button-next"
            >
              {submitResponseMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                currentQuestionIndex === questions.length - 1 ? "View Results" : "Next Question"
              )}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
