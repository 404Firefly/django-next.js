import shellStyles from "@/components/site-shell.module.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteHeader, SiteFooter } from "@/components/site-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Informasi Organisasi",
    template: "%s | Informasi Organisasi",
  },
  description: "Informasi profil, layanan, berita, agenda, dan kontak organisasi.",
  icons: {
    icon: "/muhammadiyah.svg",
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" data-scroll-behavior="smooth">
      <body>
        <SiteHeader />
        <main className={shellStyles["site-main"]}>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
