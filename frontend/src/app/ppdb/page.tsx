import type { Metadata } from "next";
import PpdbPageClient from "@/components/ppdb-page-client";

export const metadata: Metadata = {
  title: "PPDB",
  description:
    "Informasi Penerimaan Peserta Didik Baru dan tautan formulir yang diterbitkan pengelola.",
};

export default function PpdbPage() {
  return <PpdbPageClient />;
}
