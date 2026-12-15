import { Play } from "lucide-react";
import type { InstagramReelItem } from "@/lib/data/instagram";

export function InstagramReelsSection({
  reels,
  instagramUrl,
}: {
  reels: InstagramReelItem[];
  instagramUrl: string;
}) {
  const profileUrl = instagramUrl || "https://www.instagram.com/";

  if (reels.length === 0) {
    return (
      <a
        href={profileUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram Reels"
        className="group relative flex aspect-[9/16] w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#1a1d24] via-[#12141a] to-[#0b0c10] p-6 pt-12 pb-10 text-center text-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(184,134,45,0.22),transparent_62%)]"
        />
        <span className="relative z-10 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/75 backdrop-blur-xs">
          Reels
        </span>

        <div className="relative z-10 flex flex-col items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#d8a74a]/45 bg-[#d8a74a]/15 text-[#e8c374] shadow-[0_0_32px_rgba(216,167,74,0.28)] transition-transform duration-300 group-hover:scale-110">
            <Play className="h-7 w-7 fill-current translate-x-0.5" />
          </span>
          <div className="space-y-1">
            <p className="font-display text-lg font-semibold tracking-tight text-white">
              Stüdyodan Kareler
            </p>
            <p className="text-xs text-white/60">
              Kesim ve stil videoları
            </p>
          </div>
        </div>

        <span className="relative z-10 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1.5 text-[11px] font-semibold text-white/90 transition-colors group-hover:bg-[#d8a74a] group-hover:text-[#14161c]">
          Instagram&apos;da İzle →
        </span>
      </a>
    );
  }

  const gridClass =
    reels.length === 1
      ? "mx-auto max-w-xs"
      : reels.length === 2
        ? "mx-auto grid max-w-2xl grid-cols-2 gap-3"
        : reels.length === 3
          ? "mx-auto grid max-w-4xl grid-cols-2 gap-3 lg:grid-cols-3"
          : "grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4";

  return (
    <div className={gridClass}>
      {reels.map((reel) =>
        reel.kind === "embed" ? (
          <div
            key={reel.id}
            className="aspect-[9/16] overflow-hidden rounded-2xl bg-black shadow-[0_24px_48px_rgba(0,0,0,0.5)]"
          >
            <iframe
              src={reel.media_url}
              title="Instagram Reel"
              loading="lazy"
              className="h-full w-full border-0"
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        ) : (
          <div
            key={reel.id}
            className="aspect-[9/16] overflow-hidden rounded-2xl bg-black shadow-[0_24px_48px_rgba(0,0,0,0.5)]"
          >
            <video
              src={reel.media_url}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              className="h-full w-full object-cover"
            />
          </div>
        )
      )}
    </div>
  );
}
