import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  MapPin,
  Phone,
  Scissors,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RevealSection, TiltFrame } from "@/components/ui/futuristic-motion";
import { IntroHeroVideo } from "@/components/public/intro-hero-video";
import { GalleryFilmstrip } from "@/components/public/gallery-filmstrip";
import {
  getBusinessSettings,
  getVisibleGalleryImages,
} from "@/lib/data/public";
import type { GalleryImage } from "@/types/database";
import { DAY_LABELS_TR, DAY_ORDER } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

function loadHeroStudioImages(): GalleryImage[] {
  const dir = path.join(process.cwd(), "public", "media", "kuaforresim");
  if (!fs.existsSync(dir)) return [];

  const files = fs
    .readdirSync(dir)
    .filter((file) => /\.(png|jpe?g|webp)$/i.test(file))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .slice(0, 4);

  return files.map((file, idx) => ({
    id: `hero-kuaforresim-${file}`,
    storage_path: `/media/kuaforresim/${encodeURIComponent(file)}`,
    alt_text: `Stüdyo görseli ${idx + 1}`,
    caption: "",
    category: "mekan",
    sort_order: idx,
    is_visible: true,
    created_at: "",
  }));
}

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

export default async function HomePage() {
  const [{ settings }, gallery] = await Promise.all([
    getBusinessSettings(),
    getVisibleGalleryImages(),
  ]);
  const studioImages = loadHeroStudioImages();
  const heroImages =
    studioImages.length >= 4
      ? studioImages
      : [...studioImages, ...gallery].slice(0, 4);
  const filmstripImages = [...loadLocalGalleryImages(), ...gallery];

  return (
    <div>
      {/* Full-width Intro Video with Featured Gallery Boxes */}
      <IntroHeroVideo featuredImages={heroImages} />

      {/* Infinite Gallery Filmstrip right below Hero */}
      <GalleryFilmstrip images={filmstripImages} />

      {/* Hero Text, Reels & Map Showcase Section */}
      <section className="relative border-b border-border-subtle bg-transparent">
        <div className="mx-auto max-w-6xl px-4 pt-4 pb-16 sm:px-6 md:pt-8 md:pb-20 space-y-12">
          {/* Editorial Title Block */}
          <RevealSection className="mx-auto max-w-2xl text-center space-y-3 pt-2">
            <h1 className="font-display text-2xl font-medium tracking-[-0.015em] leading-[1.2] text-ink sm:text-3xl lg:text-4xl">
              {settings.hero_title === "Senin tarzın, bizim ustalığımız"
                ? "Her Kesimde Özen, Her Detayda Zarafet"
                : settings.hero_title}
            </h1>
            {settings.hero_subtitle && (
              <p className="mx-auto max-w-lg text-xs sm:text-sm text-ink-secondary/90 leading-relaxed">
                {settings.hero_subtitle}
              </p>
            )}
          </RevealSection>

          {/* Barber Briefcase Map Showcase */}
          <RevealSection delayMs={100} className="mx-auto max-w-4xl">
            <div className="relative pt-8">
              {/* Top Stitched Leather Handle + Brass Mounts */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-1/2 z-20 -translate-x-1/2 flex flex-col items-center"
              >
                <div className="relative h-9 w-36 sm:w-44 rounded-t-2xl border-[6px] border-b-0 border-[#2e2018] bg-transparent shadow-[0_6px_14px_rgba(20,16,13,0.28)]">
                  <div className="absolute inset-x-1 top-1 h-full rounded-t-xl border border-dashed border-[#c79a4b]/35" />
                </div>
                <div className="-mt-1 flex w-44 sm:w-52 items-center justify-between px-1">
                  <span className="h-3 w-7 rounded-sm bg-gradient-to-b from-[#e0bc66] via-[#b8862d] to-[#7d5818] shadow-sm ring-1 ring-black/30" />
                  <span className="h-3 w-7 rounded-sm bg-gradient-to-b from-[#e0bc66] via-[#b8862d] to-[#7d5818] shadow-sm ring-1 ring-black/30" />
                </div>
              </div>

              <TiltFrame maxTilt={1.5} className="rounded-2xl">
                {/* Outer Leather Barber Case */}
                <div className="relative overflow-hidden rounded-2xl border border-[#3c2b21] bg-gradient-to-br from-[#2a1f18] via-[#1d1511] to-[#130e0b] p-3.5 sm:p-6 shadow-[0_28px_70px_-15px_rgba(20,16,13,0.45)]">
                  {/* Subtle Leather Stitching Inner Border */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-2.5 rounded-xl border border-dashed border-[#c79a4b]/25"
                  />

                  {/* 4 Brass Corner Protectors */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 left-0 h-5 w-5 rounded-br-lg border-r border-b border-[#d4af37]/50 bg-gradient-to-br from-[#d4af37]/35 to-transparent"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 right-0 h-5 w-5 rounded-bl-lg border-l border-b border-[#d4af37]/50 bg-gradient-to-bl from-[#d4af37]/35 to-transparent"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 left-0 h-5 w-5 rounded-tr-lg border-r border-t border-[#d4af37]/50 bg-gradient-to-tr from-[#d4af37]/35 to-transparent"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 right-0 h-5 w-5 rounded-tl-lg border-l border-t border-[#d4af37]/50 bg-gradient-to-tl from-[#d4af37]/35 to-transparent"
                  />

                  {/* Two Brass Latch Clasps on Lid */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none relative z-10 mx-auto mb-4 flex max-w-md items-center justify-between px-6 sm:px-12"
                  >
                    <div className="flex flex-col items-center">
                      <span className="h-2.5 w-8 rounded-b-sm bg-gradient-to-b from-[#e0bc66] via-[#b8862d] to-[#7d5818] shadow-xs ring-1 ring-black/40" />
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c79a4b]/30 bg-black/30 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#e0bc66]">
                      <Scissors className="h-3 w-3" />
                      Kuaförün Konumu
                    </span>
                    <div className="flex flex-col items-center">
                      <span className="h-2.5 w-8 rounded-b-sm bg-gradient-to-b from-[#e0bc66] via-[#b8862d] to-[#7d5818] shadow-xs ring-1 ring-black/40" />
                    </div>
                  </div>

                  {/* Case Inner Header */}
                  <div className="relative z-10 mb-4 flex flex-wrap items-center justify-between gap-3 px-1 sm:px-2">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#c79a4b]/35 bg-[#b8862d]/15 text-[#e0bc66]">
                        <MapPin className="h-4 w-4" />
                      </span>
                      <div className="space-y-0.5">
                        <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white leading-tight">
                          Neredeyiz?
                        </h2>
                        <p className="text-xs sm:text-sm text-white/75">
                          {settings.address || "Merkez Mahallesi, Örnek Cadde No: 1"}
                        </p>
                      </div>
                    </div>
                    {settings.maps_url && (
                      <a
                        href={settings.maps_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#c79a4b]/45 bg-[#b8862d]/20 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f3d999] transition-colors hover:bg-[#b8862d] hover:text-[#14100d]"
                      >
                        Yol Tarifi Al
                        <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>

                  {/* Recessed Velvet-Lined Map Compartment */}
                  <div className="relative z-10 overflow-hidden rounded-xl border border-[#c79a4b]/25 bg-[#0e0b09] p-1.5 shadow-[inset_0_3px_16px_rgba(0,0,0,0.65)]">
                    <div className="overflow-hidden rounded-lg">
                      <iframe
                        src={
                          settings.maps_url &&
                          (settings.maps_url.includes("output=embed") ||
                            settings.maps_url.includes("/maps/embed"))
                            ? settings.maps_url
                            : "https://maps.google.com/maps?q=41.0082,28.9784&z=12&output=embed"
                        }
                        title={`${settings.business_name} Konumu`}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="h-[320px] sm:h-[380px] w-full border-0"
                        allowFullScreen
                      />
                    </div>
                  </div>
                </div>
              </TiltFrame>
            </div>
          </RevealSection>

          {/* CTA & Architectural Highlights */}
          <RevealSection delayMs={160} className="space-y-8 text-center pt-2">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link href="/randevu">
                <Button size="lg" className="btn-randevu-shine">
                  <CalendarCheck className="h-3.5 w-3.5 text-[#f3d999]" />
                  Randevu Al
                </Button>
              </Link>
              <Link href="/hizmetler">
                <Button variant="outline" size="lg">
                  Hizmetleri İncele
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
            <div className="mx-auto grid max-w-3xl grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-border-subtle rounded-[4px] border border-border-subtle bg-surface text-xs uppercase tracking-[0.14em] font-semibold text-ink">
              <div className="flex items-center justify-center gap-2.5 px-5 py-3.5">
                <ShieldCheck className="h-4 w-4 text-accent" />
                <span>Steril Ekipman</span>
              </div>
              <div className="flex items-center justify-center gap-2.5 px-5 py-3.5">
                <Clock className="h-4 w-4 text-accent" />
                <span>Özenli &amp; Dakik Hizmet</span>
              </div>
              <div className="flex items-center justify-center gap-2.5 px-5 py-3.5">
                <Sparkles className="h-4 w-4 text-accent" />
                <span>Kişiye Özel Kesim</span>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* Hours, Location & CTA */}
      <section className="bg-canvas">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="grid gap-8 md:grid-cols-2">
            <Card>
              <CardContent className="p-7 space-y-5">
                <div className="flex items-center gap-2 text-accent">
                  <Clock className="h-5 w-5" />
                  <h2 className="font-display text-2xl font-bold text-ink">
                    Çalışma Saatleri
                  </h2>
                </div>
                <ul className="divide-y divide-border-subtle text-sm">
                  {DAY_ORDER.map((dayKey) => {
                    const day = settings.working_hours[dayKey];
                    return (
                      <li
                        key={dayKey}
                        className="flex items-center justify-between py-2.5"
                      >
                        <span className="text-ink-secondary">
                          {DAY_LABELS_TR[dayKey]}
                        </span>
                        <span className="font-medium text-ink">
                          {day?.is_open
                            ? `${day.open} – ${day.close}`
                            : "Kapalı"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </CardContent>
            </Card>

            <Card className="flex flex-col justify-between">
              <CardContent className="p-7 space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-accent">
                    <MapPin className="h-5 w-5" />
                    <h2 className="font-display text-2xl font-bold text-ink">
                      Konum & İletişim
                    </h2>
                  </div>
                  <p className="text-sm text-ink-secondary leading-relaxed">
                    {settings.address}
                  </p>
                </div>

                <div className="space-y-3 text-sm">
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                    className="flex items-center gap-2.5 text-ink hover:text-accent transition-colors"
                  >
                    <Phone className="h-4 w-4 text-accent" />
                    <span>{settings.phone}</span>
                  </a>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link href="/iletisim">
                    <Button size="lg">
                      <Phone className="h-4 w-4" />
                      İletişime Geç
                    </Button>
                  </Link>
                  {settings.maps_url && (
                    <a
                      href={settings.maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button variant="outline" size="lg">
                        Haritada Aç
                      </Button>
                    </a>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
