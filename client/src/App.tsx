import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Features from "./pages/Features";
import TechStack from "./pages/TechStack";
import Database from "./pages/Database";
import API from "./pages/API";
import UserFlows from "./pages/UserFlows";
import Roadmap from "./pages/Roadmap";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/features" component={Features} />
      <Route path="/tech-stack" component={TechStack} />
      <Route path="/database" component={Database} />
      <Route path="/api" component={API} />
      <Route path="/user-flows" component={UserFlows} />
      <Route path="/roadmap" component={Roadmap} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
