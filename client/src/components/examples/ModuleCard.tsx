import ModuleCard from '../ModuleCard';
import { Brain } from 'lucide-react';

export default function ModuleCardExample() {
  return (
    <div className="p-8 max-w-sm">
      <ModuleCard
        title="Dream Report"
        description="Explore the hidden meanings in your dreams through guided questionnaire analysis."
        icon={Brain}
        href="/dream-report"
      />
    </div>
  );
}
