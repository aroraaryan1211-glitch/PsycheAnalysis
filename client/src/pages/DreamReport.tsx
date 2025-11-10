import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ProgressIndicator from "@/components/ProgressIndicator";
import ThemeToggle from "@/components/ThemeToggle";
import OmSymbol from "@/components/OmSymbol";
import { Home, CheckCircle } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { MIN_WORDS, MAX_WORDS, countWords } from "@/lib/wordCount";
import type { DreamQuestion } from "@shared/schema";

export default function DreamReport() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  const { data: questions, isLoading } = useQuery<DreamQuestion[]>({
    queryKey: ["/api/dream-questions"],
  });

  const submitMutation = useMutation({
    mutationFn: async (data: { responses: string }) => {
      return await apiRequest("POST", "/api/dream-submissions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dream-submissions"] });
      setSubmitted(true);
      toast({
        title: "Dream Report Submitted",
        description: "Your responses have been submitted for analysis.",
      });
    },
    onError: () => {
      toast({
        title: "Submission Failed",
        description: "There was an error submitting your dream report.",
        variant: "destructive",
      });
    },
  });

  const handleNext = () => {
    if (!questions) return;
    
    const currentQuestionId = questions[currentQuestion].id;
    const currentResponse = responses[currentQuestionId] || '';
    
    if (currentResponse.trim() !== '') {
      const wordCount = countWords(currentResponse);
      if (wordCount < MIN_WORDS || wordCount > MAX_WORDS) {
        toast({
          title: "Word count requirement not met",
          description: `Your response must be between ${MIN_WORDS} and ${MAX_WORDS} words. Current: ${wordCount} words.`,
          variant: "destructive",
        });
        return;
      }
    }
    
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handleSkip = () => {
    if (!questions) return;
    
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      toast({
        title: "Question skipped",
        description: "You can return to answer this question later.",
      });
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = () => {
    if (!questions) return;
    
    // Allow submission with skipped questions
    // Only validate that answered questions meet word count requirements
    const responsesJson = JSON.stringify(responses);
    submitMutation.mutate({ responses: responsesJson });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading questions...</p>
      </div>
    );
  }

  if (!questions || questions.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">No questions available</p>
      </div>
    );
  }

  if (submitted) {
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
              <h1 className="text-xl font-serif font-semibold">Dream Report</h1>
            </div>
            <ThemeToggle />
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-6 py-12">
          <Card className="max-w-2xl mx-auto relative overflow-hidden">
            {/* Om halo background */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
              <OmSymbol size="xl" className="text-secondary opacity-30" />
            </div>
            
            <CardHeader className="text-center relative z-10">
              <div className="flex justify-center mb-4">
                <CheckCircle className="w-16 h-16 text-primary" />
              </div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <OmSymbol size="xs" className="text-secondary opacity-60" />
                <CardTitle className="font-serif text-2xl">Dream Report Submitted</CardTitle>
                <OmSymbol size="xs" className="text-secondary opacity-60" />
              </div>
              <CardDescription className="text-base">
                Your dream analysis has been submitted for expert review
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 relative z-10">
              <p className="text-sm text-muted-foreground text-center">
                An expert will analyze your dream responses and provide personalized insights.
              </p>
              <Button onClick={() => window.location.href = "/"} className="w-full" data-testid="button-return-home">
                Return to Home
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const currentQ = questions[currentQuestion];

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
            <h1 className="text-xl font-serif font-semibold">Dream Report</h1>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-serif font-light">Dream Analysis Questionnaire</h2>
            <p className="text-muted-foreground">
              Answer the following questions to receive personalized dream interpretation
            </p>
          </div>

          <ProgressIndicator current={currentQuestion + 1} total={questions.length} />

          <Card className="relative overflow-hidden">
            {/* Subtle watermark Om */}
            <div className="absolute bottom-2 right-2 pointer-events-none">
              <OmSymbol size="lg" className="text-secondary opacity-[0.08]" />
            </div>
            
            <CardHeader className="relative z-10">
              <CardTitle className="font-serif">Question {currentQuestion + 1}</CardTitle>
              <CardDescription className="text-base leading-relaxed">
                {currentQ.question}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 relative z-10">
              <div className="space-y-2">
                <div className="flex items-center justify-end">
                  {(() => {
                    const wordCount = countWords(responses[currentQ.id] || '');
                    const isValid = wordCount >= MIN_WORDS && wordCount <= MAX_WORDS;
                    const isEmpty = wordCount === 0;
                    
                    return (
                      <span 
                        className={`text-xs ${
                          isEmpty ? 'text-muted-foreground' : 
                          isValid ? 'text-secondary' : 'text-destructive'
                        }`}
                        data-testid="word-count"
                      >
                        {wordCount} / {MIN_WORDS}-{MAX_WORDS} words
                      </span>
                    );
                  })()}
                </div>
                <Textarea
                  placeholder="Share your thoughts..."
                  value={responses[currentQ.id] || ""}
                  onChange={(e) => setResponses({ ...responses, [currentQ.id]: e.target.value })}
                  className="min-h-40 resize-y"
                  data-testid={`input-question-${currentQuestion}`}
                />
              </div>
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

            <div className="flex gap-2">
              {currentQuestion === questions.length - 1 ? (
                <Button 
                  onClick={handleSubmit} 
                  disabled={submitMutation.isPending}
                  data-testid="button-submit"
                >
                  {submitMutation.isPending ? "Submitting..." : "Submit for Analysis"}
                </Button>
              ) : (
                <>
                  <Button 
                    variant="ghost" 
                    onClick={handleSkip}
                    data-testid="button-skip"
                  >
                    Skip Question
                  </Button>
                  <Button onClick={handleNext} data-testid="button-next">
                    Next Question
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
