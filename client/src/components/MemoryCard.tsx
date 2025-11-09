import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface MemoryCardProps {
  id: string;
  content: string;
  isFlipped: boolean;
  isMatched: boolean;
  onClick: () => void;
}

export default function MemoryCard({ id, content, isFlipped, isMatched, onClick }: MemoryCardProps) {
  return (
    <Card
      className={cn(
        "aspect-square flex items-center justify-center cursor-pointer transition-all duration-300",
        "hover-elevate active-elevate-2",
        isFlipped || isMatched ? "bg-primary text-primary-foreground" : "bg-card",
        isMatched && "opacity-50 cursor-not-allowed"
      )}
      onClick={!isMatched ? onClick : undefined}
      data-testid={`card-memory-${id}`}
    >
      <div className="text-2xl font-bold">
        {isFlipped || isMatched ? content : "?"}
      </div>
    </Card>
  );
}
