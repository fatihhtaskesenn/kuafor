"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  ArrowUpRight,
  Home,
  Scissors,
  Sparkles,
  Image as ImageIcon,
  MapPin,
  CalendarCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  InstagramIcon,
  TikTokIcon,
  WhatsAppIcon,
} from "@/components/ui/social-icons";
import { cn } from "@/lib/utils/cn";

interface HeaderProps {
  businessName: string;
  logoPath?: string | null;
  instagramUrl?: string;
  tiktokUrl?: string;
  whatsapp?: string;
}

const NAV_LINKS = [
  { href: "/", label: "Ana Sayfa", icon: Home },
  { href: "/hizmetler", label: "Hizmetler", icon: Scissors },
  { href: "/stiller", label: "Stiller", icon: Sparkles },
  { href: "/galeri", label: "Galeri", icon: ImageIcon },
  { href: "/iletisim", label: "İletişim", icon: MapPin },
];

export function PublicHeader({
  businessName,
  instagramUrl,
  tiktokUrl,
  whatsapp,
}: HeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [activePill, setActivePill] = useState<{
    left: number;
    width: number;
    ready: boolean;
  }>({ left: 0, width: 0, ready: false });
  const [hoverPill, setHoverPill] = useState<{
    left: number;
    width: number;
    visible: boolean;
  }>({ left: 0, width: 0, visible: false });

  const activeIndex = NAV_LINKS.findIndex((item) =>
    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
  );

  const syncActivePill = useCallback(() => {
    const el = linkRefs.current[activeIndex];
    if (!el) {
      setActivePill((prev) => ({ ...prev, ready: false }));
      return;
    }
    setActivePill({
      left: el.offsetLeft,
      width: el.offsetWidth,
      ready: true,
    });
  }, [activeIndex]);

  useEffect(() => {
    syncActivePill();
    window.addEventListener("resize", syncActivePill);
    return () => window.removeEventListener("resize", syncActivePill);
  }, [syncActivePill]);

  const handleNavHover = (index: number) => {
    const el = linkRefs.current[index];
    if (!el) return;
    setHoverPill({
      left: el.offsetLeft,
      width: el.offsetWidth,
      visible: true,
    });
  };

  const handleNavLeave = () => {
    setHoverPill((prev) => ({ ...prev, visible: false }));
  };
  const igHref = instagramUrl || "https://www.instagram.com/";
  const tiktokHref = tiktokUrl || "https://www.tiktok.com/";
  const waDigits = (whatsapp || "905000000000").replace(/\D/g, "");
  const waHref = `https://wa.me/${waDigits}`;

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        aria-label={businessName}
        className="sticky top-0 z-40 bg-white/35 backdrop-blur-md transition-colors"
      >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-8">
        <nav
          ref={navRef}
          aria-label="Ana menü"
          onMouseLeave={handleNavLeave}
          className="relative hidden md:flex items-center gap-0.5"
        >
          {/* Delicate gliding hover pill */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0.5 bottom-0.5 rounded-full bg-black/[0.022] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              left: hoverPill.left,
              width: hoverPill.width,
              opacity: hoverPill.visible ? 1 : 0,
            }}
          />

          {/* Smooth gliding active pill + precision hairline */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0.5 bottom-0.5 rounded-full bg-white/75 ring-1 ring-black/[0.05] shadow-[0_1px_4px_rgba(15,23,42,0.05)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              left: activePill.left,
              width: activePill.width,
              opacity: activePill.ready ? 1 : 0,
            }}
          >
            <span className="absolute inset-x-4 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-accent/65 to-transparent" />
          </span>

          {NAV_LINKS.map((item, idx) => {
            const Icon = item.icon;
            const active = idx === activeIndex;
            return (
              <Link
                key={item.href}
                href={item.href}
                ref={(el) => {
                  linkRefs.current[idx] = el;
                }}
                onMouseEnter={() => handleNavHover(idx)}
                className={cn(
                  "group relative z-10 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors duration-300 whitespace-nowrap",
                  active
                    ? "text-ink"
                    : "text-ink-secondary/75 hover:text-ink"
                )}
              >
                <Icon
                  className={cn(
                    "h-3.5 w-3.5 shrink-0 transition-all duration-300 ease-out group-hover:-translate-y-[0.5px] group-hover:scale-110",
                    active
                      ? "text-accent"
                      : "text-ink-muted group-hover:text-ink"
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex shrink-0 items-center justify-end gap-1.5">
          <a
            href={igHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            title="Instagram"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-black/[0.08] bg-transparent text-ink-secondary hover:-translate-y-[1px] hover:border-black/25 hover:bg-black/[0.03] hover:text-ink transition-all duration-300"
          >
            <InstagramIcon className="h-4 w-4" />
          </a>
          <a
            href={tiktokHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="TikTok"
            title="TikTok"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-black/[0.08] bg-transparent text-ink-secondary hover:-translate-y-[1px] hover:border-black/25 hover:bg-black/[0.03] hover:text-ink transition-all duration-300"
          >
            <TikTokIcon className="h-4 w-4" />
          </a>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
            title="WhatsApp"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-black/[0.08] bg-transparent text-ink-secondary hover:-translate-y-[1px] hover:border-black/25 hover:bg-black/[0.03] hover:text-ink transition-all duration-300"
          >
            <WhatsAppIcon className="h-4 w-4" />
          </a>
          <Link href="/randevu" className="ml-1">
            <Button size="sm" className="btn-randevu-shine h-9 px-4">
              <CalendarCheck className="h-3.5 w-3.5 text-[#f3d999]" />
              Randevu Al
            </Button>
          </Link>
        </div>

        <div className="flex w-full items-center justify-between md:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Menüyü kapat" : "Menüyü aç"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border-subtle bg-surface text-ink cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <div className="flex items-center gap-1.5">
            <a
              href={igHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#DD2A7B]/25 bg-surface text-ink hover:border-[#DD2A7B]/55 transition-colors"
            >
              <InstagramIcon className="h-5 w-5" />
            </a>
            <a
              href={tiktokHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border-subtle bg-surface text-ink hover:border-[#FE2C55]/45 transition-colors"
            >
              <TikTokIcon className="h-5 w-5" />
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#25D366]/30 bg-surface text-ink hover:border-[#25D366]/60 transition-colors"
            >
              <WhatsAppIcon className="h-5 w-5" />
            </a>
            <Link href="/randevu">
              <Button size="md" className="btn-randevu-shine font-semibold">
                <CalendarCheck className="h-4 w-4 text-[#f3d999]" />
                Randevu Al
              </Button>
            </Link>
          </div>
        </div>
      </div>

      </header>

      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobil menü"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-canvas px-6 py-6 md:hidden"
        >
          <div className="flex items-center justify-between">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              aria-label={businessName}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/media/kuaforpng.png"
                alt={businessName}
                className="h-11 w-auto object-contain"
              />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Menüyü kapat"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-subtle bg-surface text-ink shadow-xs cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav
            aria-label="Mobil menü linkleri"
            className="flex flex-col items-center justify-center gap-5 my-auto"
          >
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "font-display text-3xl font-semibold tracking-tight transition-colors py-1",
                    active
                      ? "text-ink underline underline-offset-8 decoration-accent decoration-2"
                      : "text-ink-secondary hover:text-ink"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="space-y-3 border-t border-border-subtle pt-5">
            <Link
              href="/randevu"
              onClick={() => setMobileOpen(false)}
              className="block"
            >
              <Button size="lg" className="btn-randevu-shine w-full h-12 text-base font-semibold">
                <CalendarCheck className="h-4 w-4 text-[#f3d999]" />
                Randevu Al
              </Button>
            </Link>
            <div className="grid grid-cols-3 gap-2">
              <a
                href={igHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-md border border-border-subtle bg-surface py-2.5 text-xs font-medium text-ink hover:border-border-strong transition-colors"
              >
                <InstagramIcon className="h-4 w-4 text-accent" />
                <span>Instagram</span>
                <ArrowUpRight className="h-3 w-3 text-ink-muted" />
              </a>
              <a
                href={tiktokHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-md border border-border-subtle bg-surface py-2.5 text-xs font-medium text-ink hover:border-border-strong transition-colors"
              >
                <TikTokIcon className="h-4 w-4 text-accent" />
                <span>TikTok</span>
                <ArrowUpRight className="h-3 w-3 text-ink-muted" />
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-md border border-border-subtle bg-surface py-2.5 text-xs font-medium text-ink hover:border-border-strong transition-colors"
              >
                <WhatsAppIcon className="h-4 w-4 text-accent" />
                <span>WhatsApp</span>
                <ArrowUpRight className="h-3 w-3 text-ink-muted" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
