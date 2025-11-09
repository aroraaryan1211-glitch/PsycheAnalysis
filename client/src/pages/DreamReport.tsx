import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ProgressIndicator from "@/components/ProgressIndicator";
import ThemeToggle from "@/components/ThemeToggle";
import OmSymbol from "@/components/OmSymbol";
import { Home } from "lucide-react";
import { Link } from "wouter";

export default function DreamReport() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState<Record<number, string>>({});

  // Mock questions - admin will customize these
  const questions = [
    {
      id: 1,
      question: "Describe your most recent dream in as much detail as you can remember.",
      placeholder: "Include setting, characters, emotions, and events...",
    },
    {
      id: 2,
      question: "What emotions did you experience during the dream?",
      placeholder: "Fear, joy, confusion, excitement...",
    },
    {
      id: 3,
      question: "Are there any recurring themes or symbols in your dreams?",
      placeholder: "Describe patterns you've noticed...",
    },
    {
      id: 4,
      question: "What was happening in your life when you had this dream?",
      placeholder: "Recent events, stressors, or changes...",
    },
    {
      id: 5,
      question: "How did you feel when you woke up from the dream?",
      placeholder: "Describe your immediate emotional state...",
    },
  ];

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = () => {
    console.log("Dream report responses:", responses);
    alert("Dream report submitted! Your responses will be analyzed and results will be provided.");
  };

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

          <Card>
            <CardHeader>
              <CardTitle className="font-serif">Question {currentQuestion + 1}</CardTitle>
              <CardDescription className="text-base leading-relaxed">
                {questions[currentQuestion].question}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder={questions[currentQuestion].placeholder}
                value={responses[currentQuestion] || ""}
                onChange={(e) => setResponses({ ...responses, [currentQuestion]: e.target.value })}
                className="min-h-40 resize-y"
                data-testid={`input-question-${currentQuestion}`}
              />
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

            {currentQuestion === questions.length - 1 ? (
              <Button onClick={handleSubmit} data-testid="button-submit">
                Submit for Analysis
              </Button>
            ) : (
              <Button onClick={handleNext} data-testid="button-next">
                Next Question
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
