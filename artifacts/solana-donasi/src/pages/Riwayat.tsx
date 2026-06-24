import { useState } from "react";
import { useListDonations } from "@workspace/api-client-react";
import { formatSol, formatAddress } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ExternalLink, Search } from "lucide-react";

export default function Riwayat() {
  const [walletSearch, setWalletSearch] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [page, setPage] = useState(0);
  const limit = 20;

  const { data: donations, isLoading } = useListDonations({
    limit,
    offset: page * limit,
    ...(activeSearch ? { wallet: activeSearch } : {})
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveSearch(walletSearch);
    setPage(0);
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4 text-white">Riwayat Blockchain</h1>
        <p className="text-muted-foreground">Eksplorasi seluruh transaksi donasi yang tercatat di jaringan Solana.</p>
      </div>

      <Card className="bg-card/50 border-white/5 mb-8">
        <CardContent className="pt-6">
          <form onSubmit={handleSearch} className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Cari berdasarkan wallet address..." 
                className="pl-10 bg-background/50"
                value={walletSearch}
                onChange={(e) => setWalletSearch(e.target.value)}
              />
            </div>
            <Button type="submit" variant="secondary">Cari</Button>
            {activeSearch && (
              <Button type="button" variant="ghost" onClick={() => { setWalletSearch(""); setActiveSearch(""); setPage(0); }}>
                Clear
              </Button>
            )}
          </form>
        </CardContent>
      </Card>

      <Card className="bg-card/50 border-white/5">
        <CardHeader>
          <CardTitle>Semua Transaksi</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="py-20 text-center">Loading blockchain data...</div>
          ) : (
            <>
              <div className="rounded-md border border-white/5 overflow-x-auto">
                <Table>
                  <TableHeader className="bg-white/5">
                    <TableRow>
                      <TableHead>Waktu (UTC)</TableHead>
                      <TableHead>Tx Signature</TableHead>
                      <TableHead>Wallet Pengirim</TableHead>
                      <TableHead>Program Tujuan</TableHead>
                      <TableHead className="text-right">Jumlah</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {donations?.map((d) => (
                      <TableRow key={d.id} className="border-white/5">
                        <TableCell className="text-muted-foreground whitespace-nowrap text-sm">
                          {new Date(d.createdAt).toISOString().replace('T', ' ').substring(0, 19)}
                        </TableCell>
                        <TableCell className="font-mono text-xs">
                          <a href={d.explorerUrl} target="_blank" rel="noreferrer" className="text-blue-400 hover:text-blue-300 flex items-center gap-1">
                            {formatAddress(d.txHash)} <ExternalLink size={12} />
                          </a>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">{d.walletAddress}</TableCell>
                        <TableCell>{d.programTitle}</TableCell>
                        <TableCell className="text-right font-bold text-primary">{d.amountSol.toFixed(4)} SOL</TableCell>
                      </TableRow>
                    ))}
                    {donations?.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                          Tidak ada transaksi ditemukan.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              <div className="flex items-center justify-between mt-6">
                <Button 
                  variant="outline" 
                  disabled={page === 0} 
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                >
                  Sebelumnya
                </Button>
                <span className="text-sm text-muted-foreground">Halaman {page + 1}</span>
                <Button 
                  variant="outline" 
                  disabled={!donations || donations.length < limit}
                  onClick={() => setPage(p => p + 1)}
                >
                  Selanjutnya
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
