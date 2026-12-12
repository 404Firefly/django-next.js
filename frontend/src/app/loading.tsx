import uiStyles from "@/components/ui.module.css";
export default function Loading() {
  return (
    <div className={uiStyles["feedback-card"]} role="status" aria-live="polite">
      <span className={uiStyles["spinner"]} aria-hidden="true" />
      <span>Memuat halaman…</span>
    </div>
  );
}
