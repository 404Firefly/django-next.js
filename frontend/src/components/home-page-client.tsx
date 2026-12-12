"use client";

import cardStyles from "@/components/content-cards.module.css";
import homeStyles from "@/components/home-page-client.module.css";
import uiStyles from "@/components/ui.module.css";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { AgendaItem, NewsCard, ServiceCard } from "@/components/content-cards";
import { ContentFeedback, EmptyState, SectionTitle } from "@/components/ui";
import { apiGet, listItems, messageFromError } from "@/lib/api";
import type {
  Agenda,
  Berita,
  Layanan,
  ListResponse,
  Profil,
} from "@/lib/types";

interface HomeData {
  profile: Profil;
  services: Layanan[];
  news: Berita[];
  agendas: Agenda[];
}

export default function HomePageClient() {
  const [data, setData] = useState<HomeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    Promise.all([
      apiGet<Profil>("profil/"),
      apiGet<ListResponse<Layanan>>("layanan/"),
      apiGet<ListResponse<Berita>>("berita/"),
      apiGet<ListResponse<Agenda>>("agenda/?waktu=akan-datang"),
    ])
      .then(([profile, servicesResponse, newsResponse, agendaResponse]) => {
        setData({
          profile,
          services: listItems(servicesResponse).slice(0, 3),
          news: listItems(newsResponse).slice(0, 3),
          agendas: listItems(agendaResponse).slice(0, 3),
        });
      })
      .catch((reason: unknown) => setError(messageFromError(reason)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiGet<Profil>("profil/"),
      apiGet<ListResponse<Layanan>>("layanan/"),
      apiGet<ListResponse<Berita>>("berita/"),
      apiGet<ListResponse<Agenda>>("agenda/?waktu=akan-datang"),
    ])
      .then(([profile, servicesResponse, newsResponse, agendaResponse]) => {
        if (!active) return;
        setData({
          profile,
          services: listItems(servicesResponse).slice(0, 3),
          news: listItems(newsResponse).slice(0, 3),
          agendas: listItems(agendaResponse).slice(0, 3),
        });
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

  const profile = data?.profile;
  const stats = profile
    ? [
        [profile.statistik_1_label, profile.statistik_1_nilai],
        [profile.statistik_2_label, profile.statistik_2_nilai],
        [profile.statistik_3_label, profile.statistik_3_nilai],
      ].filter(([label, value]) => label || value)
    : [];

  return (
    <div className={homeStyles["home-page"]}>
        <ContentFeedback loading={loading} error={error} onRetry={() => void reload()} />
        {profile ? (
          <>
            <section className={homeStyles["hero-section"]}>
              <div className={homeStyles["hero-copy"]}>
                <p className={uiStyles["eyebrow"]}>Mengenal lebih dekat</p>
                <h1>{profile.tagline || profile.nama}</h1>
                {profile.tentang ? <p className={homeStyles["hero-description"]}>{profile.tentang}</p> : null}
                <div className={homeStyles["hero-actions"]}>
                  <Link className={`${uiStyles["button"]} ${uiStyles["button-primary"]}`} href="/profil">
                    Tentang kami <span aria-hidden="true">→</span>
                  </Link>
                  <Link className={`${uiStyles["button"]} ${uiStyles["button-text"]}`} href="/layanan">
                    Lihat layanan
                  </Link>
                </div>
                {profile.organisasi_induk ? (
                  <p className={homeStyles["hero-parent"]}>
                    Bagian dari <strong>{profile.organisasi_induk}</strong>
                  </p>
                ) : null}
              </div>
              <div className={homeStyles["hero-art"]}>
                {profile.gambar_utama ? (
                  <Image
                    className={homeStyles["hero-image"]}
                    src={profile.gambar_utama}
                    alt={`Kegiatan ${profile.nama}`}
                    width={1000}
                    height={900}
                    priority
                    unoptimized
                  />
                ) : (
                  <div className={homeStyles["hero-image-placeholder"]}>
                    <span aria-hidden="true">✳</span>
                    <p>Gambar utama belum tersedia</p>
                  </div>
                )}
                <div className={homeStyles["hero-stamp"]} aria-hidden="true">
                  <span>Ruang</span>
                  <strong>Tumbuh</strong>
                  <span>Bersama</span>
                </div>
              </div>
            </section>

            {stats.length ? (
              <section className={homeStyles["stats-strip"]} aria-label="Angka penting">
                {stats.map(([label, value], index) => (
                  <div className={homeStyles["stat-item"]} key={`${label}-${index}`}>
                    <strong>{value || "—"}</strong>
                    <span>{label || "Informasi"}</span>
                  </div>
                ))}
              </section>
            ) : null}

            <section className={cardStyles["section-block"]}>
              <SectionTitle
                eyebrow="Yang kami lakukan"
                title="Layanan dan program"
                href="/layanan"
                linkText="Semua layanan"
              />
              {data.services.length ? (
                <div className={cardStyles["card-grid"]}>
                  {data.services.map((service) => (
                    <ServiceCard key={service.id} service={service} />
                  ))}
                </div>
              ) : (
                <EmptyState title="Belum ada layanan yang dipublikasikan." />
              )}
            </section>

            <section className={`${cardStyles["section-block"]} ${cardStyles["section-tint"]}`}>
              <div className={cardStyles["section-inner"]}>
                <SectionTitle
                  eyebrow="Cerita dan kabar"
                  title="Berita terbaru"
                  href="/berita"
                  linkText="Semua berita"
                />
                {data.news.length ? (
                  <div className={cardStyles["card-grid"]}>
                    {data.news.map((article) => (
                      <NewsCard key={article.id} article={article} />
                    ))}
                  </div>
                ) : (
                  <EmptyState title="Belum ada berita yang dipublikasikan." />
                )}
              </div>
            </section>

            <section className={cardStyles["section-block"]}>
              <SectionTitle
                eyebrow="Catat waktunya"
                title="Agenda mendatang"
                href="/agenda"
                linkText="Lihat semua agenda"
              />
              {data.agendas.length ? (
                <div className={cardStyles["agenda-list"]}>
                  {data.agendas.map((agenda) => (
                    <AgendaItem agenda={agenda} key={agenda.id} />
                  ))}
                </div>
              ) : (
                <EmptyState title="Belum ada agenda mendatang." />
              )}
            </section>
          </>
        ) : null}
    </div>
  );
}
