import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ThemeToggle from "@/components/ThemeToggle";
import OmSymbol from "@/components/OmSymbol";
import { Home, CheckCircle } from "lucide-react";
import { Link } from "wouter";

export default function DissonanceTest() {
  const [cognition1, setCognition1] = useState("");
  const [cognition2, setCognition2] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submissionId] = useState(() => Math.random().toString(36).substring(7).toUpperCase());

  const handleSubmit = () => {
    console.log("Dissonance test submission:", { cognition1, cognition2 });
    setSubmitted(true);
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
              <div className="p-4 rounded-lg border bg-muted/50">
                <p className="text-sm text-muted-foreground mb-1">Submission ID</p>
                <p className="font-mono text-lg font-semibold" data-testid="text-submission-id">
                  {submissionId}
                </p>
              </div>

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
                <CardTitle className="font-serif">Cognition 1</CardTitle>
                <CardDescription>
                  Describe a belief, value, or attitude you hold
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Example: I believe that environmental conservation is crucial for our planet's future..."
                  value={cognition1}
                  onChange={(e) => setCognition1(e.target.value)}
                  className="min-h-40 resize-y"
                  data-testid="input-cognition-1"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Cognition 2</CardTitle>
                <CardDescription>
                  Describe another belief, value, or attitude that might conflict
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Example: I frequently use single-use plastics and drive a gas-powered vehicle daily..."
                  value={cognition2}
                  onChange={(e) => setCognition2(e.target.value)}
                  className="min-h-40 resize-y"
                  data-testid="input-cognition-2"
                />
              </CardContent>
            </Card>
          </div>

          <Card className="max-w-3xl mx-auto">
            <CardHeader>
              <CardTitle className="font-serif">Understanding Cognitive Dissonance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <p>
                When you hold conflicting cognitions, your mind experiences psychological discomfort. 
                This discomfort often motivates us to:
              </p>
              <ul className="list-disc list-inside space-y-2 pl-4">
                <li>Change one of the beliefs to reduce conflict</li>
                <li>Add new cognitions to justify the discrepancy</li>
                <li>Reduce the importance of one cognition</li>
                <li>Avoid information that increases dissonance</li>
              </ul>
            </CardContent>
          </Card>

          <div className="flex justify-center">
            <Button
              onClick={handleSubmit}
              disabled={!cognition1.trim() || !cognition2.trim()}
              size="lg"
              className="min-w-64"
              data-testid="button-submit"
            >
              Submit for Expert Analysis
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
