import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ProgressIndicator from "@/components/ProgressIndicator";
import ThemeToggle from "@/components/ThemeToggle";
import { ChevronLeft, ChevronRight, Home } from "lucide-react";
import { Link } from "wouter";
import OmSymbol from "@/components/OmSymbol";

export default function RorschachTest() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [responses, setResponses] = useState<Record<number, string>>({});
  const [testType, setTestType] = useState<"rorschach" | "tat" | null>(null);

  // Mock data - user will provide actual images
  const rorschachImages = [
    { id: 1, placeholder: "Rorschach Inkblot #1" },
    { id: 2, placeholder: "Rorschach Inkblot #2" },
    { id: 3, placeholder: "Rorschach Inkblot #3" },
  ];

  const tatImages = [
    { id: 1, placeholder: "TAT Image #1", question: "What do you think is happening in this scene?" },
    { id: 2, placeholder: "TAT Image #2", question: "What led up to this moment?" },
    { id: 3, placeholder: "TAT Image #3", question: "How will this situation resolve?" },
  ];

  const currentData = testType === "rorschach" ? rorschachImages : tatImages;

  if (!testType) {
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
              <h1 className="text-xl font-serif font-semibold">Reveal Unconscious Desires</h1>
            </div>
            <ThemeToggle />
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-6 py-12">
          <div className="space-y-8">
            <div className="text-center space-y-4">
              <h2 className="text-3xl font-serif font-light">Choose Assessment Type</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Select which projective test you'd like to complete
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Card className="hover-elevate active-elevate-2 cursor-pointer" onClick={() => setTestType("rorschach")}>
                <CardHeader>
                  <CardTitle className="font-serif">Rorschach Inkblot Test</CardTitle>
                  <CardDescription>
                    Interpret abstract inkblot patterns to reveal unconscious thoughts and feelings
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full" data-testid="button-start-rorschach">Begin Rorschach</Button>
                </CardContent>
              </Card>

              <Card className="hover-elevate active-elevate-2 cursor-pointer" onClick={() => setTestType("tat")}>
                <CardHeader>
                  <CardTitle className="font-serif">Thematic Apperception Test</CardTitle>
                  <CardDescription>
                    Tell stories about ambiguous scenes to explore underlying motivations
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full" data-testid="button-start-tat">Begin TAT</Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const handleNext = () => {
    if (currentIndex < currentData.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleSubmit = () => {
    console.log("Test responses:", responses);
    alert("Test completed! Responses saved for analysis.");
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
            <h1 className="text-xl font-serif font-semibold">
              {testType === "rorschach" ? "Rorschach Test" : "TAT Test"}
            </h1>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="space-y-8">
          <ProgressIndicator current={currentIndex + 1} total={currentData.length} />

          <Card>
            <CardHeader>
              <CardTitle className="font-serif">
                {testType === "rorschach" 
                  ? `Inkblot ${currentIndex + 1}`
                  : `Scene ${currentIndex + 1}`
                }
              </CardTitle>
              {testType === "tat" && (
                <CardDescription className="text-base">
                  {(currentData[currentIndex] as typeof tatImages[0]).question}
                </CardDescription>
              )}
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="aspect-square bg-muted rounded-xl flex items-center justify-center border-2 border-dashed">
                <p className="text-muted-foreground text-center px-8">
                  {currentData[currentIndex].placeholder}
                  <br />
                  <span className="text-sm">(Admin will upload actual image)</span>
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">
                  {testType === "rorschach" 
                    ? "What do you see in this image?" 
                    : "Your Response"
                  }
                </label>
                <Textarea
                  placeholder="Describe what you perceive..."
                  value={responses[currentIndex] || ""}
                  onChange={(e) => setResponses({ ...responses, [currentIndex]: e.target.value })}
                  className="min-h-32 resize-y"
                  data-testid="input-response"
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentIndex === 0}
              data-testid="button-previous"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>

            {currentIndex === currentData.length - 1 ? (
              <Button onClick={handleSubmit} data-testid="button-submit">
                Submit Responses
              </Button>
            ) : (
              <Button onClick={handleNext} data-testid="button-next">
                Next
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
