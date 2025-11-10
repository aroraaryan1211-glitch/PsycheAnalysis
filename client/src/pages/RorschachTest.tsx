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
import { MIN_WORDS, MAX_WORDS, countWords } from "@/lib/wordCount";
import type { TestImage } from "@shared/schema";

export default function RorschachTest() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const { toast } = useToast();

  const { data: testImages, isLoading, error } = useQuery<TestImage[]>({
    queryKey: ["/api/test-images/rorschach"],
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

  const handleNext = () => {
    const currentImage = currentData[currentIndex];
    const currentResponse = responses[currentImage.id] || '';
    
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
    
    // Validate all responses have correct word count
    const invalidResponses = Object.entries(responses)
      .filter(([_, response]) => {
        const wordCount = countWords(response);
        return wordCount < MIN_WORDS || wordCount > MAX_WORDS;
      });
    
    if (invalidResponses.length > 0) {
      toast({
        title: "Word count requirement not met",
        description: `All responses must be between ${MIN_WORDS} and ${MAX_WORDS} words. Please review your answers.`,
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
              <h1 className="text-xl font-serif font-semibold">Rorschach Ink Blot Test</h1>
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
              <h1 className="text-xl font-serif font-semibold">Rorschach Ink Blot Test</h1>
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
              <Link href="/">
                <Button variant="outline" data-testid="button-back-home">
                  Back to Home
                </Button>
              </Link>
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
              <h1 className="text-xl font-serif font-semibold">Rorschach Ink Blot Test</h1>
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
              <Link href="/">
                <Button variant="outline" data-testid="button-back-home">
                  Back to Home
                </Button>
              </Link>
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
            <h1 className="text-xl font-serif font-semibold">Rorschach Ink Blot Test</h1>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="space-y-8">
          <ProgressIndicator current={currentIndex + 1} total={currentData.length} />

          <Card>
            <CardHeader>
              <CardTitle className="font-serif">Inkblot {currentIndex + 1}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="aspect-square bg-muted rounded-xl flex items-center justify-center overflow-hidden">
                <img 
                  src={currentImage.imageUrl.replace('@assets/', '/attached_assets/')} 
                  alt={`Rorschach inkblot ${currentIndex + 1}`}
                  className="max-w-full max-h-full object-contain"
                  data-testid={`img-test-${currentIndex}`}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">What do you see in this image?</label>
                  {(() => {
                    const wordCount = countWords(responses[currentImage.id] || '');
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
