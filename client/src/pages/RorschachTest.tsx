import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import ProgressIndicator from "@/components/ProgressIndicator";
import ThemeToggle from "@/components/ThemeToggle";
import { ChevronLeft, ChevronRight, Home, Loader2 } from "lucide-react";
import { Link } from "wouter";
import OmSymbol from "@/components/OmSymbol";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { TestImage } from "@shared/schema";

export default function RorschachTest() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [testType, setTestType] = useState<"rorschach" | "tat" | null>(null);
  const { toast } = useToast();

  const { data: testImages, isLoading, error } = useQuery<TestImage[]>({
    queryKey: [`/api/test-images/${testType}`],
    enabled: !!testType,
  });

  const submitMutation = useMutation({
    mutationFn: async (responses: Record<string, string>) => {
      const promises = Object.entries(responses).map(([imageId, response]) =>
        apiRequest("POST", "/api/image-responses", { imageId, response })
      );
      await Promise.all(promises);
    },
    onSuccess: () => {
      toast({
        title: "Test completed!",
        description: "Your responses have been saved for analysis.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/image-responses"] });
      setResponses({});
      setCurrentIndex(0);
      setTestType(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error submitting responses",
        description: error.message || "Failed to save your responses. Please try again.",
        variant: "destructive",
      });
    },
  });

  const currentData = testImages || [];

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
    if (Object.keys(responses).length === 0) {
      toast({
        title: "No responses recorded",
        description: "Please provide at least one response before submitting.",
        variant: "destructive",
      });
      return;
    }
    submitMutation.mutate(responses);
  };

  if (isLoading) {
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
            <div className="flex items-center justify-center gap-3 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Loading test images...</span>
            </div>
            <Card>
              <CardHeader>
                <Skeleton className="h-8 w-32" />
              </CardHeader>
              <CardContent className="space-y-6">
                <Skeleton className="aspect-square w-full rounded-xl" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-32 w-full" />
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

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
          <Card>
            <CardHeader>
              <CardTitle className="text-destructive">Error Loading Test</CardTitle>
              <CardDescription>
                {(error as Error).message || "Failed to load test images. Please try again later."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => setTestType(null)} variant="outline">
                Back to Test Selection
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (!currentData.length) {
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
          <Card>
            <CardHeader>
              <CardTitle>No Test Images Available</CardTitle>
              <CardDescription>
                There are no images available for this test yet. Please check back later or contact the administrator.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => setTestType(null)} variant="outline">
                Back to Test Selection
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const currentImage = currentData[currentIndex];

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
              {testType === "tat" && currentImage.question && (
                <CardDescription className="text-base">
                  {currentImage.question}
                </CardDescription>
              )}
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="aspect-square bg-muted rounded-xl flex items-center justify-center border-2 border-dashed">
                <p className="text-muted-foreground text-center px-8">
                  <span className="text-sm font-mono break-all">{currentImage.imageUrl}</span>
                  <br />
                  <span className="text-sm mt-2 block">(Actual image will be displayed here)</span>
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
                  value={responses[currentImage.id] || ""}
                  onChange={(e) => setResponses({ ...responses, [currentImage.id]: e.target.value })}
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
              disabled={currentIndex === 0 || submitMutation.isPending}
              data-testid="button-previous"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>

            {currentIndex === currentData.length - 1 ? (
              <Button 
                onClick={handleSubmit} 
                disabled={submitMutation.isPending}
                data-testid="button-submit"
              >
                {submitMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Responses"
                )}
              </Button>
            ) : (
              <Button 
                onClick={handleNext}
                disabled={submitMutation.isPending}
                data-testid="button-next"
              >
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
