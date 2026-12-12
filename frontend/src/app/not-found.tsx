import uiStyles from "@/components/ui.module.css";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Halaman tidak ditemukan",
  description: "Alamat yang Anda buka tidak tersedia.",
};

export default function NotFound() {
  return (
    <div className={uiStyles["not-found"]}>
      <strong>404</strong>
      <h1>Halaman tidak ditemukan</h1>
      <p>Alamat yang Anda buka tidak tersedia.</p>
      <Link className={uiStyles["back-link"]} href="/">Kembali ke beranda →</Link>
    </div>
  );
}
