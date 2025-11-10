import { cn } from "@/lib/utils";

interface OmSymbolProps {
  className?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
}

export default function OmSymbol({ className, size = "md" }: OmSymbolProps) {
  const sizeClasses = {
    xs: "w-4 h-4",
    sm: "w-6 h-6",
    md: "w-8 h-8",
    lg: "w-12 h-12",
    xl: "w-20 h-20",
  };

  return (
    <svg
      viewBox="0 0 100 100"
      fill="currentColor"
      className={cn(sizeClasses[size], className)}
      aria-label="Om Symbol"
    >
      <path d="M50 10 C30 10 15 25 15 45 C15 55 20 63 28 68 L28 75 C28 80 32 85 38 85 C42 85 45 82 45 78 L45 70 C45 68 47 66 49 66 C51 66 53 68 53 70 L53 78 C53 82 56 85 60 85 C66 85 70 80 70 75 L70 68 C78 63 83 55 83 45 C83 25 68 10 50 10 Z M50 20 C62 20 73 31 73 45 C73 52 70 58 65 62 L65 75 C65 76 63 77 60 77 C59 77 58 76 58 75 L58 70 C58 64 54 59 49 59 C44 59 40 64 40 70 L40 75 C40 76 39 77 38 77 C35 77 33 76 33 75 L33 62 C28 58 25 52 25 45 C25 31 36 20 50 20 Z M35 40 C33 40 31 42 31 44 C31 46 33 48 35 48 C37 48 39 46 39 44 C39 42 37 40 35 40 Z M65 40 C63 40 61 42 61 44 C61 46 63 48 65 48 C67 48 69 46 69 44 C69 42 67 40 65 40 Z" />
      <text x="50" y="95" fontSize="24" textAnchor="middle" fontFamily="serif" fontWeight="bold">ॐ</text>
    </svg>
  );
}
