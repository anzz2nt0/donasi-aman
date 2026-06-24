import { useEffect } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { WalletContextProvider } from "@/components/WalletContextProvider";
import NotFound from "@/pages/not-found";

import MainLayout from "@/components/layout/MainLayout";
import AdminLayout from "@/components/layout/AdminLayout";

import Home from "@/pages/Home";
import Programs from "@/pages/Programs";
import ProgramDetail from "@/pages/ProgramDetail";
import Transparansi from "@/pages/Transparansi";
import Riwayat from "@/pages/Riwayat";
import Leaderboard from "@/pages/Leaderboard";

import Login from "@/pages/admin/Login";
import Dashboard from "@/pages/admin/Dashboard";
import ProgramForm from "@/pages/admin/ProgramForm";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/admin/login" component={Login} />
      <Route path="/admin*">
        <AdminLayout>
          <Switch>
            <Route path="/admin" component={Dashboard} />
            <Route path="/admin/programs/new" component={ProgramForm} />
            <Route path="/admin/programs/:id/edit" component={ProgramForm} />
            <Route component={NotFound} />
          </Switch>
        </AdminLayout>
      </Route>
      <Route path="*">
        <MainLayout>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/programs" component={Programs} />
            <Route path="/programs/:id" component={ProgramDetail} />
            <Route path="/transparansi" component={Transparansi} />
            <Route path="/riwayat-blockchain" component={Riwayat} />
            <Route path="/leaderboard" component={Leaderboard} />
            <Route component={NotFound} />
          </Switch>
        </MainLayout>
      </Route>
    </Switch>
  );
}

function App() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <WalletContextProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </WalletContextProvider>
  );
}

export default App;
