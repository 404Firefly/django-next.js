import type { Metadata } from "next";
import { ServiceListPage } from "@/components/service-pages";

export const metadata: Metadata = {
  title: "Layanan dan Program",
  description: "Daftar layanan dan program organisasi.",
};

export default function ServicesPage() {
  return <ServiceListPage />;
}
