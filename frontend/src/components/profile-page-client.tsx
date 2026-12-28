"use client";

import cardStyles from "@/components/content-cards.module.css";
import profileStyles from "@/components/profile-page-client.module.css";
import uiStyles from "@/components/ui.module.css";

import { useEffect, useState } from "react";
import { ContentFeedback, EmptyState, RemoteImage } from "@/components/ui";
import { apiGet, listItems, messageFromError } from "@/lib/api";
import type { ListResponse, Pengurus, Profil } from "@/lib/types";

export default function ProfilePageClient() {
  const [profile, setProfile] = useState<Profil | null>(null);
  const [leaders, setLeaders] = useState<Pengurus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiGet<Profil>("api/profil/"),
      apiGet<ListResponse<Pengurus>>("api/pengurus/"),
    ])
      .then(([nextProfile, nextLeaders]) => {
        if (!active) return;
        console.log("Gambar profil:", nextProfile.gambar_utama);
        console.log("Foto pengurus:", nextLeaders);
        setProfile(nextProfile);
        setLeaders(listItems(nextLeaders));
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

  const missions = profile?.misi.split(/\r?\n/).map((item) => item.trim()).filter(Boolean) ?? [];
  const stats = profile
    ? [
        [profile.statistik_1_label, profile.statistik_1_nilai],
        [profile.statistik_2_label, profile.statistik_2_nilai],
        [profile.statistik_3_label, profile.statistik_3_nilai],
      ].filter(([label, value]) => label || value)
    : [];

  return (
    <div className={uiStyles["page-container"]}>
      <h1 className={profileStyles["page-title"]}>{profile?.nama || "Profil Sekolah"}</h1>
      <ContentFeedback loading={loading} error={error} />
      {profile ? (
        <>
          {profile.gambar_utama ? (
            <RemoteImage
              src={profile.gambar_utama}
              alt={`Gambar utama ${profile.nama}`}
              className={profileStyles["profile-image"]}
            />
          ) : null}
          <section className={profileStyles["page-section"]}>
            <h2>Tentang Sekolah</h2>
            <p className={profileStyles["prose-copy"]}>{profile.tentang || "Informasi mengenai bagian ini belum tersedia untuk ditampilkan."}</p>
          </section>
          {profile.sejarah ? (
            <section className={profileStyles["page-section"]}>
              <h2>Sejarah</h2>
              <p className={profileStyles["prose-copy"]}>{profile.sejarah}</p>
            </section>
          ) : null}
          {profile.visi ? (
            <section className={profileStyles["page-section"]}>
              <h2>Visi</h2>
              <p className={profileStyles["prose-copy"]}>{profile.visi}</p>
            </section>
          ) : null}
          {missions.length ? (
            <section className={profileStyles["page-section"]}>
              <h2>Misi</h2>
              <ol className={profileStyles["prose-copy"]}>
                {missions.map((mission, index) => <li key={`${index}-${mission}`}>{mission}</li>)}
              </ol>
            </section>
          ) : null}
          {stats.length ? (
            <section className={profileStyles["profile-stats"]} aria-label="Angka penting organisasi">
              {stats.map(([label, value], index) => (
                <div className={profileStyles["profile-stat"]} key={`${label}-${index}`}>
                  <strong>{value || "—"}</strong>
                  <span>{label || "Informasi"}</span>
                </div>
              ))}
            </section>
          ) : null}
          <section className={profileStyles["page-section"]}>
            <h2>Pengurus</h2>
            {leaders.length ? (
              <div className={profileStyles["leaders-grid"]}>
                {leaders.map((leader) => (
                  <article className={cardStyles["leader-card"]} key={leader.id}>
                    <RemoteImage src={leader.foto} alt={`Foto ${leader.nama}`} className={cardStyles["card-image"]} />
                    <div className={cardStyles["leader-copy"]}>
                      <h3>{leader.nama}</h3>
                      <p>{leader.jabatan}</p>
                      {leader.periode ? <p>Periode {leader.periode}</p> : null}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState title="Belum ada data pengurus yang dipublikasikan." />
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
