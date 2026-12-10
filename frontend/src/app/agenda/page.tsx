import type { Metadata } from "next";
import AgendaPageClient from "@/components/agenda-page-client";

export const metadata: Metadata = {
  title: "Agenda",
  description: "Jadwal kegiatan organisasi mendatang dan yang telah terlaksana.",
};

export default function AgendaPage() {
  return <AgendaPageClient />;
}
