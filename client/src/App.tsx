import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import HomePage from "@/pages/HomePage";
import RorschachTest from "@/pages/RorschachTest";
import TATTest from "@/pages/TATTest";
import DreamReport from "@/pages/DreamReport";
import YesNoTendency from "@/pages/YesNoTendency";
import MemoryGame from "@/pages/MemoryGame";
import DissonanceTest from "@/pages/DissonanceTest";
import AdminDashboard from "@/pages/AdminDashboard";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/rorschach" component={RorschachTest} />
      <Route path="/tat" component={TATTest} />
      <Route path="/dream-report" component={DreamReport} />
      <Route path="/yes-no-tendency" component={YesNoTendency} />
      <Route path="/memory-game" component={MemoryGame} />
      <Route path="/dissonance" component={DissonanceTest} />
      <Route path="/admin" component={AdminDashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
