import { Link } from "wouter";
import { useListPrograms, useGetStats, useDeleteProgram, getListProgramsQueryKey, getGetStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { authHeaders } from "@/lib/auth";
import { formatSol } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, ExternalLink } from "lucide-react";

export default function Dashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: stats } = useGetStats();
  const { data: programs, isLoading: isProgramsLoading } = useListPrograms();
  const deleteMutation = useDeleteProgram({ request: { headers: authHeaders() } });

  const handleDelete = (id: number) => {
    if (confirm("Yakin ingin menghapus program ini?")) {
      deleteMutation.mutate({ id }, {
        onSuccess: () => {
          toast({ title: "Program berhasil dihapus" });
          queryClient.invalidateQueries({ queryKey: getListProgramsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
        },
        onError: () => {
          toast({ title: "Gagal menghapus program", variant: "destructive" });
        }
      });
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Kelola program donasi dan pantau statistik.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-card/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Total SOL</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{stats ? formatSol(stats.totalAmountSol) : "..."}</div>
          </CardContent>
        </Card>
        <Card className="bg-card/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Total Donasi</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalDonations || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-card/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Program Aktif</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.activePrograms || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-card/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Program Selesai</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.completedPrograms || 0}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card/50 border-white/5">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Kelola Program</CardTitle>
          <Link href="/admin/programs/new">
            <Button size="sm">Buat Program</Button>
          </Link>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-white/5">
            <Table>
              <TableHeader className="bg-white/5">
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Judul</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Terkumpul</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isProgramsLoading ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8">Loading...</TableCell></TableRow>
                ) : programs?.map((p) => (
                  <TableRow key={p.id} className="border-white/5">
                    <TableCell>{p.id}</TableCell>
                    <TableCell className="font-medium">
                      <Link href={`/programs/${p.id}`} className="hover:text-primary transition-colors flex items-center gap-1">
                        {p.title} <ExternalLink size={12} />
                      </Link>
                    </TableCell>
                    <TableCell><Badge variant="outline">{p.category}</Badge></TableCell>
                    <TableCell>
                      <Badge variant={p.status === "active" ? "default" : "secondary"}>
                        {p.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {p.currentAmount} / {p.targetAmount} SOL
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Link href={`/admin/programs/${p.id}/edit`}>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-400 hover:text-blue-300">
                          <Edit size={16} />
                        </Button>
                      </Link>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400 hover:text-red-300" onClick={() => handleDelete(p.id)}>
                        <Trash2 size={16} />
                      </Button>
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
