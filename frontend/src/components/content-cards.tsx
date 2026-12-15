import cardStyles from "@/components/content-cards.module.css";
import uiStyles from "@/components/ui.module.css";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { Agenda, Berita, Layanan } from "@/lib/types";
import { RemoteImage } from "@/components/ui";

export function ServiceCard({ service }: { service: Layanan }) {
  return (
    <article className={cardStyles["content-card"]}>
      <Link href={`/layanan/${service.slug}`} className={cardStyles["card-image-link"]}>
        <RemoteImage src={service.gambar} alt={service.nama} className={cardStyles["card-image"]} />
      </Link>
      <div className={cardStyles["card-body"]}>
        <p className={cardStyles["card-kicker"]}>Layanan / Program</p>
        <h3>
          <Link href={`/layanan/${service.slug}`}>{service.nama}</Link>
        </h3>
        {service.ringkasan ? <p>{service.ringkasan}</p> : null}
        <Link className={uiStyles["text-link"]} href={`/layanan/${service.slug}`}>
          Selengkapnya <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}

export function NewsCard({ article }: { article: Berita }) {
  return (
    <article className={cardStyles["content-card"]}>
      <Link href={`/berita/${article.slug}`} className={cardStyles["card-image-link"]}>
        <RemoteImage src={article.gambar_sampul} alt={article.judul} className={cardStyles["card-image"]} />
      </Link>
      <div className={cardStyles["card-body"]}>
        <p className={cardStyles["card-kicker"]}>{formatDate(article.tanggal_terbit)}</p>
        <h3>
          <Link href={`/berita/${article.slug}`}>{article.judul}</Link>
        </h3>
        {article.ringkasan ? <p>{article.ringkasan}</p> : null}
        <Link className={uiStyles["text-link"]} href={`/berita/${article.slug}`}>
          Baca berita <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}

export function AgendaItem({ agenda }: { agenda: Agenda }) {
  const date = new Date(agenda.waktu_mulai);
  const dateLabel = Number.isNaN(date.getTime())
    ? { day: "-", month: "-", year: "-" }
    : {
        day: new Intl.DateTimeFormat("id-ID", { day: "numeric" }).format(date),
        month: new Intl.DateTimeFormat("id-ID", { month: "short" }).format(date),
        year: new Intl.DateTimeFormat("id-ID", { year: "numeric" }).format(date),
      };

  return (
    <article className={cardStyles["agenda-item"]}>
      <div className={cardStyles["agenda-date"]}>
        <span>{dateLabel.day}</span>
        <small>{dateLabel.month}</small>
        <strong>{dateLabel.year}</strong>
      </div>
      <div className={cardStyles["agenda-copy"]}>
        <h3>{agenda.nama_kegiatan}</h3>
        <p>{formatDate(agenda.waktu_mulai, { hour: "2-digit", minute: "2-digit" })}</p>
        {agenda.tempat ? <p>{agenda.tempat}</p> : null}
        {agenda.keterangan ? <p>{agenda.keterangan}</p> : null}
      </div>
    </article>
  );
}
