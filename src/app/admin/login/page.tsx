"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Laptop,
  Loader2,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
} from "lucide-react";
import { getLoginBarbersAction, loginAdminAction } from "@/app/actions/admin";
import {
  AdminThemeProvider,
  useAdminTheme,
} from "@/components/admin/admin-theme";
import { cn } from "@/lib/utils/cn";

interface LoginBarber {
  id: string;
  name: string;
  title: string;
}

function getInitial(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "B";
  return trimmed.charAt(0).toLocaleUpperCase("tr-TR");
}

function AdminLoginContent() {
  const router = useRouter();
  const { theme, toggleTheme } = useAdminTheme();
  const isDark = theme === "dark";

  const [barbers, setBarbers] = useState<LoginBarber[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    getLoginBarbersAction()
      .then((list) => setBarbers(list))
      .catch(() => setBarbers([]));
  }, []);

  const handleDirectLogin = async (target: {
    loginType: "manager" | "barber" | "kasa";
    barberId: string;
  }) => {
    if (loadingId) return;
    const key =
      target.loginType === "barber" ? target.barberId : target.loginType;
    setServerError(null);
    setLoadingId(key);

    const res = await loginAdminAction({
      login_type: target.loginType,
      barber_id: target.barberId,
      password: "",
    });

    if (!res.success) {
      setLoadingId(null);
      setServerError(res.message);
      return;
    }

    router.push(
      target.loginType === "kasa" ? "/admin/kasa" : "/admin/randevular"
    );
    router.refresh();
  };

  const staffBarbers = barbers
    .filter(
      (b) =>
        b.id !== "barber-manager" &&
        b.name.trim().toLocaleLowerCase("tr-TR") !== "yönetici berber"
    )
    .slice(0, 4);

  return (
    <div
      className={cn(
        "relative min-h-screen flex flex-col items-center justify-center overflow-hidden px-4 py-12 transition-colors duration-300",
        isDark ? "bg-[#0c090a] text-[#f5efe6]" : "bg-[#faf9f5] text-ink"
      )}
    >
      {/* Theme Toggle Button */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isDark ? "Açık moda geç" : "Koyu moda geç"}
        title={isDark ? "Açık Mod" : "Koyu Mod"}
        className={cn(
          "fixed right-4 top-4 z-30 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium backdrop-blur-md transition-all cursor-pointer",
          isDark
            ? "border-[#d8a74a]/30 bg-[#181316]/85 text-[#f3d999] hover:border-[#d8a74a]/70 hover:bg-[#231b1f]"
            : "border-border-subtle bg-white/85 text-ink hover:border-accent/50"
        )}
      >
        {isDark ? (
          <>
            <Sun className="h-3.5 w-3.5" />
            <span>Açık Mod</span>
          </>
        ) : (
          <>
            <Moon className="h-3.5 w-3.5" />
            <span>Koyu Mod</span>
          </>
        )}
      </button>

      {/* Soft Luxury Ambient Glows */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -top-32 left-1/2 h-[440px] w-[640px] -translate-x-1/2 rounded-full blur-2xl",
          isDark
            ? "bg-[radial-gradient(circle,rgba(212,175,55,0.24)_0%,rgba(184,134,45,0.08)_50%,transparent_75%)]"
            : "bg-[radial-gradient(circle,rgba(184,134,45,0.18)_0%,rgba(224,188,102,0.06)_50%,transparent_75%)]"
        )}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/2 h-[320px] w-[520px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(184,134,45,0.12)_0%,transparent_70%)] blur-2xl"
      />

      <div className="relative z-10 w-full max-w-md space-y-6">
        {/* Shining Logo Showcase */}
        <div className="text-center space-y-3">
          <div className="relative mx-auto inline-flex items-center justify-center px-6 py-3">
            {/* Radiant Golden Aura Behind Logo */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.42)_0%,rgba(212,175,55,0.14)_52%,transparent_76%)] animate-pulse"
            />
            {/* Illuminated Plaque so Dark Burgundy Logo Always Shines Clearly */}
            <div
              className={cn(
                "relative overflow-hidden rounded-3xl px-7 py-4 transition-all",
                isDark
                  ? "border border-[#e0bc66]/55 bg-gradient-to-b from-[#fffdf7] via-[#fbf5e6] to-[#f1e3c0] shadow-[0_0_45px_rgba(212,175,55,0.42),inset_0_1px_0_rgba(255,255,255,0.9)]"
                  : "border border-accent/25 bg-white/90 shadow-[0_12px_36px_rgba(184,134,45,0.18)]"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/media/kuaforpng.png"
                alt="Kuaför Studio"
                className="relative z-10 mx-auto h-20 sm:h-24 w-auto object-contain drop-shadow-[0_4px_12px_rgba(184,134,45,0.28)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 w-1/2 bg-gradient-to-r from-transparent via-white/75 to-transparent -skew-x-12 animate-[randevu-shimmer_2.8s_ease-in-out_infinite]"
              />
            </div>
          </div>

          <div>
            <div
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] backdrop-blur-sm",
                isDark
                  ? "border-[#d8a74a]/35 bg-[#1a1417]/80 text-[#f3d999]"
                  : "border-accent/25 bg-white/80 text-accent shadow-xs"
              )}
            >
              <Sparkles className="h-3 w-3" />
              <span>Randevu &amp; Yönetim Paneli</span>
            </div>
          </div>
        </div>

        {/* Elevated Panel Card */}
        <div
          className={cn(
            "relative overflow-hidden rounded-3xl border p-5 sm:p-6 backdrop-blur-xl space-y-5",
            isDark
              ? "border-[#d8a74a]/25 bg-[#151113]/90 shadow-[0_24px_64px_-12px_rgba(0,0,0,0.7)]"
              : "border-accent/20 bg-white/85 shadow-[0_24px_60px_-16px_rgba(20,22,28,0.12)]"
          )}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#d8a74a]/70 to-transparent"
          />

          {serverError && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/30 bg-red-500/15 p-3 text-center text-sm text-red-400"
            >
              {serverError}
            </div>
          )}

          {/* Featured Manager Card */}
          <div className="space-y-2">
            <p
              className={cn(
                "px-1 text-[10px] font-semibold uppercase tracking-[0.2em]",
                isDark ? "text-[#9f8f85]" : "text-ink-muted"
              )}
            >
              Yönetim
            </p>
            <button
              type="button"
              disabled={Boolean(loadingId)}
              onClick={() =>
                handleDirectLogin({
                  loginType: "manager",
                  barberId: "",
                })
              }
              className={cn(
                "group flex w-full items-center justify-between gap-4 rounded-2xl border px-4 py-3.5 text-left transition-all duration-300 cursor-pointer active:scale-[0.99]",
                isDark
                  ? "border-[#d8a74a]/40 bg-gradient-to-r from-[#261d17] via-[#1c1618] to-[#161214] hover:border-[#e0bc66] hover:shadow-[0_12px_30px_-8px_rgba(212,175,55,0.28)]"
                  : "border-accent/35 bg-gradient-to-r from-accent/[0.08] via-white to-white shadow-xs hover:border-accent hover:from-accent/[0.14] hover:shadow-md",
                loadingId && loadingId !== "manager" && "opacity-60"
              )}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-full shadow-xs transition-transform duration-300 group-hover:scale-105",
                    isDark
                      ? "bg-gradient-to-br from-[#f3d47c] via-[#d8a74a] to-[#a67624] text-[#140e08]"
                      : "bg-[#14161c] text-white"
                  )}
                >
                  {loadingId === "manager" ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <ShieldCheck
                      className={cn(
                        "h-5 w-5",
                        isDark ? "text-[#140e08]" : "text-[#f3d999]"
                      )}
                    />
                  )}
                </span>
                <div className="space-y-0.5 min-w-0">
                  <p
                    className={cn(
                      "font-display text-base font-bold truncate",
                      isDark ? "text-[#fdf6e3]" : "text-ink"
                    )}
                  >
                    Yönetici
                  </p>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#d8a74a]">
                    Yönetici Berber
                  </p>
                </div>
              </div>
              <ArrowRight
                className={cn(
                  "h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#d8a74a]",
                  isDark ? "text-[#9f8f85]" : "text-ink-muted"
                )}
              />
            </button>
          </div>

          {/* 4 Staff Barbers Grid */}
          {staffBarbers.length > 0 && (
            <div className="space-y-2">
              <p
                className={cn(
                  "px-1 text-[10px] font-semibold uppercase tracking-[0.2em]",
                  isDark ? "text-[#9f8f85]" : "text-ink-muted"
                )}
              >
                Berber Ekibi
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {staffBarbers.map((barber) => {
                  const isLoading = loadingId === barber.id;
                  return (
                    <button
                      key={barber.id}
                      type="button"
                      disabled={Boolean(loadingId)}
                      onClick={() =>
                        handleDirectLogin({
                          loginType: "barber",
                          barberId: barber.id,
                        })
                      }
                      className={cn(
                        "group flex items-center gap-3 rounded-2xl border p-3 text-left transition-all duration-300 cursor-pointer active:scale-[0.98]",
                        isDark
                          ? "border-white/[0.08] bg-[#1c171a] hover:border-[#d8a74a]/55 hover:bg-[#241d21]"
                          : "border-border-subtle bg-surface/60 hover:border-accent/55 hover:bg-accent/[0.06] hover:shadow-xs",
                        loadingId && !isLoading && "opacity-60"
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-display text-sm font-bold transition-colors duration-300",
                          isDark
                            ? "border-[#d8a74a]/30 bg-[#120e10] text-[#f3d999] group-hover:border-[#e0bc66] group-hover:bg-[#d8a74a] group-hover:text-[#140e08]"
                            : "border-border-subtle bg-white text-ink group-hover:border-accent group-hover:bg-[#14161c] group-hover:text-white"
                        )}
                      >
                        {isLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          getInitial(barber.name)
                        )}
                      </span>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p
                          className={cn(
                            "font-display text-sm font-semibold truncate",
                            isDark ? "text-[#f5efe6]" : "text-ink"
                          )}
                        >
                          {barber.name}
                        </p>
                        <p
                          className={cn(
                            "text-[10px] font-medium uppercase tracking-[0.14em]",
                            isDark ? "text-[#9f8f85]" : "text-ink-muted"
                          )}
                        >
                          Berber
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Kasa Paneli */}
          <div
            className={cn(
              "space-y-2 pt-2 border-t",
              isDark ? "border-white/[0.08]" : "border-border-subtle/70"
            )}
          >
            <button
              type="button"
              disabled={Boolean(loadingId)}
              onClick={() =>
                handleDirectLogin({
                  loginType: "kasa",
                  barberId: "",
                })
              }
              className={cn(
                "group flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 transition-all duration-300 cursor-pointer active:scale-[0.99]",
                isDark
                  ? "border-white/[0.08] bg-[#1c171a] hover:border-[#d8a74a]/55 hover:bg-[#241d21]"
                  : "border-border-subtle bg-surface/70 hover:border-accent/55 hover:bg-accent/[0.06] hover:shadow-xs",
                loadingId && loadingId !== "kasa" && "opacity-60"
              )}
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#d8a74a]/15 text-[#d8a74a]">
                  {loadingId === "kasa" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Laptop className="h-4 w-4" />
                  )}
                </span>
                <div className="text-left">
                  <p
                    className={cn(
                      "font-display text-sm font-bold",
                      isDark ? "text-[#f5efe6]" : "text-ink"
                    )}
                  >
                    Kasa Paneli
                  </p>
                  <p
                    className={cn(
                      "text-[11px]",
                      isDark ? "text-[#9f8f85]" : "text-ink-secondary"
                    )}
                  >
                    Günlük ciro ve kasa takibi
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-[#d8a74a]/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#d8a74a]">
                Kasa
              </span>
            </button>
          </div>
        </div>

        {/* Bottom Helper & Back Link */}
        <div className="text-center space-y-2">
          <p
            className={cn(
              "text-xs",
              isDark ? "text-[#9f8f85]" : "text-ink-muted"
            )}
          >
            Şifresiz tek tıkla giriş için profilinize dokunun
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#d8a74a] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Müşteri sitesine dön
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <AdminThemeProvider>
      <AdminLoginContent />
    </AdminThemeProvider>
  );
}
