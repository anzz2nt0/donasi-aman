import { useGetStats } from "@workspace/api-client-react";
import { formatSol } from "@/lib/utils";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Activity, Users, Wallet } from "lucide-react";

export default function Home() {
  const { data: stats, isLoading } = useGetStats();

  return (
    <div className="flex flex-col gap-24 pb-24">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-5xl text-center space-y-8">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-white">
            Kebaikan yang <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">Transparan</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            Platform donasi Web3 pertama di Solana. Setiap transaksi tercatat di blockchain, memastikan 100% dana sampai ke tujuan tanpa perantara yang tidak perlu.
          </p>
          <div className="flex items-center justify-center gap-4 pt-4">
            <Link href="/programs">
              <Button size="lg" className="h-12 px-8 text-lg font-medium shadow-[0_0_20px_rgba(153,69,255,0.4)]">
                Mulai Berdonasi
              </Button>
            </Link>
            <Link href="/transparansi">
              <Button size="lg" variant="outline" className="h-12 px-8 text-lg bg-background/50 backdrop-blur">
                Lihat Transparansi
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <Card className="bg-card/50 backdrop-blur border-white/5 relative overflow-hidden">
            <div className="absolute inset-0 bg-primary/5" />
            <CardContent className="p-6 flex items-center gap-4 relative z-10">
              <div className="p-4 rounded-full bg-primary/20 text-primary">
                <Wallet size={24} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Donasi</p>
                <h3 className="text-2xl font-bold">
                  {isLoading ? "..." : stats ? formatSol(stats.totalAmountSol) : "0 SOL"}
                </h3>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card/50 backdrop-blur border-white/5 relative overflow-hidden">
            <div className="absolute inset-0 bg-blue-500/5" />
            <CardContent className="p-6 flex items-center gap-4 relative z-10">
              <div className="p-4 rounded-full bg-blue-500/20 text-blue-500">
                <Users size={24} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Donatur</p>
                <h3 className="text-2xl font-bold">
                  {isLoading ? "..." : stats?.totalDonors || 0}
                </h3>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur border-white/5 relative overflow-hidden">
            <div className="absolute inset-0 bg-green-500/5" />
            <CardContent className="p-6 flex items-center gap-4 relative z-10">
              <div className="p-4 rounded-full bg-green-500/20 text-green-500">
                <Activity size={24} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Program Aktif</p>
                <h3 className="text-2xl font-bold">
                  {isLoading ? "..." : stats?.activePrograms || 0}
                </h3>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Featured CTA */}
      <section className="container mx-auto px-4 text-center">
        <Card className="max-w-3xl mx-auto bg-gradient-to-br from-primary/10 to-transparent border-primary/20 py-12">
          <CardContent className="space-y-6">
            <h2 className="text-3xl font-bold">Siap memberikan dampak?</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Jelajahi berbagai program yang membutuhkan bantuan Anda hari ini. Setiap SOL yang Anda berikan dicatat selamanya di Solana blockchain.
            </p>
            <Link href="/programs">
              <Button className="gap-2">
                Lihat Semua Program <ArrowRight size={16} />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
