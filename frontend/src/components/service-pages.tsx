"use client";

import cardStyles from "@/components/content-cards.module.css";
import detailStyles from "@/components/content-detail.module.css";
import uiStyles from "@/components/ui.module.css";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageIntro, ContentFeedback, EmptyState, RemoteImage } from "@/components/ui";
import { ServiceCard } from "@/components/content-cards";
import { apiGet, listItems, messageFromError } from "@/lib/api";
import type { Layanan, ListResponse } from "@/lib/types";

export function ServiceListPage() {
  const [services, setServices] = useState<Layanan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiGet<ListResponse<Layanan>>("layanan/")
      .then((response) => {
        if (active) setServices(listItems(response));
      })
      .catch((reason: unknown) => {
        if (active) setError(messageFromError(reason));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className={uiStyles["page-container"]}>
      <PageIntro
        eyebrow="Apa yang kami lakukan"
        title="Layanan dan program"
        description="Program yang dipublikasikan oleh pengelola organisasi."
      />
      <ContentFeedback loading={loading} error={error} />
      {!loading && !error && services.length === 0 ? (
        <EmptyState title="Belum ada layanan yang dipublikasikan." />
      ) : null}
      {services.length ? (
        <div className={cardStyles["card-grid"]}>
          {services.map((service) => <ServiceCard key={service.id} service={service} />)}
        </div>
      ) : null}
    </div>
  );
}

export function ServiceDetailPage({ slug }: { slug: string }) {
  const [service, setService] = useState<Layanan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let active = true;
    apiGet<Layanan>(`layanan/${encodeURIComponent(slug)}/`)
      .then((result) => {
        if (active) setService(result);
      })
      .catch((reason: unknown) => {
        if (!active) return;
        if (typeof reason === "object" && reason !== null && "status" in reason && reason.status === 404) {
          setMissing(true);
        } else {
          setError(messageFromError(reason));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (service) {
      document.title = `${service.nama} | Informasi Organisasi`;
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute("content", service.ringkasan || service.nama);
    }
    if (missing) document.title = "404 | Informasi Organisasi";
  }, [missing, service]);

  if (missing) {
    return (
      <div className={uiStyles["not-found"]}>
        <strong>404</strong>
        <h1>Layanan tidak ditemukan</h1>
        <Link className={uiStyles["back-link"]} href="/layanan">Kembali ke layanan →</Link>
      </div>
    );
  }

  return (
    <article className={detailStyles["content-detail"]}>
      <ContentFeedback loading={loading} error={error} />
      {service ? (
        <>
          <p className={uiStyles["eyebrow"]}><Link href="/layanan">Layanan / Program</Link></p>
          <h1>{service.nama}</h1>
          {service.ringkasan ? <p className={detailStyles["detail-meta"]}>{service.ringkasan}</p> : null}
          {service.gambar ? (
            <RemoteImage src={service.gambar} alt={service.nama} className={detailStyles["detail-cover"]} />
          ) : null}
          <div className={detailStyles["detail-body"]}>{service.deskripsi || service.ringkasan}</div>
        </>
      ) : null}
    </article>
  );
}
