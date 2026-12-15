import { createClient } from "@/lib/supabase/server";
import {
  DEFAULT_BUSINESS_SETTINGS,
  FALLBACK_GALLERY,
  FALLBACK_SERVICES,
} from "./defaults";
import { getDevActiveBarbers, getDevGalleryImages } from "./dev-store";
import {
  isDeletedBarberTitle,
  type BusinessSettings,
  type GalleryImage,
  type Service,
  type SpecialClosedDate,
} from "@/types/database";

export interface PublicBarber {
  id: string;
  name: string;
  title: string;
}

export async function getBusinessSettings(): Promise<{
  settings: BusinessSettings;
  isConfigured: boolean;
}> {
  const supabase = await createClient();
  if (!supabase) {
    return { settings: DEFAULT_BUSINESS_SETTINGS, isConfigured: false };
  }

  const { data, error } = await supabase
    .from("business_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error || !data) {
    return { settings: DEFAULT_BUSINESS_SETTINGS, isConfigured: true };
  }

  return {
    settings: {
      ...DEFAULT_BUSINESS_SETTINGS,
      ...data,
      working_hours: {
        ...DEFAULT_BUSINESS_SETTINGS.working_hours,
        ...(data.working_hours ?? {}),
      },
    } as BusinessSettings,
    isConfigured: true,
  };
}

export async function getActiveServices(): Promise<Service[]> {
  const supabase = await createClient();
  if (!supabase) return FALLBACK_SERVICES;

  const { data, error } = await supabase
    .from("services")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error || !data) return [];
  return data as Service[];
}

export async function getVisibleGalleryImages(): Promise<GalleryImage[]> {
  const supabase = await createClient();
  if (!supabase) {
    return getDevGalleryImages().filter((img) => img.is_visible);
  }

  const { data, error } = await supabase
    .from("gallery_images")
    .select("*")
    .eq("is_visible", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error || !data || data.length === 0) return FALLBACK_GALLERY;
  return data as GalleryImage[];
}

export async function getSpecialClosedDates(): Promise<SpecialClosedDate[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("special_closed_dates")
    .select("*")
    .order("closed_date", { ascending: true });

  if (error || !data) return [];
  return data as SpecialClosedDate[];
}

export async function getActivePublicBarbers(): Promise<PublicBarber[]> {
  const supabase = await createClient();
  if (!supabase) {
    return getDevActiveBarbers()
      .filter(
        (b) =>
          b.id !== "barber-manager" &&
          b.name.trim().toLocaleLowerCase("tr-TR") !== "yönetici berber"
      )
      .slice(0, 4)
      .map((b) => ({
        id: b.id,
        name: b.name,
        title: b.title,
      }));
  }

  const { data, error } = await supabase
    .from("barbers")
    .select("id, name, title, is_active")
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error || !data) return [];
  return (data as { id: string; name: string; title: string }[])
    .filter(
      (b) =>
        !isDeletedBarberTitle(b.title) &&
        b.id !== "barber-manager" &&
        b.name.trim().toLocaleLowerCase("tr-TR") !== "yönetici berber"
    )
    .slice(0, 4)
    .map((b) => ({
      id: b.id,
      name: b.name,
      title: b.title,
    }));
}
