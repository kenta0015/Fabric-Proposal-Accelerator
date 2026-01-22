import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import CustomerRequestPage from "@/pages/customer-request";
import CandidateSelectPage from "@/pages/candidate-select";
import GeneratePage from "@/pages/generate";
import PackDetailPage from "@/pages/pack-detail";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/new" component={CustomerRequestPage} />
      <Route path="/select" component={CandidateSelectPage} />
      <Route path="/generate" component={GeneratePage} />
      <Route path="/packs/:id" component={PackDetailPage} />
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
