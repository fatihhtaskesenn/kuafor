"use client";

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import Link from "next/link";
import {
  Calendar,
  CalendarCheck,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  Phone,
  Scissors,
  User,
  UserCheck,
} from "lucide-react";
import {
  createAppointmentAction,
  getAvailableSlotsAction,
} from "@/app/actions/public";
import type { PublicBarber } from "@/lib/data/public";
import type { Service } from "@/types/database";
import type { SlotTimelineItem } from "@/lib/utils/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

interface AppointmentBookingFormProps {
  services: Service[];
  barbers: PublicBarber[];
  initialServiceId?: string;
  todayStr: string;
  allowSameDay: boolean;
  maxAdvanceDays: number;
}

interface QuickDateOption {
  dateStr: string;
  dayShort: string;
  dayNum: string;
  monthShort: string;
}

function addDays(dateStr: string, offset: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + offset));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

function buildQuickDates(
  todayStr: string,
  allowSameDay: boolean,
  maxAdvanceDays: number
): QuickDateOption[] {
  const startOffset = allowSameDay ? 0 : 1;
  const count = Math.min(Math.max(maxAdvanceDays, 7), 14);
  const dayNames = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
  const monthNames = [
    "Oca",
    "Şub",
    "Mar",
    "Nis",
    "May",
    "Haz",
    "Tem",
    "Ağu",
    "Eyl",
    "Eki",
    "Kas",
    "Ara",
  ];

  const list: QuickDateOption[] = [];
  for (let i = startOffset; i < startOffset + count; i++) {
    const dateStr = addDays(todayStr, i);
    const [y, m, d] = dateStr.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    list.push({
      dateStr,
      dayShort: i === 0 ? "Bugün" : i === 1 ? "Yarın" : dayNames[dt.getUTCDay()],
      dayNum: String(d).padStart(2, "0"),
      monthShort: monthNames[m - 1],
    });
  }
  return list;
}

function formatReadableDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    weekday: "long",
    timeZone: "UTC",
  }).format(dt);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

