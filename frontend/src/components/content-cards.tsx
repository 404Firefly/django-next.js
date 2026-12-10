import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { Agenda, Berita, Layanan } from "@/lib/types";
import { RemoteImage } from "@/components/ui";

export function ServiceCard({ service }: { service: Layanan }) {
  return (
    <article className="content-card service-card">
      <Link href={`/layanan/${service.slug}`} className="card-image-link">
        <RemoteImage src={service.gambar} alt={service.nama} className="card-image" />
      </Link>
      <div className="card-body">
        <p className="card-kicker">Layanan / Program</p>
        <h3>
          <Link href={`/layanan/${service.slug}`}>{service.nama}</Link>
        </h3>
        {service.ringkasan ? <p>{service.ringkasan}</p> : null}
        <Link className="text-link" href={`/layanan/${service.slug}`}>
          Selengkapnya <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}

export function NewsCard({ article }: { article: Berita }) {
  return (
    <article className="content-card news-card">
      <Link href={`/berita/${article.slug}`} className="card-image-link">
        <RemoteImage src={article.gambar_sampul} alt={article.judul} className="card-image" />
      </Link>
      <div className="card-body">
        <p className="card-kicker">{formatDate(article.tanggal_terbit)}</p>
        <h3>
          <Link href={`/berita/${article.slug}`}>{article.judul}</Link>
        </h3>
        {article.ringkasan ? <p>{article.ringkasan}</p> : null}
        <Link className="text-link" href={`/berita/${article.slug}`}>
          Baca berita <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}

export function AgendaItem({ agenda }: { agenda: Agenda }) {
  return (
    <article className="agenda-item">
      <div className="agenda-date">
        <span>{formatDate(agenda.waktu_mulai, { day: "numeric" })}</span>
        <small>{formatDate(agenda.waktu_mulai, { month: "short", year: "numeric" })}</small>
      </div>
      <div className="agenda-copy">
        <h3>{agenda.nama_kegiatan}</h3>
        <p>{formatDate(agenda.waktu_mulai, { hour: "2-digit", minute: "2-digit" })}</p>
        {agenda.tempat ? <p>{agenda.tempat}</p> : null}
        {agenda.keterangan ? <p>{agenda.keterangan}</p> : null}
      </div>
    </article>
  );
}
