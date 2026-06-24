import { useListDonations, useGetStats, useGetDailyStats, useGetMonthlyStats } from "@workspace/api-client-react";
import { formatSol, formatAddress } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { ExternalLink, Activity, Coins, TrendingUp } from "lucide-react";

export default function Transparansi() {
  const { data: stats } = useGetStats();
  const { data: donations } = useListDonations({ limit: 10 });
  const { data: dailyStats } = useGetDailyStats({ days: 14 });
  const { data: monthlyStats } = useGetMonthlyStats();

  return (
    <div className="container mx-auto px-4 py-12 space-y-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4 text-white">Transparansi Dana</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Setiap transaksi tercatat secara permanen di blockchain Solana. Semua data yang Anda lihat di bawah ini dapat diverifikasi.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-card/50 border-primary/20 shadow-[0_0_15px_rgba(153,69,255,0.1)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Dana Terkumpul</CardTitle>
            <Coins className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{stats ? formatSol(stats.totalAmountSol) : "..."}</div>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-white/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Transaksi</CardTitle>
            <Activity className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{stats ? stats.totalDonations : "..."}</div>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-white/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Program Selesai</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{stats ? stats.completedPrograms : "..."}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="bg-card/50 border-white/5">
          <CardHeader>
            <CardTitle>Donasi 14 Hari Terakhir (SOL)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {dailyStats && (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyStats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="date" stroke="rgba(255,255,255,0.5)" fontSize={12} tickFormatter={(v) => new Date(v).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} />
                  <YAxis stroke="rgba(255,255,255,0.5)" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(10,10,15,0.9)', borderColor: 'rgba(255,255,255,0.1)' }}
                    labelFormatter={(v) => new Date(v).toLocaleDateString('id-ID')}
                  />
                  <Line type="monotone" dataKey="totalSol" stroke="hsl(267 100% 64%)" strokeWidth={3} dot={{ r: 4, fill: "hsl(267 100% 64%)" }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
        
        <Card className="bg-card/50 border-white/5">
          <CardHeader>
            <CardTitle>Donasi Bulanan (SOL)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {monthlyStats && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyStats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="month" stroke="rgba(255,255,255,0.5)" fontSize={12} />
                  <YAxis stroke="rgba(255,255,255,0.5)" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(10,10,15,0.9)', borderColor: 'rgba(255,255,255,0.1)' }} />
                  <Bar dataKey="totalSol" fill="hsl(262 83% 68%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card/50 border-white/5">
        <CardHeader>
          <CardTitle>Donasi Terbaru</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-white/5">
            <Table>
              <TableHeader className="bg-white/5">
                <TableRow>
                  <TableHead>Waktu</TableHead>
                  <TableHead>Program</TableHead>
                  <TableHead>Wallet</TableHead>
                  <TableHead className="text-right">Jumlah (SOL)</TableHead>
                  <TableHead className="text-right">Tx</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {donations?.map((d) => (
                  <TableRow key={d.id} className="border-white/5">
                    <TableCell className="text-muted-foreground whitespace-nowrap">
                      {new Date(d.createdAt).toLocaleString("id-ID")}
                    </TableCell>
                    <TableCell className="font-medium">{d.programTitle}</TableCell>
                    <TableCell className="font-mono text-xs">{formatAddress(d.walletAddress)}</TableCell>
                    <TableCell className="text-right font-bold text-primary">{d.amountSol.toFixed(4)}</TableCell>
                    <TableCell className="text-right">
                      <a href={d.explorerUrl} target="_blank" rel="noreferrer" className="inline-flex items-center text-blue-400 hover:text-blue-300">
                        <ExternalLink size={14} />
                      </a>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
