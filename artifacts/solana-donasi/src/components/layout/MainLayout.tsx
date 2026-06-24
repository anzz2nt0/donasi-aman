import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Beranda" },
    { href: "/programs", label: "Program" },
    { href: "/transparansi", label: "Transparansi" },
    { href: "/riwayat-blockchain", label: "Riwayat Blockchain" },
    { href: "/leaderboard", label: "Leaderboard" },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/10 blur-[120px] pointer-events-none rounded-full" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-green-500/10 blur-[120px] pointer-events-none rounded-full" />

      <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-background/60 backdrop-blur-xl">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2" data-testid="link-home">
            <div className="w-8 h-8 rounded bg-primary flex items-center justify-center font-bold text-white shadow-[0_0_15px_rgba(153,69,255,0.5)]">
              S
            </div>
            <span className="font-bold text-lg tracking-tight">SolDonasi</span>
          </Link>
          
          <nav className="hidden md:flex gap-6">
            {navItems.map((item) => (
              <Link 
                key={item.href} 
                href={item.href}
                className={`text-sm transition-colors hover:text-primary ${location === item.href ? "text-primary font-medium" : "text-muted-foreground"}`}
                data-testid={`link-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {import.meta.env.VITE_DEMO_MODE === "true" && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-500/15 text-yellow-400 border border-yellow-500/30">
                🟡 Demo Mode
              </span>
            )}
            <WalletMultiButton
              style={{
                background: "hsl(262 83% 58%)",
                borderRadius: "0.5rem",
                fontSize: "0.875rem",
                height: "2.25rem",
                padding: "0 1rem",
              }}
              data-testid="button-connect-wallet-nav"
            />
          </div>
        </div>
      </header>

      <main className="flex-1 relative z-10">
        {children}
      </main>

      <footer className="border-t border-white/10 bg-background/80 py-8 relative z-10">
        <div className="container mx-auto px-4 text-center text-muted-foreground text-sm">
          <p>Sistem Donasi Transparan Solana &copy; {new Date().getFullYear()}</p>
          <p className="mt-2 text-xs opacity-70">Built on Solana Devnet</p>
        </div>
      </footer>
    </div>
  );
}
