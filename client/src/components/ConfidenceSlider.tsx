import { Slider } from "@/components/ui/slider";
import { useState } from "react";

interface ConfidenceSliderProps {
  value: number;
  onChange: (value: number) => void;
  label?: string;
}

export default function ConfidenceSlider({ value, onChange, label = "Confidence Level" }: ConfidenceSliderProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">{label}</label>
        <span className="text-2xl font-semibold text-primary" data-testid="text-confidence-value">
          {value}%
        </span>
      </div>
      <Slider
        value={[value]}
        onValueChange={(vals) => onChange(vals[0])}
        max={100}
        step={1}
        className="w-full"
        data-testid="slider-confidence"
      />
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Not Confident</span>
        <span>Very Confident</span>
      </div>
    </div>
  );
}
