import { db, donationProgramsTable } from "@workspace/db";
import { count, eq } from "drizzle-orm";
import { logger } from "./lib/logger";

const SEED_PROGRAMS = [
  {
    title: "Beasiswa Anak Yatim Piatu 2025",
    description:
      "Membantu 100 anak yatim piatu mendapatkan akses pendidikan berkualitas hingga jenjang SMA. Dana akan digunakan untuk biaya sekolah, seragam, buku, dan perlengkapan belajar.",
    category: "Pendidikan",
    targetAmount: "50",
    imageUrl:
      "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&auto=format",
    deadline: "2025-12-31",
    status: "active",
    walletAddress: "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU",
  },
  {
    title: "Bantuan Korban Banjir Kalimantan",
    description:
      "Menyediakan bantuan darurat berupa makanan, air bersih, selimut, dan kebutuhan dasar bagi ribuan korban banjir di Kalimantan Selatan yang kehilangan tempat tinggal.",
    category: "Bencana Alam",
    targetAmount: "100",
    imageUrl:
      "https://images.unsplash.com/photo-1547683905-f686c993aae5?w=800&auto=format",
    deadline: "2025-06-30",
    status: "active",
    walletAddress: "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM",
  },
  {
    title: "Klinik Kesehatan Gratis Pelosok NTT",
    description:
      "Membangun klinik kesehatan dan menyediakan tenaga medis serta obat-obatan gratis untuk masyarakat di daerah terpencil Nusa Tenggara Timur yang jauh dari fasilitas kesehatan.",
    category: "Kesehatan",
    targetAmount: "75",
    imageUrl:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&auto=format",
    deadline: "2025-09-30",
    status: "active",
    walletAddress: "3FZbgi29cpjq2GjdwV8eyHuJJnkLtktZc5ms1A5FhTz7",
  },
  {
    title: "Renovasi Masjid Al-Ikhlas Garut",
    description:
      "Merenovasi masjid berusia 80 tahun di Garut yang kondisinya sudah sangat memprihatinkan. Dana untuk perbaikan atap, dinding, dan fasilitas sanitasi agar jamaah nyaman beribadah.",
    category: "Rumah Ibadah",
    targetAmount: "30",
    imageUrl:
      "https://whatsnewindonesia.com/sites/default/files/articles/1619764425-masjid-kubah-emas.jpg",
    deadline: "2025-08-31",
    status: "active",
    walletAddress: "DRpbCBMxVnDK7mVeX7MFY7Ej8vqXv9UMRJ9Xy8PXY1T",
  },
  {
    title: "Modal Usaha Warung UMKM Ibu Pedagang",
    description:
      "Memberikan modal usaha bagi 50 ibu pedagang kecil di pasar tradisional yang terdampak pandemi. Dana untuk restocking barang dagangan dan peralatan usaha agar roda ekonomi keluarga kembali berputar.",
    category: "UMKM",
    targetAmount: "25",
    imageUrl:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&auto=format",
    deadline: "2025-07-31",
    status: "active",
    walletAddress: "Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPFsLnS",
  },
];

export async function seedIfEmpty(): Promise<void> {
  try {
    const [result] = await db
      .select({ total: count() })
      .from(donationProgramsTable);

    if (!result || result.total === 0) {
      await db.insert(donationProgramsTable).values(SEED_PROGRAMS);
      logger.info({ count: SEED_PROGRAMS.length }, "Seeded default donation programs");
    } else {
      logger.info({ total: result.total }, "Programs exist, patching image URLs");
      await Promise.all(
        SEED_PROGRAMS.map((p) =>
          db
            .update(donationProgramsTable)
            .set({ imageUrl: p.imageUrl })
            .where(eq(donationProgramsTable.title, p.title)),
        ),
      );
      logger.info("Image URLs patched for all seed programs");
    }
  } catch (err) {
    logger.error({ err }, "Failed to seed/patch programs — tables may not exist yet");
  }
}
