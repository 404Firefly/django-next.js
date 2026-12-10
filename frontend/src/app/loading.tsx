export default function Loading() {
  return (
    <div className="feedback-card" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>Memuat halaman…</span>
    </div>
  );
}
