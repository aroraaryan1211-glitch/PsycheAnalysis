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
import { YesNoQuestion, YesNoResponse } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { calculateROC, calculateAccuracy, calculateTendencyStats } from "@/lib/rocCalculations";
import { prepareROCData, calculateYesTendency } from "@/lib/dataHelpers";

interface QuestionResponse {
  userResponse: 1 | 0 | null; // 1 for Yes, 0 for No
  confidence: number; // 0-100 scale (will be normalized to 0-1 for ROC)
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
    mutationFn: async (data: { questionId: string; userResponse: number; confidence: number }) => {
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
    ? responses[currentQuestion.id] || { userResponse: null, confidence: 50 }
    : { userResponse: null, confidence: 50 };

  const handleAnswerChange = (userResponse: 1 | 0) => {
    if (!currentQuestion) return;
    setResponses({
      ...responses,
      [currentQuestion.id]: { ...currentResponse, userResponse },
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
      if (response && response.userResponse !== null) {
        return submitResponseMutation.mutateAsync({
          questionId: question.id,
          userResponse: response.userResponse,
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

  // Query for submitted responses (used in results display)
  const { data: submittedResponses } = useQuery<YesNoResponse[]>({
    queryKey: ["/api/yesno-responses"],
    enabled: showResults, // Only fetch when showing results
  });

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

  // Results display
  if (showResults && questions && submittedResponses) {
    // Prepare data for ROC calculations (encodes direction + confidence)
    const { idealAnswers, userResponses, probabilityScores } = prepareROCData(questions, submittedResponses);
    
    // Calculate ROC curve and AUC using probability scores
    const { rocPoints, auc } = calculateROC(idealAnswers, probabilityScores);
    
    // Calculate accuracy and tendency stats
    const accuracy = calculateAccuracy(idealAnswers, userResponses);
    const yesTendency = calculateYesTendency(submittedResponses);
    
    // Calculate counts
    const yesCount = submittedResponses.filter(r => r.userResponse === 1).length;
    const noCount = submittedResponses.filter(r => r.userResponse === 0).length;
    const avgConfidence = submittedResponses.reduce((sum, r) => sum + r.confidence, 0) / submittedResponses.length;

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
              <h1 className="text-xl font-serif font-semibold">Results: Yes/No Tendency Analysis</h1>
            </div>
            <ThemeToggle />
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-6 py-8">
          <div className="space-y-8">
            {/* Summary Statistics */}
            <Card>
              <CardHeader>
                <CardTitle className="font-serif text-2xl">Decision Pattern Summary</CardTitle>
                <CardDescription>
                  Analysis of your yes/no response tendencies and alignment with ideal framework
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="text-center p-6 rounded-lg bg-muted/30">
                    <div className="text-5xl font-bold text-primary" data-testid="text-accuracy">
                      {accuracy.toFixed(1)}%
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">Accuracy</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Your decision pattern aligns {accuracy.toFixed(1)}% with the ideal moral framework
                    </p>
                  </div>
                  
                  <div className="text-center p-6 rounded-lg bg-muted/30">
                    <div className="text-5xl font-bold text-secondary" data-testid="text-auc-score">
                      {auc.toFixed(3)}
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">AUC Score</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Area Under ROC Curve (1.0 = perfect classifier)
                    </p>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4 pt-4">
                  <Card>
                    <CardContent className="pt-6 text-center">
                      <div className="text-3xl font-semibold" data-testid="text-yes-tendency">
                        {yesTendency.toFixed(1)}%
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">Yes-Saying Tendency</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        You tend to say Yes in {yesTendency.toFixed(1)}% of scenarios
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6 text-center">
                      <div className="text-3xl font-semibold text-green-600 dark:text-green-400" data-testid="text-yes-count">
                        {yesCount}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">Yes Responses</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6 text-center">
                      <div className="text-3xl font-semibold text-red-600 dark:text-red-400" data-testid="text-no-count">
                        {noCount}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">No Responses</p>
                    </CardContent>
                  </Card>
                </div>

                <div className="text-center pt-2">
                  <p className="text-sm text-muted-foreground">
                    Average Confidence: <span className="font-semibold" data-testid="text-avg-confidence">{avgConfidence.toFixed(0)}%</span>
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* ROC Curve Visualization */}
            <Card>
              <CardContent className="pt-6">
                <ROCCurveChart rocPoints={rocPoints} auc={auc} />
              </CardContent>
            </Card>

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
                value={currentResponse.userResponse !== null ? String(currentResponse.userResponse) : ""}
                onValueChange={(value) => handleAnswerChange(Number(value) as 1 | 0)}
                disabled={submitResponseMutation.isPending}
              >
                <div className="flex items-center space-x-3 p-4 rounded-lg border hover-elevate">
                  <RadioGroupItem value="1" id="yes" data-testid="radio-yes" />
                  <Label htmlFor="yes" className="flex-1 cursor-pointer text-base">Yes</Label>
                </div>
                <div className="flex items-center space-x-3 p-4 rounded-lg border hover-elevate">
                  <RadioGroupItem value="0" id="no" data-testid="radio-no" />
                  <Label htmlFor="no" className="flex-1 cursor-pointer text-base">No</Label>
                </div>
              </RadioGroup>

              {currentResponse.userResponse !== null && (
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
              disabled={currentResponse.userResponse === null || submitResponseMutation.isPending}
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
