"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Scissors, Sparkles, Image as ImageIcon, MapPin } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const MOBILE_TABS = [
  { href: "/", label: "Ana Sayfa", icon: Home, exact: true },
  { href: "/hizmetler", label: "Hizmetler", icon: Scissors },
  { href: "/stiller", label: "Stiller", icon: Sparkles },
  { href: "/galeri", label: "Galeri", icon: ImageIcon },
  { href: "/iletisim", label: "İletişim", icon: MapPin },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobil alt menü"
      className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-md rounded-[4px] border border-white/10 bg-[#14161c] p-1 text-white shadow-[0_14px_34px_rgba(15,23,42,0.28)] md:hidden"
    >
      <div className="grid grid-cols-5 items-center gap-1">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = tab.exact
            ? pathname === tab.href
            : pathname.startsWith(tab.href);

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 rounded-[2px] py-2 px-1 transition-colors",
                active
                  ? "bg-white text-[#14161c]"
                  : "text-white/75 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="text-[10px] font-semibold leading-none truncate max-w-full">
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
