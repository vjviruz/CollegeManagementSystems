import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/auth-context";
import { WebSocketProvider } from "@/contexts/websocket-context";
import AuthPage from "@/pages/auth";
import StudentDashboard from "@/pages/student-dashboard";
import FacultyDashboard from "@/pages/faculty-dashboard";
import AdminDashboard from "@/pages/admin-dashboard";
import NotFound from "@/pages/not-found";
import { useAuth } from "@/contexts/auth-context";

function AuthenticatedRoute({ role, children }: { role: string; children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated || !user) {
    return <AuthPage />;
  }
  
  if (user.role !== role) {
    return <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
        <p className="text-muted-foreground">You don't have permission to access this page.</p>
      </div>
    </div>;
  }
  
  return <>{children}</>;
}

function Router() {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <AuthPage />;
  }

  return (
    <Switch>
      <Route path="/" component={() => {
        if (user?.role === 'student') return <StudentDashboard />;
        if (user?.role === 'faculty') return <FacultyDashboard />;
        if (user?.role === 'admin') return <AdminDashboard />;
        return <AuthPage />;
      }} />
      <Route path="/student">
        <AuthenticatedRoute role="student">
          <StudentDashboard />
        </AuthenticatedRoute>
      </Route>
      <Route path="/faculty">
        <AuthenticatedRoute role="faculty">
          <FacultyDashboard />
        </AuthenticatedRoute>
      </Route>
      <Route path="/admin">
        <AuthenticatedRoute role="admin">
          <AdminDashboard />
        </AuthenticatedRoute>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WebSocketProvider>
            <Toaster />
            <Router />
          </WebSocketProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
