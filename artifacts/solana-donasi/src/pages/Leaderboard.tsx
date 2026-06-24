import { useGetLeaderboard } from "@workspace/api-client-react";
import { formatSol, formatAddress } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trophy, Medal, Award } from "lucide-react";

export default function Leaderboard() {
  const { data: leaderboard, isLoading } = useGetLeaderboard({ limit: 50 });

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Trophy className="h-6 w-6 text-yellow-400" />;
      case 2: return <Medal className="h-6 w-6 text-gray-400" />;
      case 3: return <Award className="h-6 w-6 text-amber-700" />;
      default: return <span className="font-bold text-muted-foreground w-6 text-center inline-block">{rank}</span>;
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4 text-white">Top Donatur</h1>
        <p className="text-muted-foreground">
          Apresiasi untuk para pahlawan anonim yang telah memberikan dampak terbesar.
        </p>
      </div>

      <Card className="bg-card/50 border-primary/20 shadow-[0_0_30px_rgba(153,69,255,0.05)]">
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="py-20 text-center">Memuat data...</div>
          ) : (
            <div className="rounded-md border border-white/5">
              <Table>
                <TableHeader className="bg-white/5">
                  <TableRow>
                    <TableHead className="w-16 text-center">Peringkat</TableHead>
                    <TableHead>Wallet Address</TableHead>
                    <TableHead className="text-right">Frekuensi</TableHead>
                    <TableHead className="text-right">Total Donasi (SOL)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leaderboard?.map((entry) => (
                    <TableRow 
                      key={entry.walletAddress} 
                      className={`border-white/5 ${entry.rank <= 3 ? "bg-primary/5" : ""}`}
                    >
                      <TableCell className="text-center flex justify-center">
                        {getRankIcon(entry.rank)}
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {entry.rank <= 3 ? (
                          <span className="text-primary font-bold">{formatAddress(entry.walletAddress)}</span>
                        ) : (
                          formatAddress(entry.walletAddress)
                        )}
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {entry.donationCount}x
                      </TableCell>
                      <TableCell className="text-right font-bold text-white">
                        {formatSol(entry.totalAmountSol)}
                      </TableCell>
                    </TableRow>
                  ))}
                  {leaderboard?.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                        Belum ada donatur.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
