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
  const { toast } = useToast();

  // Fetch memory cards from backend
  const { data: memoryCards, isLoading, error } = useQuery<MemoryCardType[]>({
    queryKey: ["/api/memory-cards"],
  });

  // Mutation to submit game results
  const submitResultsMutation = useMutation({
    mutationFn: async (results: {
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
              <h1 className="text-xl font-serif font-semibold">Memory Interference Test</h1>
            </div>
            <ThemeToggle />
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-6 py-12">
          <div className="space-y-8">
            <div className="text-center space-y-4">
              <h2 className="text-4xl font-serif font-light">Skagg-Robinson Hypothesis Test</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                This memory game tests the interference effects of similar vs. dissimilar items. 
                The Skagg-Robinson hypothesis suggests that similar items create more interference 
                in memory recall than dissimilar items.
              </p>
            </div>

            <Card className="max-w-2xl mx-auto">
              <CardHeader>
                <CardTitle className="font-serif">How to Play</CardTitle>
                <CardDescription className="space-y-2 text-base">
                  <p>1. Click cards to flip them and reveal their content</p>
                  <p>2. Match pairs of identical words</p>
                  <p>3. Notice the difference between similar-sounding words (CAT, BAT) and dissimilar words (TREE, MOON)</p>
                  <p>4. Your performance will demonstrate memory interference patterns</p>
                </CardDescription>
              </CardHeader>
              <CardContent>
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
                    "Start Game"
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
            <h1 className="text-xl font-serif font-semibold">Memory Interference Test</h1>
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
                <CardDescription>Performance Analysis - Skagg-Robinson Hypothesis</CardDescription>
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
