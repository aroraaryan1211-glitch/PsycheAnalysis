import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LucideIcon } from "lucide-react";
import { Link } from "wouter";
import OmSymbol from "./OmSymbol";

interface ModuleCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
  iconColor?: string;
}

export default function ModuleCard({ title, description, icon: Icon, href, iconColor = "text-primary" }: ModuleCardProps) {
  return (
    <Link href={href}>
      <Card className="hover-elevate active-elevate-2 cursor-pointer h-full transition-all relative overflow-hidden">
        {/* Background watermark Om */}
        <div className="absolute bottom-0 right-0 pointer-events-none">
          <OmSymbol size="xl" className="text-secondary opacity-10" />
        </div>
        
        {/* Corner badge Om */}
        <div className="absolute top-3 right-3 pointer-events-none">
          <OmSymbol size="xs" className="text-secondary opacity-40" />
        </div>
        
        <CardHeader className="space-y-4 relative z-10">
          <div className={`w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center ${iconColor}`}>
            <Icon className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <CardTitle className="font-serif text-xl">{title}</CardTitle>
            <CardDescription className="leading-relaxed">{description}</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="relative z-10">
          <Button variant="ghost" className="w-full" data-testid={`button-start-${title.toLowerCase().replace(/\s+/g, '-')}`}>
            Begin Assessment
          </Button>
        </CardContent>
      </Card>
    </Link>
  );
}
