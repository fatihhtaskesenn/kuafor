"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Image as ImageIcon } from "lucide-react";
import type { GalleryImage } from "@/types/database";
import { getStoragePublicUrl } from "@/lib/supabase/config";
import { cn } from "@/lib/utils/cn";

interface IntroHeroVideoProps {
  featuredImages?: GalleryImage[];
}

function FeaturedPhotoBox({
  image,
  className,
  style,
  fallbackTone,
}: {
  image?: GalleryImage;
  className?: string;
  style?: React.CSSProperties;
  fallbackTone: "wine" | "slate";
}) {
  const src = image ? getStoragePublicUrl(image.storage_path) : null;

  return (
    <Link
      href="/galeri"
      aria-label={image?.alt_text || "Galeriden öne çıkan fotoğraf"}
      style={style}
      className={cn(
        "group block rounded-[3px] border border-black/[0.08] bg-[#fcfbf7] p-1.5 pb-4 sm:p-2 sm:pb-6 shadow-[0_14px_30px_-8px_rgba(20,22,28,0.22),0_3px_8px_rgba(20,22,28,0.08)] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:z-30 hover:scale-[1.04] hover:shadow-[0_20px_38px_-8px_rgba(20,22,28,0.28)]",
        className
      )}
    >
      {/* Translucent Washi / Masking Tape Strip */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2.5 left-1/2 z-20 h-4 w-12 sm:w-14 -translate-x-1/2 -rotate-2 rounded-[1px] border border-[#d8cbb0]/70 bg-[#f3ebd8]/85 shadow-[0_1px_2px_rgba(20,22,28,0.12)] backdrop-blur-[1px]"
      />
      <div className="relative h-full w-full overflow-hidden rounded-[2px] bg-muted/40">
        {src ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={image?.alt_text || "Galeri fotoğrafı"}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            {image?.caption && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-2.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                <p className="truncate text-[11px] font-medium text-white">
                  {image.caption}
                </p>
              </div>
            )}
          </>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[#f2efe8] p-3 text-[#4a5262]">
            <ImageIcon className="h-6 w-6 opacity-60 transition-transform duration-300 group-hover:scale-110" />
            <span className="text-[10px] font-semibold uppercase tracking-widest opacity-70">
              Galeri
            </span>
          </div>
        )}
      </div>
    </Link>
  );
}

export function IntroHeroVideo({ featuredImages = [] }: IntroHeroVideoProps) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastTapRef = useRef<number>(0);

  const validImages = featuredImages.filter((img) =>
    Boolean(getStoragePublicUrl(img.storage_path))
  );
  const [swapped, setSwapped] = useState(false);

  useEffect(() => {
    if (validImages.length <= 1) return;
    const interval = setInterval(() => {
      setSwapped((prev) => !prev);
    }, 2400);
    return () => clearInterval(interval);
  }, [validImages.length]);

  const [leftBack, leftFront, rightBack, rightFront] = [
    validImages[0],
    validImages[1],
    validImages[2],
    validImages[3],
  ];

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = 1.5;
    video.play().catch(() => {
      // Autoplay fallback if browser policy blocks playback
    });
  }, []);

  const handleEnded = () => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    if (Number.isFinite(video.duration) && video.duration > 0) {
      video.currentTime = Math.max(0, video.duration - 0.05);
    }
  };

  const handleIntroClick = () => {
    const now = Date.now();
    if (now - lastTapRef.current <= 400) {
      lastTapRef.current = 0;
      router.push("/admin");
      return;
    }
    lastTapRef.current = now;
  };

  return (
    <section
      aria-label="Kuaför Studio Tanıtım"
      className="relative w-full overflow-hidden bg-transparent pt-3 pb-6"
    >
      <div className="relative z-10 mx-auto flex max-w-[100rem] items-center justify-between gap-3 lg:gap-6 px-4 sm:px-6 lg:px-10 pt-2 pb-4 md:py-6 lg:py-10">
        {/* Left Taped Post-it Photo Notes */}
        <div className="relative hidden md:block h-72 lg:h-[23rem] xl:h-[27rem] flex-1 min-w-0 max-w-[29rem]">
          <FeaturedPhotoBox
            image={leftBack}
            fallbackTone="wine"
            style={{
              left: swapped ? "36%" : "2%",
              top: swapped ? "4%" : "10%",
              width: swapped ? "60%" : "54%",
              height: swapped ? "90%" : "82%",
              transform: swapped ? "rotate(2deg)" : "rotate(-4deg)",
              zIndex: swapped ? 20 : 10,
            }}
            className="absolute"
          />
          <FeaturedPhotoBox
            image={leftFront}
            fallbackTone="slate"
            style={{
              left: swapped ? "2%" : "36%",
              top: swapped ? "10%" : "4%",
              width: swapped ? "54%" : "60%",
              height: swapped ? "82%" : "90%",
              transform: swapped ? "rotate(-4deg)" : "rotate(2deg)",
              zIndex: swapped ? 10 : 20,
            }}
            className="absolute"
          />
        </div>

        {/* Center Intro Video (Large & prominent, unclipped on mobile) */}
        <div
          className="relative w-full max-w-[20rem] sm:max-w-md md:w-72 lg:w-[25rem] xl:w-[31rem] shrink-0 mx-auto"
          onClick={handleIntroClick}
        >
          <div
            className="relative mx-auto overflow-hidden py-3 md:py-0"
            style={{
              WebkitMaskImage:
                "radial-gradient(closest-side at 50% 50%, #000 68%, rgba(0,0,0,0.65) 84%, transparent 100%)",
              maskImage:
                "radial-gradient(closest-side at 50% 50%, #000 68%, rgba(0,0,0,0.65) 84%, transparent 100%)",
            }}
          >
            <video
              ref={videoRef}
              src="/media/kuaforintro.mp4"
              autoPlay
              muted
              playsInline
              preload="auto"
              onLoadedMetadata={(e) => {
                e.currentTarget.playbackRate = 1.5;
              }}
              onPlay={(e) => {
                e.currentTarget.playbackRate = 1.5;
              }}
              onEnded={handleEnded}
              className="mx-auto block w-full max-h-[34vh] md:max-h-[56vh] object-contain scale-[1.08] md:scale-[1.42] lg:scale-[1.48] mix-blend-multiply brightness-[1.03] contrast-[1.03] select-none"
            />
          </div>
        </div>

        {/* Right Taped Post-it Photo Notes */}
        <div className="relative hidden md:block h-72 lg:h-[23rem] xl:h-[27rem] flex-1 min-w-0 max-w-[29rem]">
          <FeaturedPhotoBox
            image={rightFront}
            fallbackTone="slate"
            style={{
              left: swapped ? "44%" : "4%",
              top: swapped ? "10%" : "4%",
              width: swapped ? "54%" : "60%",
              height: swapped ? "82%" : "90%",
              transform: swapped ? "rotate(4deg)" : "rotate(-2deg)",
              zIndex: swapped ? 10 : 20,
            }}
            className="absolute"
          />
          <FeaturedPhotoBox
            image={rightBack}
            fallbackTone="wine"
            style={{
              left: swapped ? "4%" : "44%",
              top: swapped ? "4%" : "10%",
              width: swapped ? "60%" : "54%",
              height: swapped ? "90%" : "82%",
              transform: swapped ? "rotate(-2deg)" : "rotate(4deg)",
              zIndex: swapped ? 20 : 10,
            }}
            className="absolute"
          />
        </div>
      </div>

      {/* Mobile Taped Post-it Photo Notes */}
      <div className="relative z-10 mt-3 grid grid-cols-2 gap-4 max-w-md mx-auto px-4 pb-6 md:hidden">
        <div className="relative h-48 sm:h-56">
          <FeaturedPhotoBox
            image={leftBack}
            fallbackTone="wine"
            style={{
              left: swapped ? "32%" : "2%",
              top: swapped ? "2%" : "10%",
              width: swapped ? "66%" : "58%",
              height: swapped ? "92%" : "82%",
              transform: swapped ? "rotate(2deg)" : "rotate(-4deg)",
              zIndex: swapped ? 20 : 10,
            }}
            className="absolute"
          />
          <FeaturedPhotoBox
            image={leftFront}
            fallbackTone="slate"
            style={{
              left: swapped ? "2%" : "32%",
              top: swapped ? "10%" : "2%",
              width: swapped ? "58%" : "66%",
              height: swapped ? "82%" : "92%",
              transform: swapped ? "rotate(-4deg)" : "rotate(2deg)",
              zIndex: swapped ? 10 : 20,
            }}
            className="absolute"
          />
        </div>
        <div className="relative h-48 sm:h-56">
          <FeaturedPhotoBox
            image={rightFront}
            fallbackTone="slate"
            style={{
              left: swapped ? "40%" : "2%",
              top: swapped ? "10%" : "2%",
              width: swapped ? "58%" : "66%",
              height: swapped ? "82%" : "92%",
              transform: swapped ? "rotate(4deg)" : "rotate(-2deg)",
              zIndex: swapped ? 10 : 20,
            }}
            className="absolute"
          />
          <FeaturedPhotoBox
            image={rightBack}
            fallbackTone="wine"
            style={{
              left: swapped ? "2%" : "40%",
              top: swapped ? "2%" : "10%",
              width: swapped ? "66%" : "58%",
              height: swapped ? "92%" : "82%",
              transform: swapped ? "rotate(-2deg)" : "rotate(4deg)",
              zIndex: swapped ? 20 : 10,
            }}
            className="absolute"
          />
        </div>
      </div>
    </section>
  );
}
