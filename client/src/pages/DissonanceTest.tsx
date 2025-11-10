import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ThemeToggle from "@/components/ThemeToggle";
import OmSymbol from "@/components/OmSymbol";
import { Home, CheckCircle } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { countWords } from "@/lib/wordCount";

const MIN_WORDS = 15;
const MAX_WORDS = 40;

export default function DissonanceTest() {
  const [cognition1, setCognition1] = useState("");
  const [cognition2, setCognition2] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  const submitMutation = useMutation({
    mutationFn: async (data: { cognition1: string; cognition2: string }) => {
      return await apiRequest("POST", "/api/dissonance-submissions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dissonance-submissions"] });
      setSubmitted(true);
      toast({
        title: "Submission Received",
        description: "Your cognitive dissonance assessment has been submitted for expert review.",
      });
    },
    onError: () => {
      toast({
        title: "Submission Failed",
        description: "There was an error submitting your assessment.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!cognition1.trim() || !cognition2.trim()) {
      toast({
        title: "Incomplete Form",
        description: "Please fill in both cognitions before submitting.",
        variant: "destructive",
      });
      return;
    }
    
    const wordCount1 = countWords(cognition1);
    const wordCount2 = countWords(cognition2);
    
    if (wordCount1 < MIN_WORDS || wordCount1 > MAX_WORDS) {
      toast({
        title: "Word count requirement not met",
        description: `Cognition 1 must be between ${MIN_WORDS} and ${MAX_WORDS} words. Current: ${wordCount1} words.`,
        variant: "destructive",
      });
      return;
    }
    
    if (wordCount2 < MIN_WORDS || wordCount2 > MAX_WORDS) {
      toast({
        title: "Word count requirement not met",
        description: `Cognition 2 must be between ${MIN_WORDS} and ${MAX_WORDS} words. Current: ${wordCount2} words.`,
        variant: "destructive",
      });
      return;
    }
    
    submitMutation.mutate({ cognition1, cognition2 });
  };

  const handleReset = () => {
    setCognition1("");
    setCognition2("");
    setSubmitted(false);
  };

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
              <h1 className="text-xl font-serif font-semibold">Cognitive Dissonance Test</h1>
            </div>
            <ThemeToggle />
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-6 py-12">
          <Card className="max-w-2xl mx-auto">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <CheckCircle className="w-16 h-16 text-primary" />
              </div>
              <CardTitle className="font-serif text-2xl">Submission Received</CardTitle>
              <CardDescription className="text-base">
                Your cognitive dissonance assessment has been submitted for expert review
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="p-4 rounded-lg border">
                  <p className="text-sm font-medium text-muted-foreground mb-2">Cognition 1</p>
                  <p className="text-sm">{cognition1}</p>
                </div>
                <div className="p-4 rounded-lg border">
                  <p className="text-sm font-medium text-muted-foreground mb-2">Cognition 2</p>
                  <p className="text-sm">{cognition2}</p>
                </div>
              </div>

              <div className="space-y-4 pt-4">
                <div className="text-sm text-muted-foreground space-y-2">
                  <p>✓ Your responses have been recorded</p>
                  <p>✓ An expert will analyze the relationship between your cognitions</p>
                  <p>✓ You will receive personalized feedback on any detected dissonance</p>
                </div>

                <Button onClick={handleReset} variant="outline" className="w-full" data-testid="button-submit-another">
                  Submit Another Assessment
                </Button>
              </div>
            </CardContent>
          </Card>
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
            <h1 className="text-xl font-serif font-semibold">Cognitive Dissonance Test</h1>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="space-y-8">
          <div className="text-center space-y-4 max-w-3xl mx-auto">
            <h2 className="text-4xl font-serif font-light">Explore Conflicting Beliefs</h2>
            <p className="text-muted-foreground leading-relaxed">
              Cognitive dissonance occurs when you hold two contradictory beliefs, values, or attitudes. 
              Enter two cognitions that might be in conflict, and receive expert analysis on the psychological 
              tension between them.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1.5">
                    <CardTitle className="font-serif">Cognition 1</CardTitle>
                    <CardDescription>
                      Describe a belief, value, or attitude you hold
                    </CardDescription>
                  </div>
                  {(() => {
                    const wordCount = countWords(cognition1);
                    const isValid = wordCount >= MIN_WORDS && wordCount <= MAX_WORDS;
                    const isEmpty = wordCount === 0;
                    
                    return (
                      <span 
                        className={`text-xs ${
                          isEmpty ? 'text-muted-foreground' : 
                          isValid ? 'text-secondary' : 'text-destructive'
                        }`}
                        data-testid="word-count-cognition1"
                      >
                        {wordCount} / {MIN_WORDS}-{MAX_WORDS}
                      </span>
                    );
                  })()}
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Example: I believe that environmental conservation is crucial for our planet's future..."
                  value={cognition1}
                  onChange={(e) => setCognition1(e.target.value)}
                  className="min-h-32"
                  data-testid="input-cognition1"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1.5">
                    <CardTitle className="font-serif">Cognition 2</CardTitle>
                    <CardDescription>
                      Describe another belief, value, or attitude (potentially conflicting)
                    </CardDescription>
                  </div>
                  {(() => {
                    const wordCount = countWords(cognition2);
                    const isValid = wordCount >= MIN_WORDS && wordCount <= MAX_WORDS;
                    const isEmpty = wordCount === 0;
                    
                    return (
                      <span 
                        className={`text-xs ${
                          isEmpty ? 'text-muted-foreground' : 
                          isValid ? 'text-secondary' : 'text-destructive'
                        }`}
                        data-testid="word-count-cognition2"
                      >
                        {wordCount} / {MIN_WORDS}-{MAX_WORDS}
                      </span>
                    );
                  })()}
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Example: I frequently purchase products with excessive packaging because they're more convenient..."
                  value={cognition2}
                  onChange={(e) => setCognition2(e.target.value)}
                  className="min-h-32"
                  data-testid="input-cognition2"
                />
              </CardContent>
            </Card>
          </div>

          <Card className="bg-muted/30">
            <CardHeader>
              <CardTitle className="font-serif text-lg">Understanding Cognitive Dissonance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>
                <strong>What is it?</strong> The mental discomfort experienced when holding conflicting beliefs, 
                values, or attitudes simultaneously.
              </p>
              <p>
                <strong>Why it matters:</strong> Identifying dissonance can help you understand internal conflicts 
                and make more aligned decisions.
              </p>
              <p>
                <strong>Expert analysis:</strong> Our experts will examine the relationship between your cognitions 
                and provide insights on any psychological tension.
              </p>
            </CardContent>
          </Card>

          <div className="flex justify-center">
            <Button 
              onClick={handleSubmit} 
              size="lg" 
              disabled={submitMutation.isPending}
              data-testid="button-submit"
            >
              {submitMutation.isPending ? "Submitting..." : "Submit for Expert Analysis"}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
