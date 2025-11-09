import OmSymbol from '../OmSymbol';

export default function OmSymbolExample() {
  return (
    <div className="p-8 flex items-center gap-6">
      <OmSymbol size="sm" className="text-primary" />
      <OmSymbol size="md" className="text-secondary" />
      <OmSymbol size="lg" className="text-accent-foreground" />
    </div>
  );
}
