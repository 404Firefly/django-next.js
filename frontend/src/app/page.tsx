import type { Metadata } from "next";
import HomePageClient from "@/components/home-page-client";

export const metadata: Metadata = {
  title: "Beranda",
  description: "Informasi profil, layanan, berita, dan agenda organisasi.",
};

export default function HomePage() {
  return <HomePageClient />;
}
