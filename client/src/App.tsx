import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

// App Pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Discovery from "./pages/Discovery";
import Matches from "./pages/Matches";
import Chat from "./pages/Chat";
import Library from "./pages/Library";
import AddBook from "./pages/AddBook";
import BookDetail from "./pages/BookDetail";
import Profile from "./pages/Profile";
import Transactions from "./pages/Transactions";
import Cafes from "./pages/Cafes";
import Settings from "./pages/Settings";
import AdminPanel from "./pages/AdminPanel";

// PRD Documentation Pages (preserved from previous version)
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
      {/* Main App Routes */}
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/app" component={Dashboard} />
      <Route path="/app/discover" component={Discovery} />
      <Route path="/app/matches" component={Matches} />
      <Route path="/app/chat/:matchId" component={Chat} />
      <Route path="/app/library" component={Library} />
      <Route path="/app/add-book" component={AddBook} />
      <Route path="/app/book/:bookId" component={BookDetail} />
      <Route path="/app/profile" component={Profile} />
      <Route path="/app/transactions" component={Transactions} />
      <Route path="/app/cafes" component={Cafes} />
      <Route path="/app/settings" component={Settings} />
      <Route path="/admin" component={AdminPanel} />
      
      {/* PRD Documentation Routes */}
      <Route path="/prd" component={Home} />
      <Route path="/prd/features" component={Features} />
      <Route path="/prd/tech-stack" component={TechStack} />
      <Route path="/prd/database" component={Database} />
      <Route path="/prd/api" component={API} />
      <Route path="/prd/user-flows" component={UserFlows} />
      <Route path="/prd/roadmap" component={Roadmap} />
      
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
