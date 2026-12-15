import shellStyles from "@/components/site-shell.module.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Baloo_2, Poppins } from "next/font/google";
import { SiteHeader, SiteFooter } from "@/components/site-shell";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-poppins",
});

const baloo2 = Baloo_2({
  subsets: ["latin"],
  weight: ["800"],
  display: "swap",
  variable: "--font-baloo-2",
});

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
      <body className={`${poppins.variable} ${baloo2.variable}`}>
        <SiteHeader />
        <main className={shellStyles["site-main"]}>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
