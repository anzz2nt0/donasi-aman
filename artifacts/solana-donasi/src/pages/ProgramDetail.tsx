import { useState } from "react";
import { useParams } from "wouter";
import { useWallet, useConnection } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import {
  SystemProgram,
  Transaction,
  TransactionInstruction,
  PublicKey,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";
import {
  useGetProgram,
  useListProgramDonations,
  useRecordDonation,
  getGetProgramQueryKey,
  getListProgramDonationsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { formatSol, formatAddress } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, CheckCircle2, Wallet, AlertCircle, FlaskConical } from "lucide-react";

const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === "true";
const DEMO_AMOUNT_SOL = 0.000001;
const DEMO_LAMPORTS = Math.round(DEMO_AMOUNT_SOL * LAMPORTS_PER_SOL);
const MEMO_PROGRAM_ID = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");

export default function ProgramDetail() {
  const { id } = useParams<{ id: string }>();
  const programId = parseInt(id || "0", 10);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { connection } = useConnection();
  const { publicKey, sendTransaction, connected } = useWallet();

  const { data: program, isLoading } = useGetProgram(programId);
  const { data: donations } = useListProgramDonations(programId);
  const recordDonation = useRecordDonation();

  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleDonate = async () => {
    if (!connected || !publicKey) {
      toast({
        title: "Wallet belum terhubung",
        description: "Silakan hubungkan wallet Solana Anda terlebih dahulu.",
        variant: "destructive",
      });
      return;
    }
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      toast({
        title: "Nominal tidak valid",
        description: "Masukkan jumlah SOL yang valid.",
        variant: "destructive",
      });
      return;
    }

    setIsSending(true);

    try {
      let recipientPubkey: PublicKey;
      try {
        recipientPubkey = new PublicKey(program!.walletAddress);
      } catch {
        toast({
          title: "Alamat wallet penerima tidak valid",
          description: "Program ini memiliki alamat wallet yang tidak valid.",
          variant: "destructive",
        });
        setIsSending(false);
        return;
      }

      // In demo mode: send a tiny real transaction so it appears in Phantom history.
      // In normal mode: send the user-specified amount.
      const lamports = DEMO_MODE
        ? DEMO_LAMPORTS
        : Math.round(parseFloat(amount) * LAMPORTS_PER_SOL);

      const transaction = new Transaction();

      // SOL transfer (real, on-chain)
      transaction.add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: recipientPubkey,
          lamports,
        })
      );

      // Demo mode: attach "DEMO DONASI" memo via Solana Memo Program
      if (DEMO_MODE) {
        transaction.add(
          new TransactionInstruction({
            keys: [{ pubkey: publicKey, isSigner: true, isWritable: false }],
            programId: MEMO_PROGRAM_ID,
            data: Buffer.from("DEMO DONASI", "utf-8"),
          })
        );
      }

      const { blockhash } = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = publicKey;

      // Real sendTransaction — returns actual Solana signature
      const signature = await sendTransaction(transaction, connection);

      const confirmation = await connection.confirmTransaction(signature, "processed");
      if (confirmation.value.err) {
        throw new Error("Transaksi ditolak on-chain: " + JSON.stringify(confirmation.value.err));
      }

      // Record with the real tx hash.
      // In demo mode: record the original UI amount (to advance the progress bar),
      // but the blockchain only moved DEMO_AMOUNT_SOL.
      const recordedAmount = parseFloat(amount);

      recordDonation.mutate(
        {
          data: {
            programId,
            walletAddress: publicKey.toBase58(),
            amountSol: recordedAmount,
            txHash: signature,
            message: DEMO_MODE ? `[DEMO] ${message || "Demo Donasi"}` : message || undefined,
          },
        },
        {
          onSuccess: () => {
            toast({
              title: DEMO_MODE ? "✅ Donasi demo berhasil!" : "✅ Donasi Berhasil!",
              description: DEMO_MODE
                ? `Donasi demo berhasil dan tercatat di History Phantom. Tx: ${signature.slice(0, 20)}...`
                : `Transaksi on-chain dikonfirmasi. Hash: ${signature.slice(0, 20)}...`,
            });
            setAmount("");
            setMessage("");
            queryClient.invalidateQueries({ queryKey: getGetProgramQueryKey(programId) });
            queryClient.invalidateQueries({ queryKey: getListProgramDonationsQueryKey(programId) });
          },
          onError: () => {
            toast({
              title: "Transaksi berhasil, gagal mencatat",
              description: `Signature on-chain: ${signature}`,
              variant: "destructive",
            });
          },
        }
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan saat mengirim transaksi";
      toast({ title: "Transaksi Gagal", description: msg, variant: "destructive" });
    } finally {
      setIsSending(false);
    }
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
            <Badge className="absolute top-4 right-4 bg-background/80 backdrop-blur">
              {program.category}
            </Badge>
            {DEMO_MODE && (
              <Badge className="absolute top-4 left-4 bg-yellow-500/20 text-yellow-400 border-yellow-500/40 border backdrop-blur">
                🟡 Demo Mode
              </Badge>
            )}
          </div>

          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">{program.title}</h1>
            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
              <span>Mulai: {new Date(program.createdAt).toLocaleDateString("id-ID")}</span>
              {program.deadline && (
                <span>Tenggat: {new Date(program.deadline).toLocaleDateString("id-ID")}</span>
              )}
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
                    <div
                      key={d.id}
                      className="p-4 rounded-lg bg-background/50 border border-white/5 flex flex-col md:flex-row justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-sm text-primary">
                            {formatAddress(d.walletAddress)}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(d.createdAt).toLocaleDateString("id-ID")}
                          </span>
                        </div>
                        {d.message && (
                          <p className="text-sm italic text-muted-foreground">"{d.message}"</p>
                        )}
                        <p className="font-mono text-xs text-muted-foreground mt-1">
                          {formatAddress(d.txHash)}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-bold text-white">{formatSol(d.amountSol)}</p>
                        <a
                          href={d.explorerUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 justify-end mt-1"
                          data-testid={`link-explorer-${d.id}`}
                        >
                          Explorer <ExternalLink size={12} />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">
                  Belum ada donasi. Jadilah yang pertama!
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="border-primary/20 shadow-[0_0_30px_rgba(153,69,255,0.1)] bg-card/80 backdrop-blur sticky top-24">
            <CardContent className="p-6 space-y-6">

              {/* Progress */}
              <div>
                <div className="flex items-end gap-2 mb-2">
                  <span className="text-3xl font-bold text-primary">
                    {formatSol(program.currentAmount)}
                  </span>
                  <span className="text-sm text-muted-foreground mb-1">
                    dari {formatSol(program.targetAmount)}
                  </span>
                </div>
                <Progress value={progress} className="h-3" />
                <div className="flex justify-between mt-2 text-sm">
                  <span className="text-white font-medium">{progress}% tercapai</span>
                  <span className="text-muted-foreground">{program.donorCount} donatur</span>
                </div>
              </div>

              {/* Demo mode notice */}
              {DEMO_MODE && (
                <div className="flex items-start gap-2 text-sm text-yellow-400 bg-yellow-400/10 border border-yellow-500/30 p-3 rounded-lg">
                  <FlaskConical size={16} className="mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold">🟡 Demo Mode Aktif</p>
                    <p className="text-xs mt-0.5 opacity-80">
                      Transaksi nyata dikirim ke blockchain sebesar{" "}
                      <strong>{DEMO_AMOUNT_SOL} SOL</strong>. Nominal tampilan tetap tercatat
                      normal untuk keperluan demo.
                    </p>
                  </div>
                </div>
              )}

              {program.status === "completed" ? (
                <div className="bg-green-500/20 text-green-500 p-4 rounded-lg flex items-center justify-center gap-2 font-medium">
                  <CheckCircle2 size={20} /> Program Telah Selesai
                </div>
              ) : (
                <div className="space-y-4 pt-4 border-t border-white/10">
                  <h3 className="font-bold flex items-center gap-2">
                    <Wallet size={16} /> Donasi via Solana Wallet
                  </h3>

                  {!connected ? (
                    <div className="space-y-3">
                      <div className="flex items-start gap-2 text-sm text-amber-400 bg-amber-400/10 p-3 rounded-lg">
                        <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
                        <p>Hubungkan wallet Phantom atau Solflare untuk berdonasi on-chain.</p>
                      </div>
                      <WalletMultiButton
                        style={{
                          width: "100%",
                          justifyContent: "center",
                          background: "hsl(262 83% 58%)",
                          borderRadius: "0.5rem",
                          fontSize: "0.875rem",
                          height: "2.75rem",
                        }}
                        data-testid="button-connect-wallet"
                      />
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-sm bg-primary/10 px-3 py-2 rounded-lg">
                        <span className="text-primary font-mono">
                          {formatAddress(publicKey!.toBase58())}
                        </span>
                        <WalletMultiButton
                          style={{
                            background: "transparent",
                            padding: "0",
                            height: "auto",
                            fontSize: "0.75rem",
                            color: "hsl(var(--muted-foreground))",
                          }}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="amount">
                          Jumlah (SOL)
                          {DEMO_MODE && (
                            <span className="ml-2 text-xs text-yellow-400">
                              — on-chain: {DEMO_AMOUNT_SOL} SOL
                            </span>
                          )}
                        </Label>
                        <Input
                          id="amount"
                          type="number"
                          step="0.01"
                          min="0.001"
                          placeholder="0.5"
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          className="bg-background/50"
                          data-testid="input-donation-amount"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="message">Pesan (Opsional)</Label>
                        <Textarea
                          id="message"
                          placeholder="Doa atau harapan..."
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          className="bg-background/50 resize-none"
                          data-testid="input-donation-message"
                        />
                      </div>

                      <Button
                        className="w-full text-lg h-12 shadow-[0_0_15px_rgba(153,69,255,0.4)]"
                        onClick={handleDonate}
                        disabled={isSending || recordDonation.isPending}
                        data-testid="button-submit-donation"
                      >
                        {isSending
                          ? "Mengirim ke Blockchain..."
                          : DEMO_MODE
                            ? `Demo Kirim ${amount || "0"} SOL`
                            : `Kirim ${amount || "0"} SOL`}
                      </Button>

                      <p className="text-xs text-center text-muted-foreground">
                        Jaringan:{" "}
                        <span className="text-primary font-medium">Solana Devnet</span>. Gunakan
                        SOL devnet dari{" "}
                        <a
                          href="https://faucet.solana.com"
                          target="_blank"
                          rel="noreferrer"
                          className="underline hover:text-primary"
                        >
                          faucet.solana.com
                        </a>
                      </p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
