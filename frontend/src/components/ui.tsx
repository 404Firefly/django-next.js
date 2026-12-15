import cardStyles from "@/components/content-cards.module.css";
import uiStyles from "@/components/ui.module.css";
import Link from "next/link";
import Image from "next/image";

export function PageIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <header className={uiStyles["page-intro"]}>
      <p className={uiStyles["eyebrow"]}>{eyebrow}</p>
      <h1>{title}</h1>
      {description ? <p className={uiStyles["page-description"]}>{description}</p> : null}
    </header>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  href,
  linkText,
}: {
  eyebrow?: string;
  title: string;
  href?: string;
  linkText?: string;
}) {
  return (
    <div className={cardStyles["section-title"]}>
      <div>
        {eyebrow ? <p className={uiStyles["eyebrow"]}>{eyebrow}</p> : null}
        <h2>{title}</h2>
      </div>
      {href && linkText ? (
        <Link className={uiStyles["text-link"]} href={href}>
          {linkText} <span aria-hidden="true">→</span>
        </Link>
      ) : null}
    </div>
  );
}

export function ContentFeedback({
  loading,
  error,
  onRetry,
}: {
  loading: boolean;
  error?: string | null;
  onRetry?: () => void;
}) {
  if (loading) {
    return (
      <div className={uiStyles["feedback-card"]} role="status" aria-live="polite">
        <span className={uiStyles["spinner"]} aria-hidden="true" />
        <span>Memuat informasi dari server…</span>
      </div>
    );
  }
  if (error) {
    return (
      <div className={`${uiStyles["feedback-card"]} ${uiStyles["feedback-error"]}`} role="alert">
        <strong>Informasi belum dapat dimuat.</strong>
        <span>{error}</span>
        {onRetry ? (
          <button className={`${uiStyles["button"]} ${uiStyles["button-outline"]} ${uiStyles["button-small"]}`} onClick={onRetry} type="button">
            Coba lagi
          </button>
        ) : null}
      </div>
    );
  }
  return null;
}

export function EmptyState({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={uiStyles["empty-state"]}>
      <span className={uiStyles["empty-mark"]} aria-hidden="true">✳</span>
      <h3>{title}</h3>
      {children ? <p>{children}</p> : null}
    </div>
  );
}

export function RemoteImage({
  src,
  alt,
  className = "",
}: {
  src: string | null;
  alt: string;
  className?: string;
}) {
  if (!src) {
    return (
      <div className={`${uiStyles["image-placeholder"]} ${className}`} role="img" aria-label={alt}>
        <span aria-hidden="true">✳</span>
      </div>
    );
  }
  return (
    <Image
      className={`${uiStyles["remote-image"]} ${className}`}
      src={src}
      alt={alt}
      width={900}
      height={600}
      loading="lazy"
      unoptimized
    />
  );
}
