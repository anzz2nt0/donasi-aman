import { useState } from "react";
import { useListPrograms } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { formatSol } from "@/lib/utils";

const CATEGORIES = ["Semua", "Pendidikan", "Bencana Alam", "Kesehatan", "Rumah Ibadah", "UMKM"];

export default function Programs() {
  const [activeCategory, setActiveCategory] = useState("Semua");
  
  // Use filter if category is not "Semua"
  const params = activeCategory !== "Semua" ? { category: activeCategory } : {};
  const { data: programs, isLoading } = useListPrograms(params);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold mb-4 text-white">Program Donasi</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Pilih program yang ingin Anda dukung. Setiap donasi disalurkan langsung ke dompet penerima melalui jaringan Solana.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-2 mb-12">
        {CATEGORIES.map(cat => (
          <Button
            key={cat}
            variant={activeCategory === cat ? "default" : "outline"}
            onClick={() => setActiveCategory(cat)}
            className={activeCategory === cat ? "shadow-[0_0_10px_rgba(153,69,255,0.4)]" : ""}
            data-testid={`filter-${cat}`}
          >
            {cat}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <Card key={i} className="h-[400px] animate-pulse bg-card/50" />
          ))}
        </div>
      ) : programs && programs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {programs.map(program => {
            const progress = Math.min(100, Math.round((program.currentAmount / program.targetAmount) * 100));
            return (
              <Card key={program.id} className="overflow-hidden bg-card/60 border-white/5 hover:border-primary/50 transition-all group">
                <div className="h-48 bg-muted relative overflow-hidden">
                  {program.imageUrl ? (
                    <img src={program.imageUrl} alt={program.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/20 to-blue-500/20" />
                  )}
                  <Badge className="absolute top-4 right-4 bg-background/80 backdrop-blur text-foreground border-none">
                    {program.category}
                  </Badge>
                </div>
                <CardContent className="p-6">
                  <h3 className="font-bold text-xl mb-2 text-white line-clamp-1">{program.title}</h3>
                  <p className="text-muted-foreground text-sm line-clamp-2 mb-6">
                    {program.description}
                  </p>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-primary font-medium">{formatSol(program.currentAmount)} terkumpul</span>
                      <span className="text-muted-foreground">dari {formatSol(program.targetAmount)}</span>
                    </div>
                    <Progress value={progress} className="h-2 bg-muted/50" />
                  </div>
                </CardContent>
                <CardFooter className="p-6 pt-0">
                  <Link href={`/programs/${program.id}`} className="w-full">
                    <Button className="w-full" variant={program.status === "completed" ? "secondary" : "default"}>
                      {program.status === "completed" ? "Program Selesai" : "Donasi Sekarang"}
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 text-muted-foreground">
          <p>Belum ada program untuk kategori ini.</p>
        </div>
      )}
    </div>
  );
}
