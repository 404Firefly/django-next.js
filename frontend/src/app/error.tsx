"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="not-found" role="alert">
      <strong>TERJADI KESALAHAN</strong>
      <h1>Halaman belum dapat ditampilkan</h1>
      <p>{error.message}</p>
      <button className="button button-primary" onClick={reset} type="button">
        Coba lagi
      </button>
    </div>
  );
}
