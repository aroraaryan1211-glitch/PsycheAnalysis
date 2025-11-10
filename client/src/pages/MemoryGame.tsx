import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import MemoryCard from "@/components/MemoryCard";
import ThemeToggle from "@/components/ThemeToggle";
import OmSymbol from "@/components/OmSymbol";
import { Home, RotateCcw, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { MemoryCard as MemoryCardType } from "@shared/schema";

interface CardType {
  id: string;
  content: string;
  category: "similar" | "dissimilar";
}

export default function MemoryGame() {
  const [cards, setCards] = useState<CardType[]>([]);
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<string>("medium");
  const { toast } = useToast();

  // Fetch memory cards from backend with selected level
  const { data: memoryCards, isLoading, error } = useQuery<MemoryCardType[]>({
    queryKey: ["/api/memory-cards", selectedLevel],
    queryFn: async () => {
      const res = await fetch(`/api/memory-cards?level=${selectedLevel}`, {
        credentials: "include",
      });
      if (!res.ok) {
        throw new Error(`Failed to fetch cards: ${res.statusText}`);
      }
      return res.json();
    },
    enabled: !!selectedLevel,
  });

  // Mutation to submit game results
  const submitResultsMutation = useMutation({
    mutationFn: async (results: {
      level?: string;
      timeSeconds: number;
      moves: number;
      similarMatches: number;
      dissimilarMatches: number;
    }) => {
      await apiRequest("POST", "/api/memory-game-results", results);
    },
    onSuccess: () => {
      toast({
        title: "Results Submitted",
        description: "Your game results have been saved successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/memory-game-results"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Submission Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Show error toast if fetching cards fails
  useEffect(() => {
    if (error) {
      toast({
        title: "Error Loading Cards",
        description: "Failed to load memory cards. Please try again later.",
        variant: "destructive",
      });
    }
  }, [error, toast]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive) {
      interval = setInterval(() => {
        setTimer(timer => timer + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive]);

  const initializeGame = () => {
    if (!memoryCards || memoryCards.length === 0) {
      toast({
        title: "No Cards Available",
        description: "Unable to start the game. Please try again later.",
        variant: "destructive",
      });
      return;
    }

    // Create pairs from fetched cards - each card becomes two game cards
    const gamePairs: CardType[] = memoryCards.flatMap((card) => [
      { 
        id: `${card.id}-1`, 
        content: card.content, 
        category: card.category as "similar" | "dissimilar" 
      },
      { 
        id: `${card.id}-2`, 
        content: card.content, 
        category: card.category as "similar" | "dissimilar" 
      },
    ]);

    // Shuffle cards
    const shuffled = gamePairs.sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setTimer(0);
    setGameStarted(true);
    setIsActive(true);
  };

  const handleCardClick = (id: string) => {
    if (flipped.length === 2 || flipped.includes(id) || matched.includes(id)) {
      return;
    }

    const newFlipped = [...flipped, id];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(moves + 1);
      const [first, second] = newFlipped;
      const firstCard = cards.find(c => c.id === first);
      const secondCard = cards.find(c => c.id === second);

      if (firstCard?.content === secondCard?.content) {
        setMatched([...matched, first, second]);
        setFlipped([]);
      } else {
        setTimeout(() => {
          setFlipped([]);
        }, 1000);
      }
    }
  };

  const isGameComplete = matched.length === cards.length && cards.length > 0;
  
  useEffect(() => {
    if (isGameComplete) {
      setIsActive(false);
      
      // Submit game results
      const similarMatches = matched.filter(id => 
        cards.find(c => c.id === id)?.category === "similar"
      ).length / 2;
      
      const dissimilarMatches = matched.filter(id => 
        cards.find(c => c.id === id)?.category === "dissimilar"
      ).length / 2;

      submitResultsMutation.mutate({
        level: selectedLevel,
        timeSeconds: timer,
        moves,
        similarMatches,
        dissimilarMatches,
      });
    }
  }, [isGameComplete]);

  const similarMatches = matched.filter(id => 
    cards.find(c => c.id === id)?.category === "similar"
  ).length / 2;
  
  const dissimilarMatches = matched.filter(id => 
    cards.find(c => c.id === id)?.category === "dissimilar"
  ).length / 2;

  if (!gameStarted) {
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
              <div>
                <h1 className="text-xl font-serif font-semibold">Memory Enhancement Test</h1>
                <p className="text-xs text-muted-foreground" data-testid="text-current-level">
                  {selectedLevel.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')} Level
                </p>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-6 py-12">
          <div className="space-y-8">
            <div className="text-center space-y-4">
              <h2 className="text-4xl font-serif font-light">Memory Enhancement Test</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                This memory game tests the interference effects of similar vs. dissimilar items. 
                Research suggests that similar items create more interference 
                in memory recall than dissimilar items, helping you enhance your memory skills.
              </p>
            </div>

            <Card className="max-w-2xl mx-auto">
              <CardHeader>
                <CardTitle className="font-serif">Select Difficulty Level</CardTitle>
                <CardDescription>
                  Choose your preferred challenge - higher levels have more cards to match
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <Button
                    variant={selectedLevel === "very-easy" ? "default" : "outline"}
                    onClick={() => setSelectedLevel("very-easy")}
                    data-testid="button-level-very-easy"
                    className="h-auto py-3 flex-col gap-1"
                  >
                    <span className="font-semibold">Very Easy</span>
                    <span className="text-xs opacity-70">6 cards</span>
                  </Button>
                  <Button
                    variant={selectedLevel === "easy" ? "default" : "outline"}
                    onClick={() => setSelectedLevel("easy")}
                    data-testid="button-level-easy"
                    className="h-auto py-3 flex-col gap-1"
                  >
                    <span className="font-semibold">Easy</span>
                    <span className="text-xs opacity-70">8 cards</span>
                  </Button>
                  <Button
                    variant={selectedLevel === "medium" ? "default" : "outline"}
                    onClick={() => setSelectedLevel("medium")}
                    data-testid="button-level-medium"
                    className="h-auto py-3 flex-col gap-1"
                  >
                    <span className="font-semibold">Medium</span>
                    <span className="text-xs opacity-70">10 cards</span>
                  </Button>
                  <Button
                    variant={selectedLevel === "hard" ? "default" : "outline"}
                    onClick={() => setSelectedLevel("hard")}
                    data-testid="button-level-hard"
                    className="h-auto py-3 flex-col gap-1"
                  >
                    <span className="font-semibold">Hard</span>
                    <span className="text-xs opacity-70">12 cards</span>
                  </Button>
                  <Button
                    variant={selectedLevel === "professional" ? "default" : "outline"}
                    onClick={() => setSelectedLevel("professional")}
                    data-testid="button-level-professional"
                    className="h-auto py-3 flex-col gap-1"
                  >
                    <span className="font-semibold">Professional</span>
                    <span className="text-xs opacity-70">14 cards</span>
                  </Button>
                  <Button
                    variant={selectedLevel === "legend" ? "default" : "outline"}
                    onClick={() => setSelectedLevel("legend")}
                    data-testid="button-level-legend"
                    className="h-auto py-3 flex-col gap-1"
                  >
                    <span className="font-semibold">Legend</span>
                    <span className="text-xs opacity-70">16 cards</span>
                  </Button>
                </div>

                <div className="pt-4 border-t">
                  <h4 className="font-medium mb-2">How to Play</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Click cards to flip them and reveal their content</li>
                    <li>• Match pairs of identical words</li>
                    <li>• Notice the difference between similar-sounding words</li>
                    <li>• Your performance demonstrates memory interference patterns</li>
                  </ul>
                </div>

                <Button 
                  onClick={initializeGame} 
                  className="w-full" 
                  size="lg" 
                  data-testid="button-start-game"
                  disabled={isLoading || !!error || !memoryCards || memoryCards.length === 0}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Loading Cards...
                    </>
                  ) : error ? (
                    "Error Loading Cards"
                  ) : !memoryCards || memoryCards.length === 0 ? (
                    "No Cards Available"
                  ) : (
                    `Start Game - ${selectedLevel.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')} Level`
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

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
            <h1 className="text-xl font-serif font-semibold">Memory Enhancement Test</h1>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="space-y-8">
          <div className="grid md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-3xl font-bold" data-testid="text-timer">
                  {Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}
                </div>
                <p className="text-sm text-muted-foreground">Time</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-3xl font-bold" data-testid="text-moves">
                  {moves}
                </div>
                <p className="text-sm text-muted-foreground">Moves</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-3xl font-bold" data-testid="text-matches">
                  {matched.length / 2} / {cards.length / 2}
                </div>
                <p className="text-sm text-muted-foreground">Matches</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-4 md:grid-cols-6 gap-4">
            {cards.map(card => (
              <MemoryCard
                key={card.id}
                id={card.id}
                content={card.content}
                isFlipped={flipped.includes(card.id)}
                isMatched={matched.includes(card.id)}
                onClick={() => handleCardClick(card.id)}
              />
            ))}
          </div>

          {isGameComplete && (
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Game Complete!</CardTitle>
                <CardDescription>Performance Analysis - Memory Enhancement</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg border bg-card">
                    <div className="text-2xl font-semibold text-primary" data-testid="text-similar-matches">
                      {similarMatches} matches
                    </div>
                    <p className="text-sm text-muted-foreground">Similar Items (CAT, BAT, RAT)</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      Higher interference expected
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border bg-card">
                    <div className="text-2xl font-semibold text-primary" data-testid="text-dissimilar-matches">
                      {dissimilarMatches} matches
                    </div>
                    <p className="text-sm text-muted-foreground">Dissimilar Items (TREE, MOON, BOAT)</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      Lower interference expected
                    </p>
                  </div>
                </div>
                <Button onClick={initializeGame} className="w-full" data-testid="button-play-again">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Play Again
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
