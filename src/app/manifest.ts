import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Kuaför Studio",
    short_name: "Kuaför Studio",
    description:
      "Kişiye özel saç kesimi, sakal tasarımı ve online randevu uygulaması.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      {
        src: "/media/kuaforpng.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
