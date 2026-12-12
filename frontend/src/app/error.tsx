"use client";

import uiStyles from "@/components/ui.module.css";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className={uiStyles["not-found"]} role="alert">
      <strong>TERJADI KESALAHAN</strong>
      <h1>Halaman belum dapat ditampilkan</h1>
      <p>{error.message}</p>
      <button className={`${uiStyles["button"]} ${uiStyles["button-primary"]}`} onClick={reset} type="button">
        Coba lagi
      </button>
    </div>
  );
}
