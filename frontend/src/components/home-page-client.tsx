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
  const [activeHeroImage, setActiveHeroImage] = useState(0);
  const heroImages = ["/hero1.webp", "/hero2.webp"];

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveHeroImage((current) => (current + 1) % heroImages.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, [heroImages.length]);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    Promise.all([
      apiGet<Profil>("api/profil/"),
      apiGet<ListResponse<Layanan>>("api/layanan/"),
      apiGet<ListResponse<Berita>>("api/berita/"),
      apiGet<ListResponse<Agenda>>("api/agenda/?waktu=akan-datang"),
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
      apiGet<Profil>("api/profil/"),
      apiGet<ListResponse<Layanan>>("api/layanan/"),
      apiGet<ListResponse<Berita>>("api/berita/"),
      apiGet<ListResponse<Agenda>>("api/agenda/?waktu=akan-datang"),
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
              <div className={homeStyles["hero-art"]}>
                {heroImages.map((src, index) => (
                  <Image
                    key={src}
                    className={`${homeStyles["hero-image"]}${index === activeHeroImage ? ` ${homeStyles["is-active"]}` : ""}`}
                    src={src}
                    alt={`Kegiatan ${profile.nama}`}
                    fill
                    priority={index === 0}
                    sizes="100vw"
                    aria-hidden={index !== activeHeroImage}
                  />
                ))}
              </div>
              <div className={homeStyles["hero-copy"]}>
                <div className={homeStyles["hero-meta-row"]}>
                  <p className={`${uiStyles["eyebrow"]} ${homeStyles["hero-eyebrow"]}`}>
                    Mengenal lebih dekat
                  </p>
                  {profile.organisasi_induk ? (
                    <p className={homeStyles["hero-parent"]}>
                      <span>Bagian dari</span>
                      <strong>{profile.organisasi_induk}</strong>
                    </p>
                  ) : null}
                </div>
                <h1>{profile.tagline || profile.nama}</h1>
                {profile.tentang ? <p className={homeStyles["hero-description"]}>{profile.tentang}</p> : null}
                <div className={homeStyles["hero-actions"]}>
                  <Link
                    className={`${uiStyles["button"]} ${uiStyles["button-primary"]} ${homeStyles["hero-primary-link"]}`}
                    href="/profil"
                  >
                    Tentang kami <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    className={`${uiStyles["button"]} ${uiStyles["button-text"]} ${homeStyles["hero-secondary-link"]}`}
                    href="/layanan"
                  >
                    Lihat layanan
                  </Link>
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

            <section
              className={`${cardStyles["section-block"]} ${homeStyles["program-anchor"]} ${homeStyles["home-content-section"]}`}
              id="program"
            >
              <SectionTitle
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
                <EmptyState title="Informasi layanan belum tersedia saat ini. Silakan kunjungi kembali halaman ini untuk mendapatkan informasi terbaru." />
              )}
            </section>

            <section className={`${cardStyles["section-block"]} ${cardStyles["section-tint"]} ${homeStyles["home-tint-section"]}`}>
              <div className={cardStyles["section-inner"]}>
                <SectionTitle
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
                  <EmptyState title="Belum terdapat berita terbaru yang dapat ditampilkan. Silakan kunjungi kembali halaman ini untuk memperoleh informasi terkini." />
                )}
              </div>
            </section>

            <section className={`${cardStyles["section-block"]} ${homeStyles["home-content-section"]}`}>
              <SectionTitle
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
                <EmptyState title="Saat ini belum terdapat agenda kegiatan yang akan dilaksanakan. Informasi kegiatan terbaru akan kami sampaikan melalui halaman ini." />
              )}
            </section>

            <section className={homeStyles["contact-banner"]} aria-labelledby="home-contact-title">
              <div className={homeStyles["contact-banner-cloud"]} aria-hidden="true">
                <Image
                  src="/awan-tersenyum.svg"
                  alt=""
                  fill
                  sizes="(max-width: 680px) 180px, 280px"
                />
              </div>
              <div className={homeStyles["contact-banner-content"]}>
                <p className={uiStyles["eyebrow"]}>Kirim pertanyaan</p>
                <h2 id="home-contact-title">Hubungi Kami</h2>
                <p>Silahkan hubungi kami jika Anda membutuhkan informasi atau bantuan.</p>
                <Link className={homeStyles["contact-banner-link"]} href="/kontak">
                  <span>Hubungi kami</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
              <div className={homeStyles["contact-banner-kids"]} aria-hidden="true">
                <Image
                  src="/anak-laki-laki-tk.svg"
                  alt=""
                  fill
                  sizes="(max-width: 680px) 220px, 360px"
                />
              </div>
            </section>
          </>
        ) : null}
    </div>
  );
}
