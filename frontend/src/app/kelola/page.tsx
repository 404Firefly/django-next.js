import type { Metadata } from "next";
import ManageDashboard from "@/components/manage-dashboard";

export const metadata: Metadata = {
  title: "Dashboard pengurus",
  description: "Kelola berita dan pesan masuk organisasi.",
};

export default function ManagePage() {
  return <ManageDashboard />;
}
