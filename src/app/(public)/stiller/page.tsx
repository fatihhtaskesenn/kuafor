import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import {
  StylesCatalog,
  type StyleItem,
  type StyleTag,
} from "@/components/public/styles-catalog";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Stiller",
  description:
    "Saç kesimi ve sakal tasarım stillerimizden ilham alarak size en uygun modeli seçin.",
};

const IMAGE_EXT_RE = /\.(png|jpe?g|webp)$/i;

interface StyleMeta {
  label: string;
  tags: StyleTag[];
}

const HAIR_META: Record<string, StyleMeta> = {
  "sac-1.png": { label: "Yan Ayrım Klasik", tags: ["orta", "klasik"] },
  "sac-2.png": { label: "Dalgalı Slick Back", tags: ["orta", "dalgali"] },
  "sac-3.png": { label: "Klasik Geriye Taralı", tags: ["orta", "klasik"] },
  "sac-4.png": { label: "Dağınık Dokulu", tags: ["kisa", "dalgali"] },
  "sac-5.png": { label: "Kıvırcık Fade", tags: ["kisa", "dalgali", "fade"] },
  "sac-6.png": { label: "Uzun Dalgalı", tags: ["uzun", "dalgali"] },
  "sac-7.png": { label: "Pompadour Fade", tags: ["orta", "fade", "klasik"] },
  "sac-8.png": { label: "Buzz Cut Fade", tags: ["kisa", "fade"] },
  "sac-9.png": { label: "Orta Ayrım (Curtains)", tags: ["uzun", "dalgali"] },
  "sac-10.png": { label: "Modern Mullet", tags: ["uzun", "dalgali"] },
  "sac-11.png": { label: "French Crop Fade", tags: ["kisa", "fade"] },
  "sac-12.png": { label: "Spiky Fade", tags: ["kisa", "fade"] },
};

const BEARD_META: Record<string, StyleMeta> = {
  "sakal-1.png": { label: "Bıyıksız Çene Sakalı", tags: ["kisa"] },
  "sakal-2.png": { label: "Kısa Çerçeve Sakal", tags: ["kisa", "klasik"] },
  "sakal-3.png": { label: "Orta Tam Sakal", tags: ["orta", "klasik"] },
  "sakal-4.png": { label: "Uzun Tam Sakal", tags: ["uzun"] },
  "sakal-5.png": { label: "Klasik Tam Sakal", tags: ["orta", "klasik"] },
  "sakal-6.png": { label: "Çene Hattı Sakal", tags: ["kisa"] },
  "sakal-7.png": { label: "Kirli Sakal", tags: ["kisa", "klasik"] },
  "sakal-8.png": { label: "İnce Çene Sakalı", tags: ["kisa"] },
  "sakal-9.png": { label: "Kısa Keçi Sakal", tags: ["orta", "klasik"] },
  "sakal-10.png": { label: "Klasik Keçi Sakal", tags: ["orta", "klasik"] },
};

function loadStyleItems(
  folderName: "saclar" | "sakallar",
  category: "sac" | "sakal",
  metaMap: Record<string, StyleMeta>
): StyleItem[] {
  const dir = path.join(process.cwd(), "public", "media", folderName);
  if (!fs.existsSync(dir)) return [];

  const files = fs
    .readdirSync(dir)
    .filter((file) => IMAGE_EXT_RE.test(file))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  return files.map((file) => {
    const meta = metaMap[file];
    return {
      id: `${category}-${file}`,
      src: `/media/${folderName}/${encodeURIComponent(file)}`,
      category,
      label: meta?.label ?? "Model",
      tags: meta?.tags ?? ["klasik"],
    };
  });
}

export default function StillerPage() {
  const hairItems = loadStyleItems("saclar", "sac", HAIR_META);
  const beardItems = loadStyleItems("sakallar", "sakal", BEARD_META);

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 space-y-14">
      <header className="mx-auto max-w-2xl text-center space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-accent">
          Stil Kataloğu
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          Stiller
        </h1>
        <p className="mx-auto max-w-lg text-sm sm:text-base leading-relaxed text-ink-secondary">
          Saç ve sakal tasarım koleksiyonumuzu uzunluk ve dokuya göre
          filtreleyerek size en uygun modeli inceleyebilirsiniz.
        </p>
      </header>

      <StylesCatalog hairItems={hairItems} beardItems={beardItems} />

      <div className="rounded-2xl border border-border-subtle/80 bg-surface/60 px-6 py-8 sm:px-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-ink">
            Tarzınızı Birlikte Şekillendirelim
          </h2>
          <p className="text-sm text-ink-secondary">
            Beğendiğiniz model için danışmanlık almak veya randevu oluşturmak
            için bizimle iletişime geçebilirsiniz.
          </p>
        </div>
        <Link href="/randevu" className="shrink-0">
          <Button size="lg" className="btn-randevu-shine font-medium">
            Randevu Al
          </Button>
        </Link>
      </div>
    </div>
  );
}
