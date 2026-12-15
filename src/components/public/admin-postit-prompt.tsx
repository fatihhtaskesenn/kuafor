"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function AdminPostitPrompt() {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const showTimer = setTimeout(() => {
      setVisible(true);
    }, 500);

    const hideTimer = setTimeout(() => {
      setVisible(false);
      setTimeout(() => setDismissed(true), 600);
    }, 7500);

    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  const handleDismiss = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setVisible(false);
    setTimeout(() => setDismissed(true), 500);
  };

  if (dismissed) return null;

  return (
    <div
      role="complementary"
      aria-label="Admin paneli kısayolu"
      className={cn(
        "fixed bottom-20 right-3 md:bottom-6 md:right-5 z-40 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
        visible
          ? "translate-x-0 opacity-100"
          : "translate-x-[130%] opacity-0 pointer-events-none"
      )}
    >
      <Link
        href="/admin"
        className="group relative block w-52 sm:w-56 -rotate-2 rounded-[3px] border border-[#e3d280] bg-[#fff7bd] p-3.5 pt-4 text-[#261f0d] shadow-[0_14px_30px_-6px_rgba(20,16,8,0.24),0_3px_8px_rgba(20,16,8,0.08)] transition-transform hover:rotate-0 hover:scale-[1.03]"
      >
        {/* Masking tape strip */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2.5 left-1/2 h-4 w-11 -translate-x-1/2 rotate-2 rounded-[1px] border border-[#d6c89a]/75 bg-[#f4ebd0]/90 shadow-xs"
        />

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Kapat"
          className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full text-[#6f5f2c] hover:bg-black/10 hover:text-[#261f0d] transition-colors cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        <p className="pr-4 text-xs font-semibold leading-snug text-[#261f0d]">
          Admin paneline gitmek ister misiniz?
        </p>

        <span className="mt-2.5 inline-flex items-center gap-1 rounded-[3px] bg-[#181a20] px-2.5 py-1 text-[11px] font-semibold text-[#fdf6e3] shadow-xs transition-transform group-hover:translate-x-0.5">
          <span>Panele Git</span>
          <ArrowRight className="h-3 w-3" />
        </span>
      </Link>
    </div>
  );
}
