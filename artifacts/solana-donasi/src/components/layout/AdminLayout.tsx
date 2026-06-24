import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useVerifyAdmin } from "@workspace/api-client-react";
import { authHeaders, removeToken } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, List, LogOut, PlusCircle } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [, setLocation] = useLocation();
  const [location] = useLocation();

  const { data: authResult, isLoading, isError } = useVerifyAdmin({
    request: { headers: authHeaders() }
  });

  useEffect(() => {
    if (isError) {
      removeToken();
      setLocation("/admin/login");
    }
  }, [isError, setLocation]);

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading Admin...</div>;
  }

  if (!authResult) {
    return null;
  }

  const handleLogout = () => {
    removeToken();
    setLocation("/admin/login");
  };

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
    { href: "/admin/programs/new", label: "Buat Program", icon: <PlusCircle size={18} /> },
  ];

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <aside className="w-64 border-r border-border bg-card p-4 flex flex-col">
        <div className="mb-8">
          <Link href="/admin" className="flex items-center gap-2 font-bold text-xl">
            <span className="text-primary">Admin</span> Panel
          </Link>
          <p className="text-xs text-muted-foreground mt-1">Hello, {authResult.admin.username}</p>
        </div>
        
        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <div 
                className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors cursor-pointer ${
                  location === item.href ? "bg-primary/20 text-primary" : "hover:bg-muted text-muted-foreground"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </div>
            </Link>
          ))}
        </nav>

        <div className="mt-auto">
          <Button variant="outline" className="w-full justify-start gap-2" onClick={handleLogout} data-testid="btn-logout">
            <LogOut size={18} />
            Logout
          </Button>
        </div>
      </aside>

      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
