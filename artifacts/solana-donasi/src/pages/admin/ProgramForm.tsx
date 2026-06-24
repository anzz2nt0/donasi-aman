import { useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateProgram, useUpdateProgram, useGetProgram, getGetProgramQueryKey, getListProgramsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { authHeaders } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

const formSchema = z.object({
  title: z.string().min(5, "Judul minimal 5 karakter"),
  description: z.string().min(20, "Deskripsi minimal 20 karakter"),
  category: z.string().min(1, "Kategori harus dipilih"),
  targetAmount: z.coerce.number().positive("Target harus lebih dari 0"),
  walletAddress: z.string().min(32, "Wallet address tidak valid"),
  imageUrl: z.string().url("URL gambar tidak valid").optional().or(z.literal("")),
  status: z.string().optional(),
});

export default function ProgramForm() {
  const [, setLocation] = useLocation();
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const programId = isEditing ? parseInt(id, 10) : 0;
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: program, isLoading } = useGetProgram(programId, { 
    query: { enabled: isEditing, queryKey: getGetProgramQueryKey(programId) } 
  });

  const createMutation = useCreateProgram({ request: { headers: authHeaders() } });
  const updateMutation = useUpdateProgram({ request: { headers: authHeaders() } });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      targetAmount: 0,
      walletAddress: "",
      imageUrl: "",
      status: "active",
    },
  });

  useEffect(() => {
    if (program && isEditing) {
      form.reset({
        title: program.title,
        description: program.description,
        category: program.category,
        targetAmount: program.targetAmount,
        walletAddress: program.walletAddress,
        imageUrl: program.imageUrl || "",
        status: program.status,
      });
    }
  }, [program, isEditing, form]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (isEditing) {
      updateMutation.mutate({
        id: programId,
        data: values
      }, {
        onSuccess: () => {
          toast({ title: "Program diperbarui" });
          queryClient.invalidateQueries({ queryKey: getGetProgramQueryKey(programId) });
          queryClient.invalidateQueries({ queryKey: getListProgramsQueryKey() });
          setLocation("/admin");
        },
        onError: () => toast({ title: "Gagal memperbarui", variant: "destructive" })
      });
    } else {
      createMutation.mutate({
        data: {
          title: values.title,
          description: values.description,
          category: values.category,
          targetAmount: values.targetAmount,
          walletAddress: values.walletAddress,
          imageUrl: values.imageUrl || undefined,
        }
      }, {
        onSuccess: () => {
          toast({ title: "Program dibuat" });
          queryClient.invalidateQueries({ queryKey: getListProgramsQueryKey() });
          setLocation("/admin");
        },
        onError: () => toast({ title: "Gagal membuat", variant: "destructive" })
      });
    }
  };

  if (isEditing && isLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin">
          <Button variant="outline" size="icon"><ArrowLeft size={16} /></Button>
        </Link>
        <h1 className="text-3xl font-bold">{isEditing ? "Edit Program" : "Buat Program Baru"}</h1>
      </div>

      <Card className="bg-card/50 border-white/5 max-w-3xl">
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Judul Program</FormLabel>
                    <FormControl>
                      <Input placeholder="Bantuan untuk..." {...field} className="bg-background/50" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Kategori</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-background/50">
                            <SelectValue placeholder="Pilih kategori" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Pendidikan">Pendidikan</SelectItem>
                          <SelectItem value="Bencana Alam">Bencana Alam</SelectItem>
                          <SelectItem value="Kesehatan">Kesehatan</SelectItem>
                          <SelectItem value="Rumah Ibadah">Rumah Ibadah</SelectItem>
                          <SelectItem value="UMKM">UMKM</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="targetAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Target (SOL)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.1" placeholder="10.5" {...field} className="bg-background/50" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="walletAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Wallet Penerima (Solana)</FormLabel>
                    <FormControl>
                      <Input placeholder="Wallet address..." {...field} className="bg-background/50 font-mono" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="imageUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL Gambar (Opsional)</FormLabel>
                    <FormControl>
                      <Input placeholder="https://..." {...field} className="bg-background/50" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Deskripsi</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Ceritakan tujuan program ini..." {...field} className="bg-background/50 min-h-[150px]" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {isEditing && (
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status Program</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-background/50">
                            <SelectValue placeholder="Status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <div className="flex justify-end pt-4 border-t border-white/5">
                <Button 
                  type="submit" 
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {createMutation.isPending || updateMutation.isPending ? "Menyimpan..." : "Simpan Program"}
                </Button>
              </div>

            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
