import ModuleCard from "@/components/ModuleCard";
import ThemeToggle from "@/components/ThemeToggle";
import OmSymbol from "@/components/OmSymbol";
import { Brain, Sparkles, BarChart3, Gamepad2, Split, Eye } from "lucide-react";

export default function HomePage() {
  const modules = [
    {
      title: "Rorschach Ink Blot Test",
      description: "Explore your subconscious through interpretation of abstract inkblot images.",
      icon: Sparkles,
      href: "/rorschach",
    },
    {
      title: "Thematic Apperception Test",
      description: "Create stories from ambiguous scenes to reveal personality patterns and motivations.",
      icon: Eye,
      href: "/tat",
    },
    {
      title: "Dream Report",
      description: "Analyze your dreams through guided questions and receive personalized insights.",
      icon: Brain,
      href: "/dream-report",
    },
    {
      title: "Yes/No Response Tendency",
      description: "Evaluate your response patterns with confidence-weighted analysis and ROC curve visualization.",
      icon: BarChart3,
      href: "/yes-no-tendency",
    },
    {
      title: "Memory Interference Test",
      description: "Test memory performance based on the Skagg-Robinson hypothesis with similar and dissimilar items.",
      icon: Gamepad2,
      href: "/memory-game",
    },
    {
      title: "Cognitive Dissonance Test",
      description: "Explore conflicting beliefs and receive expert analysis on psychological tension.",
      icon: Split,
      href: "/dissonance",
    },
  ];

  return (
    <div className="min-h-screen bg-background relative">
      {/* Large background watermark Om */}
      <div className="absolute top-20 left-10 pointer-events-none opacity-[0.08] -z-10">
        <OmSymbol size="xl" className="text-muted-foreground" />
      </div>
      <div className="absolute bottom-40 right-10 pointer-events-none opacity-[0.08] -z-10">
        <OmSymbol size="xl" className="text-muted-foreground" />
      </div>
      
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <OmSymbol size="lg" className="text-primary" />
            <div>
              <h1 className="text-2xl font-serif font-semibold">Psychological Assessment Platform</h1>
              <p className="text-sm text-muted-foreground">Explore your mind through evidence-based assessments</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-4">
              <OmSymbol size="sm" className="text-secondary opacity-50" />
              <h2 className="text-4xl font-serif font-light text-center">Choose Your Assessment</h2>
              <OmSymbol size="sm" className="text-secondary opacity-50" />
            </div>
            <p className="text-center text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Select from our suite of psychological tests designed to provide insights into your cognition, 
              personality, and behavioral patterns. Each assessment is based on established psychological research.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-8">
            {modules.map((module) => (
              <ModuleCard key={module.href} {...module} />
            ))}
          </div>

          <div className="mt-12 text-center flex items-center justify-center gap-2">
            <OmSymbol size="xs" className="text-secondary opacity-30" />
            <a 
              href="/admin" 
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              data-testid="link-admin"
            >
              Administrator Access
            </a>
            <OmSymbol size="xs" className="text-secondary opacity-30" />
          </div>
        </div>
      </main>
    </div>
  );
}
