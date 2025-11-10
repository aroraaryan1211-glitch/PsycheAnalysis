import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import ThemeToggle from "@/components/ThemeToggle";
import OmSymbol from "@/components/OmSymbol";
import { Home, CheckCircle } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { MIN_WORDS, MAX_WORDS, countWords } from "@/lib/wordCount";
import type { TestImage } from "@shared/schema";

const TAT_QUESTIONS = [
  "What is happening here?",
  "What led up to this?",
  "What are the characters thinking and feeling?",
  "How will this turn out?"
];

export default function TATTest() {
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, string[]>>({});
  const [selectionComplete, setSelectionComplete] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  const { data: tatImages, isLoading } = useQuery<TestImage[]>({
    queryKey: ["/api/test-images/tat"],
  });

  const submitMutation = useMutation({
    mutationFn: async (allResponses: Record<string, string[]>) => {
      const promises = Object.entries(allResponses).map(([imageId, answers]) => {
        const combinedResponse = TAT_QUESTIONS.map((q, i) => `${q}\n${answers[i] || ''}`).join('\n\n');
        return apiRequest("POST", "/api/image-responses", { imageId, response: combinedResponse });
      });
      await Promise.all(promises);
    },
    onSuccess: () => {
      toast({
        title: "Test completed!",
        description: "Your TAT responses have been saved for analysis.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/image-responses"] });
      setSubmitted(true);
    },
    onError: (error: Error) => {
      toast({
        title: "Error submitting responses",
        description: error.message || "Failed to save your responses. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleImageToggle = (imageId: string) => {
    if (selectedImages.includes(imageId)) {
      setSelectedImages(selectedImages.filter(id => id !== imageId));
    } else if (selectedImages.length < 3) {
      setSelectedImages([...selectedImages, imageId]);
    }
  };

  const handleStartTest = () => {
    if (selectedImages.length === 3) {
      setSelectionComplete(true);
      setCurrentImageIndex(0);
      // Initialize responses for selected images
      const initialResponses: Record<string, string[]> = {};
      selectedImages.forEach(id => {
        initialResponses[id] = ['', '', '', ''];
      });
      setResponses(initialResponses);
    }
  };

  const handleResponseChange = (questionIndex: number, value: string) => {
    const currentImageId = selectedImages[currentImageIndex];
    const currentResponses = responses[currentImageId] || ['', '', '', ''];
    setResponses({
      ...responses,
      [currentImageId]: currentResponses.map((r, i) => i === questionIndex ? value : r)
    });
  };

  const handleNext = () => {
    const currentImageId = selectedImages[currentImageIndex];
    const currentResponses = responses[currentImageId] || ['', '', '', ''];
    const allAnswered = currentResponses.every(r => r.trim() !== '');
    
    if (!allAnswered) {
      toast({
        title: "Incomplete responses",
        description: "Please answer all 4 questions before proceeding to the next image.",
        variant: "destructive",
      });
      return;
    }
    
    // Check word count for each response
    const invalidWordCounts = currentResponses.map((r, i) => ({ index: i, count: countWords(r) }))
      .filter(({ count }) => count < MIN_WORDS || count > MAX_WORDS);
    
    if (invalidWordCounts.length > 0) {
      const questionNumbers = invalidWordCounts.map(({ index }) => index + 1).join(', ');
      toast({
        title: "Word count requirement not met",
        description: `Each answer must be between ${MIN_WORDS} and ${MAX_WORDS} words. Please check question(s): ${questionNumbers}`,
        variant: "destructive",
      });
      return;
    }
    
    if (currentImageIndex < selectedImages.length - 1) {
      setCurrentImageIndex(currentImageIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentImageIndex > 0) {
      setCurrentImageIndex(currentImageIndex - 1);
    }
  };

  const handleSubmit = () => {
    // Check if all responses are complete
    const allComplete = selectedImages.every(imageId => {
      const imageResponses = responses[imageId] || [];
      return imageResponses.length === 4 && imageResponses.every(r => r.trim() !== '');
    });
    
    if (!allComplete) {
      toast({
        title: "Incomplete responses",
        description: "Please answer all 4 questions for the current image before submitting.",
        variant: "destructive",
      });
      return;
    }
    
    // Check word count for current image
    const currentImageId = selectedImages[currentImageIndex];
    const currentResponses = responses[currentImageId] || ['', '', '', ''];
    const invalidWordCounts = currentResponses.map((r, i) => ({ index: i, count: countWords(r) }))
      .filter(({ count }) => count < MIN_WORDS || count > MAX_WORDS);
    
    if (invalidWordCounts.length > 0) {
      const questionNumbers = invalidWordCounts.map(({ index }) => index + 1).join(', ');
      toast({
        title: "Word count requirement not met",
        description: `Each answer must be between ${MIN_WORDS} and ${MAX_WORDS} words. Please check question(s): ${questionNumbers}`,
        variant: "destructive",
      });
      return;
    }
    
    submitMutation.mutate(responses);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading TAT images...</p>
      </div>
    );
  }

  if (!tatImages || tatImages.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">No TAT images available</p>
      </div>
    );
  }

  if (submitted) {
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
              <h1 className="text-xl font-serif font-semibold">TAT Test</h1>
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
              <CardTitle className="font-serif text-2xl">TAT Test Completed</CardTitle>
              <CardDescription className="text-base">
                Your responses have been submitted for expert analysis
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground text-center">
                Thank you for completing the Thematic Apperception Test. Your narrative responses will be analyzed to provide insights into your personality, motivations, and emotional patterns.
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

  if (!selectionComplete) {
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
              <h1 className="text-xl font-serif font-semibold">Thematic Apperception Test</h1>
            </div>
            <ThemeToggle />
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-6 py-8">
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-serif font-light">Select 3 Images</h2>
              <p className="text-muted-foreground">
                Choose any 3 images that speak to you. You will create a story for each selected image.
              </p>
              <Badge variant={selectedImages.length === 3 ? "default" : "secondary"} className="text-sm">
                {selectedImages.length} of 3 selected
              </Badge>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {tatImages.map((image, index) => {
                const isSelected = selectedImages.includes(image.id);
                const canSelect = selectedImages.length < 3 || isSelected;
                
                return (
                  <Card 
                    key={image.id}
                    className={`cursor-pointer transition-all ${
                      isSelected ? 'ring-2 ring-primary' : ''
                    } ${!canSelect ? 'opacity-50' : 'hover-elevate'}`}
                    onClick={() => canSelect && handleImageToggle(image.id)}
                    data-testid={`card-image-${index}`}
                  >
                    <CardContent className="p-4 space-y-3">
                      <div className="aspect-square bg-muted rounded-lg flex items-center justify-center overflow-hidden">
                        {image.imageUrl === "blank" ? (
                          <div className="text-center p-6">
                            <p className="text-muted-foreground font-serif">Blank Page</p>
                            <p className="text-xs text-muted-foreground mt-2">Create your own story</p>
                          </div>
                        ) : (
                          <img 
                            src={image.imageUrl.replace('@assets/', '/attached_assets/')} 
                            alt={`TAT option ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Option {index + 1}</span>
                        <Checkbox 
                          checked={isSelected}
                          disabled={!canSelect}
                          data-testid={`checkbox-image-${index}`}
                        />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <div className="flex justify-center">
              <Button 
                onClick={handleStartTest}
                disabled={selectedImages.length !== 3}
                size="lg"
                data-testid="button-start-test"
              >
                Begin Test with Selected Images
              </Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const currentImageId = selectedImages[currentImageIndex];
  const currentImage = tatImages.find(img => img.id === currentImageId);
  const currentResponses = responses[currentImageId] || ['', '', '', ''];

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
            <h1 className="text-xl font-serif font-semibold">TAT Test</h1>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-serif">Image {currentImageIndex + 1} of {selectedImages.length}</h2>
            <Badge>{currentImageIndex + 1}/{selectedImages.length}</Badge>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="font-serif">Story Prompt</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="aspect-video bg-muted rounded-lg flex items-center justify-center overflow-hidden mb-6">
                {currentImage?.imageUrl === "blank" ? (
                  <div className="text-center p-8">
                    <p className="text-muted-foreground font-serif text-lg">Blank Page</p>
                    <p className="text-sm text-muted-foreground mt-2">Use your imagination to create your own scene</p>
                  </div>
                ) : (
                  <img 
                    src={currentImage?.imageUrl.replace('@assets/', '/attached_assets/')} 
                    alt={`Selected image ${currentImageIndex + 1}`}
                    className="max-w-full max-h-full object-contain"
                    data-testid={`img-current-${currentImageIndex}`}
                  />
                )}
              </div>

              <div className="space-y-6">
                {TAT_QUESTIONS.map((question, qIndex) => {
                  const wordCount = countWords(currentResponses[qIndex] || '');
                  const isValid = wordCount >= MIN_WORDS && wordCount <= MAX_WORDS;
                  const isEmpty = wordCount === 0;
                  
                  return (
                    <div key={qIndex} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">
                          {qIndex + 1}. {question}
                        </label>
                        <span 
                          className={`text-xs ${
                            isEmpty ? 'text-muted-foreground' : 
                            isValid ? 'text-secondary' : 'text-destructive'
                          }`}
                          data-testid={`word-count-${qIndex}`}
                        >
                          {wordCount} / {MIN_WORDS}-{MAX_WORDS} words
                        </span>
                      </div>
                      <Textarea
                        placeholder="Share your thoughts..."
                        value={currentResponses[qIndex]}
                        onChange={(e) => handleResponseChange(qIndex, e.target.value)}
                        className="min-h-24"
                        data-testid={`input-question-${qIndex}`}
                      />
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentImageIndex === 0}
              data-testid="button-previous"
            >
              Previous Image
            </Button>

            {currentImageIndex === selectedImages.length - 1 ? (
              <Button 
                onClick={handleSubmit}
                disabled={submitMutation.isPending}
                data-testid="button-submit"
              >
                {submitMutation.isPending ? "Submitting..." : "Submit TAT Test"}
              </Button>
            ) : (
              <Button 
                onClick={handleNext}
                data-testid="button-next"
              >
                Next Image
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
