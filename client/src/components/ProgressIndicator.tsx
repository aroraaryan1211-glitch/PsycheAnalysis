import { Progress } from "@/components/ui/progress";
import OmSymbol from "./OmSymbol";

interface ProgressIndicatorProps {
  current: number;
  total: number;
  label?: string;
}

export default function ProgressIndicator({ current, total, label }: ProgressIndicatorProps) {
  const percentage = (current / total) * 100;
  
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2">
          <OmSymbol size="xs" className="text-secondary opacity-50" />
          <span className="text-muted-foreground">{label || "Progress"}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-medium" data-testid="text-progress">
            {current} of {total}
          </span>
          <OmSymbol size="xs" className="text-secondary opacity-50" />
        </div>
      </div>
      <Progress value={percentage} className="h-2" />
    </div>
  );
}
