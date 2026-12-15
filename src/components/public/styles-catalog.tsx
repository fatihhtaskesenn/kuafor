"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export type StyleTag = "kisa" | "orta" | "uzun" | "dalgali" | "fade" | "klasik";

export interface StyleItem {
  id: string;
  src: string;
  category: "sac" | "sakal";
  label: string;
  tags: StyleTag[];
}

interface StylesCatalogProps {
  hairItems: StyleItem[];
  beardItems: StyleItem[];
}

type CategoryFilter = "all" | "sac" | "sakal";
type TagFilter = "all" | StyleTag;

const TAG_OPTIONS: { key: TagFilter; label: string }[] = [
  { key: "all", label: "Tümü" },
  { key: "kisa", label: "Kısa" },
  { key: "orta", label: "Orta" },
  { key: "uzun", label: "Uzun" },
  { key: "dalgali", label: "Dalgalı" },
  { key: "fade", label: "Fade" },
  { key: "klasik", label: "Klasik" },
];

export function StylesCatalog({ hairItems, beardItems }: StylesCatalogProps) {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [tagFilter, setTagFilter] = useState<TagFilter>("all");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const categoryItems = useMemo(() => {
    if (categoryFilter === "sac") return hairItems;
    if (categoryFilter === "sakal") return beardItems;
    return [...hairItems, ...beardItems];
  }, [categoryFilter, hairItems, beardItems]);

  const availableTags = useMemo(() => {
    return TAG_OPTIONS.filter(
      (opt) =>
        opt.key === "all" ||
        categoryItems.some((item) => item.tags.includes(opt.key as StyleTag))
    );
  }, [categoryItems]);

  const items = useMemo(() => {
    if (tagFilter === "all") return categoryItems;
    return categoryItems.filter((item) => item.tags.includes(tagFilter));
  }, [categoryItems, tagFilter]);

  const handleCategoryChange = (nextCategory: CategoryFilter) => {
    setCategoryFilter(nextCategory);
    setTagFilter("all");
    setActiveIndex(null);
  };

  const handleTagChange = (nextTag: TagFilter) => {
    setTagFilter(nextTag);
    setActiveIndex(null);
  };

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null || items.length === 0) return null;
      return (prev - 1 + items.length) % items.length;
    });
  }, [items.length]);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null || items.length === 0) return null;
      return (prev + 1) % items.length;
    });
  }, [items.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      else if (e.key === "ArrowLeft") handlePrev();
      else if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, handlePrev, handleNext]);

  const activeItem =
    activeIndex !== null ? (items[activeIndex] ?? null) : null;

  const categoryTabs: { key: CategoryFilter; label: string; count: number }[] = [
    { key: "all", label: "Tümü", count: hairItems.length + beardItems.length },
    { key: "sac", label: "Saçlar", count: hairItems.length },
    { key: "sakal", label: "Sakallar", count: beardItems.length },
  ];

  return (
    <div className="space-y-12">
      <div className="flex flex-col items-center gap-4 border-b border-border-subtle/70 pb-6">
        <div
          role="tablist"
          aria-label="Stil kategorileri"
          className="inline-flex items-center gap-1 rounded-full border border-border-subtle/80 bg-surface/80 p-1"
        >
          {categoryTabs.map((tab) => {
            const selected = categoryFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => handleCategoryChange(tab.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium transition-all cursor-pointer",
                  selected
                    ? "bg-[#14161c] text-white shadow-xs"
                    : "text-ink-secondary hover:text-ink"
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "text-[11px]",
                    selected ? "text-white/70" : "text-ink-muted"
                  )}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Stil filtreleri"
          className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5 px-1"
        >
          {availableTags.map((tag) => {
            const selected = tagFilter === tag.key;
            return (
              <button
                key={tag.key}
                type="button"
                aria-pressed={selected}
                onClick={() => handleTagChange(tag.key)}
                className={cn(
                  "rounded-full px-2.5 sm:px-3.5 py-1 text-[11px] sm:text-xs font-medium tracking-wide transition-all cursor-pointer",
                  selected
                    ? "bg-accent/12 text-accent ring-1 ring-accent/35"
                    : "text-ink-secondary hover:bg-black/[0.04] hover:text-ink"
                )}
              >
                {tag.label}
              </button>
            );
          })}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-sm text-ink-secondary">
            Seçilen filtreye uygun model bulunamadı.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-x-2.5 gap-y-7 sm:gap-x-8 sm:gap-y-12 md:grid-cols-3 lg:grid-cols-4">
          {items.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              className="group flex flex-col items-center text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xl min-w-0"
            >
              <div className="relative aspect-[5/6] w-full flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.src}
                  alt={`${item.category === "sac" ? "Saç" : "Sakal"} ${item.label}`}
                  loading="lazy"
                  className="h-full w-full object-contain drop-shadow-[0_10px_16px_rgba(20,22,28,0.13)] sm:drop-shadow-[0_12px_20px_rgba(20,22,28,0.13)] transition-all duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.03] group-hover:drop-shadow-[0_20px_30px_rgba(20,22,28,0.2)]"
                />
              </div>
              <div className="mt-1.5 sm:mt-2.5 flex flex-col sm:flex-row items-center gap-0.5 sm:gap-1.5 text-[10px] sm:text-xs leading-tight max-w-full">
                <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-accent/90">
                  {item.category === "sac" ? "Saç" : "Sakal"}
                </span>
                <span className="hidden sm:inline text-ink-muted/60">·</span>
                <span className="font-medium tracking-wide text-ink-secondary group-hover:text-ink transition-colors truncate max-w-full">
                  {item.label}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.label}
          onClick={() => setActiveIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 backdrop-blur-sm p-4"
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label="Kapat"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
                aria-label="Önceki model"
                className="absolute left-3 sm:left-6 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                aria-label="Sonraki model"
                className="absolute right-3 sm:right-6 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[85vh] max-w-2xl flex-col items-center gap-3 p-4"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeItem.src}
              alt={`${activeItem.category === "sac" ? "Saç" : "Sakal"} ${activeItem.label}`}
              className="max-h-[72vh] w-auto object-contain drop-shadow-[0_24px_48px_rgba(0,0,0,0.45)]"
            />
            <div className="flex items-center gap-2.5 text-xs sm:text-sm text-white/90">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/75">
                {activeItem.category === "sac" ? "Saç" : "Sakal"}
              </span>
              <span className="text-white/40">·</span>
              <span className="font-medium">{activeItem.label}</span>
              <span className="text-white/40">·</span>
              <span className="text-white/60">
                {activeIndex + 1} / {items.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
