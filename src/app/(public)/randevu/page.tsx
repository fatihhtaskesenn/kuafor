import type { Metadata } from "next";
import {
  getActivePublicBarbers,
  getActiveServices,
  getBusinessSettings,
} from "@/lib/data/public";
import { getTodayInTimezone } from "@/lib/utils/format";
import { AppointmentBookingForm } from "@/components/public/appointment-booking-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Randevu Al",
  description:
    "Hizmet, berber, tarih ve saat seçerek kolayca online kuaför randevunuzu oluşturun.",
};

interface RandevuPageProps {
  searchParams: Promise<{ hizmet?: string }>;
}

export default async function RandevuPage({ searchParams }: RandevuPageProps) {
  const [{ settings }, services, barbers, resolvedParams] = await Promise.all([
    getBusinessSettings(),
    getActiveServices(),
    getActivePublicBarbers(),
    searchParams,
  ]);

  const { dateStr: todayStr } = getTodayInTimezone(settings.timezone);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 space-y-10">
      <header className="max-w-2xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          Online Randevu
        </p>
        <h1 className="font-display text-4xl font-bold text-ink sm:text-5xl">
          Randevu Al
        </h1>
        <p className="text-sm sm:text-base text-ink-secondary">
          Hizmetinizi ve berberinizi seçin, 08:00 – 20:00 saatleri arasındaki
          uygun zamanı belirleyip randevunuzu saniyeler içinde oluşturun.
        </p>
      </header>

      <AppointmentBookingForm
        services={services}
        barbers={barbers}
        initialServiceId={resolvedParams.hizmet}
        todayStr={todayStr}
        allowSameDay={settings.allow_same_day}
        maxAdvanceDays={settings.max_advance_days}
      />
    </div>
  );
}
