import type { Metadata, Viewport } from "next";
import { Dancing_Script, Plus_Jakarta_Sans, Urbanist } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sans-body",
  display: "swap",
});

const displayFont = Urbanist({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700"],
  variable: "--font-serif-display",
  display: "swap",
});

const scriptFont = Dancing_Script({
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700"],
  variable: "--font-script-handwriting",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  title: {
    default: "Kuaför Studio | Modern Erkek Bakımı & Online Randevu",
    template: "%s | Kuaför Studio",
  },
  description:
    "Kişiye özel saç kesimi, sakal tasarımı ve geleneksel sıcak havlu ritüeli. Saniyeler içinde online randevunuzu oluşturun.",
  icons: {
    icon: [{ url: "/media/kuaforpng.png", type: "image/png" }],
    shortcut: "/media/kuaforpng.png",
    apple: [{ url: "/media/kuaforpng.png", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "Kuaför Studio",
    statusBarStyle: "default",
  },
  openGraph: {
    title: "Kuaför Studio | Modern Erkek Bakımı",
    description:
      "Kişiye özel saç kesimi, sakal tasarımı ve online randevu deneyimi.",
    locale: "tr_TR",
    type: "website",
    images: [
      {
        url: "/media/kuaforpng.png",
        alt: "Kuaför Studio",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${plusJakarta.variable} ${displayFont.variable} ${scriptFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#14161c]">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
