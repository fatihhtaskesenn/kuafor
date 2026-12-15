import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { getVisibleGalleryImages } from "@/lib/data/public";
import { GalleryGrid } from "@/components/public/gallery-grid";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { GalleryImage } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Galeri",
  description: "Saç kesimi, sakal tasarımı ve stüdyomuzdan seçkin kareler.",
};

function loadLocalGalleryImages(): GalleryImage[] {
  const dir = path.join(process.cwd(), "public", "media", "galeri");
  if (!fs.existsSync(dir)) return [];

  const files = fs
    .readdirSync(dir)
    .filter((file) => /\.(png|jpe?g|webp)$/i.test(file))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  return files.map((file, idx) => ({
    id: `local-galeri-${file}`,
    storage_path: `/media/galeri/${encodeURIComponent(file)}`,
    alt_text: `Stüdyo Galeri ${idx + 1}`,
    caption: "",
    category: "mekan",
    sort_order: idx,
    is_visible: true,
    created_at: "",
  }));
}

export default async function GalleryPage() {
  const [localImages, dbImages] = await Promise.all([
    Promise.resolve(loadLocalGalleryImages()),
    getVisibleGalleryImages(),
  ]);
  const images = [...localImages, ...dbImages];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 space-y-14">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          Vitrin
        </p>
        <h1 className="font-display text-4xl font-bold text-ink sm:text-5xl">
          Galeri
        </h1>
      </div>

      <GalleryGrid images={images} />

      <Card className="bg-muted/60">
        <CardContent className="p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-ink">
              Tarzınızı Birlikte Şekillendirelim
            </h2>
            <p className="text-sm text-ink-secondary">
              Stil danışmanlığı ve bilgi almak için bizimle iletişime
              geçebilirsiniz.
            </p>
          </div>
          <Link href="/randevu">
            <Button size="lg" className="btn-randevu-shine">
              Randevu Al
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