export function AppointmentBookingForm({
  services,
  barbers,
  initialServiceId,
  todayStr,
  allowSameDay,
  maxAdvanceDays,
}: AppointmentBookingFormProps) {
  const matchedInitialService =
    services.find((s) => s.id === initialServiceId)?.id ?? "";

  const minDate = allowSameDay ? todayStr : addDays(todayStr, 1);
  const maxDate = addDays(todayStr, Math.max(maxAdvanceDays, 1));

  const quickDates = useMemo(
    () => buildQuickDates(todayStr, allowSameDay, maxAdvanceDays),
    [todayStr, allowSameDay, maxAdvanceDays]
  );

  const [serviceId, setServiceId] = useState<string>(matchedInitialService);
  const [barberId, setBarberId] = useState<string>("");
  const [dateStr, setDateStr] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerNote, setCustomerNote] = useState("");

  const [timeline, setTimeline] = useState<SlotTimelineItem[]>([]);
  const [closedReason, setClosedReason] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [confirmed, setConfirmed] = useState<{
    id: string;
    appointment_date: string;
    start_time: string;
    end_time: string;
    status: string;
    serviceName: string;
    barberName: string | null;
  } | null>(null);

  const [isPending, startTransition] = useTransition();

  const step1Ref = useRef<HTMLElement>(null);
  const step2Ref = useRef<HTMLElement>(null);
  const step3Ref = useRef<HTMLElement>(null);
  const step4Ref = useRef<HTMLElement>(null);
  const step5Ref = useRef<HTMLElement>(null);

  const scrollToStep = (ref: React.RefObject<HTMLElement | null>) => {
    setTimeout(() => {
      ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 90);
  };

  const hasService = Boolean(serviceId);
  const hasBarber = barbers.length === 0 || Boolean(barberId);
  const hasDate = Boolean(dateStr);
  const hasTime = Boolean(selectedTime);

  const step2Unlocked = hasService;
  const step3Unlocked = hasService && hasBarber;
  const step4Unlocked = step3Unlocked && hasDate;
  const step5Unlocked = step4Unlocked && hasTime;

  const selectedService = useMemo(
    () => services.find((s) => s.id === serviceId) ?? null,
    [services, serviceId]
  );

  const selectedBarber = useMemo(
    () => barbers.find((b) => b.id === barberId) ?? null,
    [barbers, barberId]
  );

  useEffect(() => {
    if (!serviceId || !dateStr) {
      setTimeline([]);
      setClosedReason(null);
      return;
    }
    if (barbers.length > 0 && !barberId) return;

    let active = true;
    setLoadingSlots(true);
    setSelectedTime("");
    setClosedReason(null);

    getAvailableSlotsAction({
      serviceId,
      dateStr,
      barberId: barberId || undefined,
    })
      .then((res) => {
        if (!active) return;
        setTimeline(res.timeline);
        setClosedReason(res.closedReason);
      })
      .catch(() => {
        if (!active) return;
        setTimeline([]);
        setClosedReason("Uygun saatler yüklenirken bir hata oluştu.");
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });

    return () => {
      active = false;
    };
  }, [serviceId, barberId, dateStr, barbers.length]);

  const handleSelectService = (id: string) => {
    setServiceId(id);
    setSelectedTime("");
    scrollToStep(barbers.length > 0 ? step2Ref : step3Ref);
  };

  const handleSelectBarber = (id: string) => {
    if (!step2Unlocked) return;
    setBarberId(id);
    setSelectedTime("");
    scrollToStep(step3Ref);
  };

  const handleSelectDate = (nextDate: string) => {
    if (!step3Unlocked || !nextDate) return;
    setDateStr(nextDate);
    setSelectedTime("");
    scrollToStep(step4Ref);
  };

  const handleSelectTime = (time: string) => {
    if (!step4Unlocked) return;
    setSelectedTime(time);
    scrollToStep(step5Ref);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});

    if (!serviceId) {
      setErrorMessage("Lütfen önce bir hizmet seçin.");
      scrollToStep(step1Ref);
      return;
    }
    if (barbers.length > 0 && !barberId) {
      setErrorMessage("Lütfen bir berber seçin.");
      scrollToStep(step2Ref);
      return;
    }
    if (!dateStr) {
      setErrorMessage("Lütfen bir tarih seçin.");
      scrollToStep(step3Ref);
      return;
    }
    if (!selectedTime) {
      setErrorMessage("Lütfen uygun bir randevu saati seçin.");
      scrollToStep(step4Ref);
      return;
    }

    startTransition(async () => {
      const res = await createAppointmentAction({
        service_id: serviceId,
        barber_id: barberId,
        appointment_date: dateStr,
        start_time: selectedTime,
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_note: customerNote,
      });

      if (!res.success || !res.data) {
        setErrorMessage(res.message);
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
        return;
      }

      setConfirmed({
        ...res.data,
        serviceName: selectedService?.name ?? "Hizmet",
        barberName: selectedBarber?.name ?? null,
      });
    });
  };

  if (services.length === 0) {
    return (
      <Card>
        <CardContent className="p-10 text-center space-y-3">
          <p className="text-sm text-ink-secondary">
            Şu anda aktif hizmet bulunmadığı için online randevu alınamıyor.
          </p>
          <Link href="/iletisim">
            <Button variant="outline">İletişim Bilgileri</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  if (confirmed) {
    const isConfirmedStatus = confirmed.status === "confirmed";
    return (
      <Card className="border-emerald-500/25 bg-surface">
        <CardContent className="p-8 sm:p-10 text-center space-y-6">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600">
              {isConfirmedStatus
                ? "Randevunuz Onaylandı"
                : "Randevu Talebiniz Alındı"}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              Sizi Bekliyoruz, {customerName}
            </h2>
            <p className="text-sm text-ink-secondary max-w-md mx-auto">
              Randevu detaylarınız aşağıdadır. Değişiklik veya iptal için
              bizimle iletişime geçebilirsiniz.
            </p>
          </div>

          <div className="mx-auto max-w-md rounded-xl border border-border-subtle bg-muted/40 p-5 text-left space-y-2.5 text-sm">
            <div className="flex items-center justify-between gap-4">
              <span className="text-ink-muted">Hizmet</span>
              <span className="font-semibold text-ink">
                {confirmed.serviceName}
              </span>
            </div>
            {confirmed.barberName && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-ink-muted">Berber</span>
                <span className="font-semibold text-ink">
                  {confirmed.barberName}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between gap-4">
              <span className="text-ink-muted">Tarih</span>
              <span className="font-semibold text-ink">
                {formatReadableDate(confirmed.appointment_date)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-ink-muted">Saat</span>
              <span className="font-semibold text-ink">
                {confirmed.start_time.slice(0, 5)} –{" "}
                {confirmed.end_time.slice(0, 5)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-ink-muted">Durum</span>
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                  isConfirmedStatus
                    ? "bg-emerald-500/15 text-emerald-700"
                    : "bg-amber-500/15 text-amber-700"
                )}
              >
                {isConfirmedStatus ? "Onaylandı" : "Onay Bekliyor"}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setConfirmed(null);
                setServiceId("");
                setBarberId("");
                setDateStr("");
                setSelectedTime("");
                setCustomerNote("");
              }}
            >
              Yeni Randevu Al
            </Button>
            <Link href="/">
              <Button>Ana Sayfaya Dön</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  const stepsOverview = [
    { num: 1, label: "Hizmet", done: hasService, unlocked: true, ref: step1Ref },
    {
      num: 2,
      label: "Berber",
      done: hasService && hasBarber,
      unlocked: step2Unlocked,
      ref: step2Ref,
    },
    {
      num: 3,
      label: "Tarih",
      done: step3Unlocked && hasDate,
      unlocked: step3Unlocked,
      ref: step3Ref,
    },
    {
      num: 4,
      label: "Saat",
      done: step4Unlocked && hasTime,
      unlocked: step4Unlocked,
      ref: step4Ref,
    },
    {
      num: 5,
      label: "Bilgiler",
      done:
        step5Unlocked &&
        customerName.trim().length >= 2 &&
        customerPhone.trim().length >= 10,
      unlocked: step5Unlocked,
      ref: step5Ref,
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-8 overflow-x-hidden">
      {/* 5-Step Progress Bar */}
      <div className="flex items-center justify-between gap-1.5 sm:gap-2 rounded-2xl border border-border-subtle bg-surface/80 p-2.5 sm:px-5">
        {stepsOverview.map((step, idx) => (
          <React.Fragment key={step.num}>
            <button
              type="button"
              disabled={!step.unlocked}
              onClick={() => scrollToStep(step.ref)}
              className={cn(
                "flex items-center gap-1.5 sm:gap-2 transition-opacity shrink-0",
                step.unlocked ? "cursor-pointer" : "opacity-45 cursor-not-allowed"
              )}
            >
              <span
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold transition-colors",
                  step.done
                    ? "bg-[#14161c] text-white"
                    : step.unlocked
                      ? "bg-accent/15 text-accent ring-1 ring-accent/30"
                      : "bg-muted text-ink-muted"
                )}
              >
                {step.done ? <Check className="h-3.5 w-3.5" /> : step.num}
              </span>
              <span
                className={cn(
                  "text-[11px] sm:text-xs font-medium",
                  step.done || step.unlocked ? "text-ink" : "text-ink-muted"
                )}
              >
                {step.label}
              </span>
            </button>
            {idx < stepsOverview.length - 1 && (
              <span
                aria-hidden="true"
                className="hidden sm:inline-block h-px flex-1 bg-border-subtle min-w-[12px]"
              />
            )}
          </React.Fragment>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-8 lg:grid-cols-12 items-start"
      >
        <div className="lg:col-span-8 min-w-0 w-full space-y-10">
          {/* Step 1: Service Selection */}
          <section ref={step1Ref} className="scroll-mt-24 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#14161c] text-xs font-semibold text-white">
                1
              </span>
              <h2 className="font-display text-lg font-semibold text-ink flex items-center gap-2">
                <Scissors className="h-4 w-4 text-accent" />
                Hizmet Seçin
              </h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {services.map((svc) => {
                const selected = svc.id === serviceId;
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => handleSelectService(svc.id)}
                    className={cn(
                      "flex flex-col justify-between rounded-xl border p-4 text-left transition-all cursor-pointer",
                      selected
                        ? "border-accent bg-accent/[0.13] ring-1 ring-accent/40 shadow-sm"
                        : "border-border-subtle bg-surface hover:border-border-strong hover:bg-muted/30"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-semibold text-sm text-ink">
                        {svc.name}
                      </span>
                      <span className="shrink-0 text-sm font-bold text-ink">
                        {svc.price} ₺
                      </span>
                    </div>
                    {svc.description && (
                      <p className="mt-1.5 text-xs text-ink-secondary line-clamp-2">
                        {svc.description}
                      </p>
                    )}
                    <div className="mt-3 flex items-center justify-between gap-2 text-[11px] font-medium text-ink-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-accent" />
                        <span>{svc.duration_minutes} dakika</span>
                      </span>
                      {selected && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#14161c] px-2 py-0.5 text-[10px] font-semibold text-white">
                          <Check className="h-3 w-3" />
                          Seçildi
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 2: Registered Barber Selection */}
          {step2Unlocked && (
            <section
              ref={step2Ref}
              className="scroll-mt-24 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#14161c] text-xs font-semibold text-white">
                  2
                </span>
                <h2 className="font-display text-lg font-semibold text-ink flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-accent" />
                  Berber Seçin
                </h2>
              </div>

              {barbers.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border-strong bg-surface p-5 text-sm text-ink-secondary">
                  Şu anda kayıtlı aktif berber bulunmuyor; randevunuz uygun
                  ustamıza yönlendirilecektir.
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                  {barbers.map((barber) => {
                    const selected = barber.id === barberId;
                    return (
                      <button
                        key={barber.id}
                        type="button"
                        onClick={() => handleSelectBarber(barber.id)}
                        className={cn(
                          "flex items-center gap-3.5 rounded-xl border p-3.5 text-left transition-all cursor-pointer",
                          selected
                            ? "border-accent bg-accent/[0.13] ring-1 ring-accent/40 shadow-sm"
                            : "border-border-subtle bg-surface hover:border-border-strong hover:bg-muted/30"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xs font-bold tracking-wider transition-colors",
                            selected
                              ? "bg-[#14161c] text-white"
                              : "bg-muted text-ink"
                          )}
                        >
                          {getInitials(barber.name)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-ink">
                            {barber.name}
                          </p>
                          <p className="truncate text-xs text-ink-secondary">
                            {barber.title || "Berber"}
                          </p>
                        </div>
                        {selected && (
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#14161c] text-white">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* Step 3: Date Selection */}
          {step3Unlocked && (
            <section
              ref={step3Ref}
              className="scroll-mt-24 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#14161c] text-xs font-semibold text-white">
                    3
                  </span>
                  <h2 className="font-display text-lg font-semibold text-ink flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-accent" />
                    Tarih Seçin
                  </h2>
                </div>

                <input
                  type="date"
                  value={dateStr}
                  min={minDate}
                  max={maxDate}
                  onChange={(e) => handleSelectDate(e.target.value)}
                  aria-label="Tarih seçimi"
                  className="rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs font-medium text-ink focus:border-accent focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 md:grid-cols-7">
                {quickDates.map((d) => {
                  const selected = d.dateStr === dateStr;
                  return (
                    <button
                      key={d.dateStr}
                      type="button"
                      onClick={() => handleSelectDate(d.dateStr)}
                      className={cn(
                        "flex w-full min-w-0 flex-col items-center rounded-xl border px-2 py-3 transition-all cursor-pointer",
                        selected
                          ? "border-accent bg-accent/[0.14] text-ink ring-1 ring-accent/45 shadow-sm"
                          : "border-border-subtle bg-surface text-ink hover:border-border-strong hover:bg-muted/30"
                      )}
                    >
                      <span
                        className={cn(
                          "text-[10px] font-semibold uppercase tracking-wider",
                          selected ? "text-accent" : "text-ink-muted"
                        )}
                      >
                        {d.dayShort}
                      </span>
                      <span className="mt-0.5 text-lg font-bold leading-none">
                        {d.dayNum}
                      </span>
                      <span
                        className={cn(
                          "mt-0.5 text-[11px]",
                          selected ? "text-ink font-medium" : "text-ink-secondary"
                        )}
                      >
                        {d.monthShort}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Step 4: Time Selection */}
          {step4Unlocked && (
            <section
              ref={step4Ref}
              className="scroll-mt-24 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#14161c] text-xs font-semibold text-white">
                  4
                </span>
                <h2 className="font-display text-lg font-semibold text-ink flex items-center gap-2">
                  <Clock className="h-4 w-4 text-accent" />
                  Saat Seçin
                </h2>
              </div>

              {loadingSlots ? (
                <div className="flex items-center gap-2 rounded-xl border border-border-subtle bg-surface p-6 text-sm text-ink-secondary">
                  <Loader2 className="h-4 w-4 animate-spin text-accent" />
                  <span>Uygun saatler kontrol ediliyor...</span>
                </div>
              ) : closedReason &&
                timeline.filter((t) => t.status === "available").length === 0 ? (
                <div className="rounded-xl border border-dashed border-border-strong bg-surface p-6 text-center text-sm text-ink-secondary">
                  {closedReason}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
                  {timeline.map((slot) => {
                    const isAvailable = slot.status === "available";
                    const isSelected = selectedTime === slot.time;
                    return (
                      <button
                        key={slot.time}
                        type="button"
                        disabled={!isAvailable}
                        onClick={() => handleSelectTime(slot.time)}
                        className={cn(
                          "w-full min-w-0 rounded-xl border py-2.5 text-xs font-semibold transition-all",
                          isSelected
                            ? "border-accent bg-accent/[0.15] text-ink ring-1 ring-accent/45 shadow-sm cursor-pointer"
                            : isAvailable
                              ? "border-border-subtle bg-surface text-ink hover:border-border-strong hover:bg-muted/30 cursor-pointer"
                              : "border-border-subtle/50 bg-muted/40 text-ink-muted/45 line-through cursor-not-allowed"
                        )}
                      >
                        {slot.time}
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* Step 5: Customer Info */}
          {step5Unlocked && (
            <section
              ref={step5Ref}
              className="scroll-mt-24 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#14161c] text-xs font-semibold text-white">
                  5
                </span>
                <h2 className="font-display text-lg font-semibold text-ink flex items-center gap-2">
                  <User className="h-4 w-4 text-accent" />
                  Bilgilerinizi Girin
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="customer_name"
                    className="block text-xs font-semibold text-ink"
                  >
                    Ad Soyad *
                  </label>
                  <input
                    id="customer_name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Örn. Ahmet Yılmaz"
                    className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                  />
                  {fieldErrors.customer_name && (
                    <p className="text-xs text-red-600">
                      {fieldErrors.customer_name[0]}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="customer_phone"
                    className="block text-xs font-semibold text-ink"
                  >
                    Cep Telefonu *
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                    <input
                      id="customer_phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="0532 555 01 42"
                      className="w-full rounded-xl border border-border-subtle bg-surface pl-10 pr-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                    />
                  </div>
                  {fieldErrors.customer_phone && (
                    <p className="text-xs text-red-600">
                      {fieldErrors.customer_phone[0]}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="customer_note"
                  className="block text-xs font-semibold text-ink"
                >
                  Not (İsteğe bağlı)
                </label>
                <textarea
                  id="customer_note"
                  rows={2}
                  maxLength={300}
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  placeholder="Özel bir talebiniz varsa belirtebilirsiniz..."
                  className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none resize-none"
                />
              </div>
            </section>
          )}
        </div>

        {/* Summary Sidebar */}
        <aside className="lg:col-span-4 min-w-0 w-full lg:sticky lg:top-24">
          <Card className="border-border-subtle bg-surface">
            <CardContent className="p-6 space-y-5">
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
                  Randevu Özeti
                </p>
                <h3 className="font-display text-lg font-bold text-ink">
                  Seçimleriniz
                </h3>
              </div>

              <div className="space-y-3 border-y border-border-subtle py-4 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-ink-muted">Hizmet</span>
                  <span className="text-right font-semibold text-ink">
                    {selectedService?.name ?? "Seçilmedi"}
                  </span>
                </div>
                {barbers.length > 0 && (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-ink-muted">Berber</span>
                    <span className="font-semibold text-ink">
                      {selectedBarber?.name ?? "Seçilmedi"}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-3">
                  <span className="text-ink-muted">Süre</span>
                  <span className="font-medium text-ink">
                    {selectedService
                      ? `${selectedService.duration_minutes} dk`
                      : "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-ink-muted">Tarih</span>
                  <span className="text-right font-medium text-ink">
                    {dateStr ? formatReadableDate(dateStr) : "Seçilmedi"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-ink-muted">Saat</span>
                  <span className="font-semibold text-ink">
                    {selectedTime || "Seçilmedi"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="text-ink-muted">Ücret</span>
                  <span className="text-base font-bold text-ink">
                    {selectedService ? `${selectedService.price} ₺` : "—"}
                  </span>
                </div>
              </div>

              {errorMessage && (
                <p className="rounded-lg bg-red-500/10 px-3 py-2 text-xs font-medium text-red-700">
                  {errorMessage}
                </p>
              )}

              <Button
                type="submit"
                size="lg"
                disabled={isPending || !step5Unlocked}
                className="w-full font-semibold"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Oluşturuluyor...
                  </>
                ) : (
                  <>
                    <CalendarCheck className="h-4 w-4" />
                    Randevuyu Onayla
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </aside>
      </form>
    </div>
  );
}
