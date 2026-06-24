import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { useGetProgram, useListProgramDonations, useRecordDonation, getGetProgramQueryKey, getListProgramDonationsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { formatSol, formatAddress, generateMockTxHash } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, CheckCircle2 } from "lucide-react";

export default function ProgramDetail() {
  const { id } = useParams<{ id: string }>();
  const programId = parseInt(id || "0", 10);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: program, isLoading } = useGetProgram(programId);
  const { data: donations } = useListProgramDonations(programId);
  const recordDonation = useRecordDonation();

  const [wallet, setWallet] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [isSimulating, setIsSimulating] = useState(false);

  const handleSimulateDonation = () => {
    if (!wallet || !amount || isNaN(parseFloat(amount))) {
      toast({ title: "Error", description: "Mohon isi wallet dan nominal yang valid", variant: "destructive" });
      return;
    }

    setIsSimulating(true);
    
    // Simulate wallet connection and transaction delay
    setTimeout(() => {
      const txHash = generateMockTxHash();
      
      recordDonation.mutate({
        data: {
          programId,
          walletAddress: wallet,
          amountSol: parseFloat(amount),
          txHash,
          message
        }
      }, {
        onSuccess: () => {
          toast({
            title: "Donasi Berhasil!",
            description: "Transaksi Anda telah tercatat di blockchain.",
          });
          setWallet("");
          setAmount("");
          setMessage("");
          // Invalidate to refresh data
          queryClient.invalidateQueries({ queryKey: getGetProgramQueryKey(programId) });
          queryClient.invalidateQueries({ queryKey: getListProgramDonationsQueryKey(programId) });
        },
        onError: () => {
          toast({ title: "Gagal", description: "Terjadi kesalahan saat mencatat donasi", variant: "destructive" });
        },
        onSettled: () => setIsSimulating(false)
      });
    }, 1500);
  };

  if (isLoading) return <div className="py-24 text-center">Loading...</div>;
  if (!program) return <div className="py-24 text-center">Program tidak ditemukan</div>;

  const progress = Math.min(100, Math.round((program.currentAmount / program.targetAmount) * 100));

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          <div className="rounded-xl overflow-hidden bg-muted aspect-video relative">
            {program.imageUrl ? (
              <img src={program.imageUrl} alt={program.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary/20 to-blue-500/20" />
            )}
            <Badge className="absolute top-4 right-4 bg-background/80 backdrop-blur">{program.category}</Badge>
          </div>

          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">{program.title}</h1>
            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
              <span>Mulai: {new Date(program.createdAt).toLocaleDateString("id-ID")}</span>
              {program.deadline && <span>Tenggat: {new Date(program.deadline).toLocaleDateString("id-ID")}</span>}
            </div>
            
            <div className="prose prose-invert max-w-none">
              <p className="text-lg leading-relaxed text-muted-foreground whitespace-pre-wrap">
                {program.description}
              </p>
            </div>
          </div>

          <Card className="bg-card/50 border-white/5">
            <CardHeader>
              <CardTitle>Riwayat Donasi Program</CardTitle>
            </CardHeader>
            <CardContent>
              {donations && donations.length > 0 ? (
                <div className="space-y-4">
                  {donations.map((d) => (
                    <div key={d.id} className="p-4 rounded-lg bg-background/50 border border-white/5 flex flex-col md:flex-row justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-sm text-primary">{formatAddress(d.walletAddress)}</span>
                          <span className="text-xs text-muted-foreground">{new Date(d.createdAt).toLocaleDateString("id-ID")}</span>
                        </div>
                        {d.message && <p className="text-sm italic text-muted-foreground">"{d.message}"</p>}
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-bold text-white">{formatSol(d.amountSol)}</p>
                        <a href={d.explorerUrl} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 justify-end mt-1">
                          Explorer <ExternalLink size={12} />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">Belum ada donasi. Jadilah yang pertama!</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="border-primary/20 shadow-[0_0_30px_rgba(153,69,255,0.1)] bg-card/80 backdrop-blur sticky top-24">
            <CardContent className="p-6 space-y-6">
              <div>
                <div className="flex items-end gap-2 mb-2">
                  <span className="text-3xl font-bold text-primary">{formatSol(program.currentAmount)}</span>
                  <span className="text-sm text-muted-foreground mb-1">terkumpul dari {formatSol(program.targetAmount)}</span>
                </div>
                <Progress value={progress} className="h-3" />
                <div className="flex justify-between mt-2 text-sm">
                  <span className="text-white font-medium">{progress}% tercapai</span>
                  <span className="text-muted-foreground">{program.donorCount} donatur</span>
                </div>
              </div>

              {program.status === "completed" ? (
                <div className="bg-green-500/20 text-green-500 p-4 rounded-lg flex items-center justify-center gap-2 font-medium">
                  <CheckCircle2 size={20} /> Program Telah Selesai
                </div>
              ) : (
                <div className="space-y-4 pt-4 border-t border-white/10">
                  <h3 className="font-bold">Form Donasi (Simulasi)</h3>
                  
                  <div className="space-y-2">
                    <Label htmlFor="wallet">Wallet Address (Simulasi)</Label>
                    <Input 
                      id="wallet" 
                      placeholder="e.g. 7v...XyZ" 
                      value={wallet} 
                      onChange={e => setWallet(e.target.value)} 
                      className="bg-background/50"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="amount">Jumlah (SOL)</Label>
                    <Input 
                      id="amount" 
                      type="number" 
                      step="0.1" 
                      placeholder="0.5" 
                      value={amount} 
                      onChange={e => setAmount(e.target.value)}
                      className="bg-background/50"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">Pesan (Opsional)</Label>
                    <Textarea 
                      id="message" 
                      placeholder="Doa atau harapan..." 
                      value={message} 
                      onChange={e => setMessage(e.target.value)}
                      className="bg-background/50 resize-none"
                    />
                  </div>

                  <Button 
                    className="w-full text-lg h-12 shadow-[0_0_15px_rgba(153,69,255,0.4)]" 
                    onClick={handleSimulateDonation}
                    disabled={isSimulating}
                  >
                    {isSimulating ? "Memproses Transaksi..." : "Simulasi Kirim SOL"}
                  </Button>
                  <p className="text-xs text-center text-muted-foreground">
                    Ini adalah form simulasi. Di production, ini akan terhubung dengan Phantom/Solflare.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
