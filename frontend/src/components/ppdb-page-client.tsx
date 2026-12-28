"use client";

import ppdbStyles from "@/components/ppdb-page-client.module.css";
import uiStyles from "@/components/ui.module.css";

import { useEffect, useState } from "react";
import { apiGet, listItems, messageFromError } from "@/lib/api";
import type { Formulir, ListResponse } from "@/lib/types";
import { ContentFeedback, EmptyState } from "@/components/ui";

export default function PpdbPageClient() {
  const [forms, setForms] = useState<Formulir[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requestNumber, setRequestNumber] = useState(0);

  function retryRequest() {
    setLoading(true);
    setError(null);
    setRequestNumber((number) => number + 1);
  }

  useEffect(() => {
    let active = true;

    apiGet<ListResponse<Formulir>>("api/formulir/?search=PPDB")
      .then((response) => {
        if (active) setForms(listItems(response));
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
  }, [requestNumber]);

  return (
    <div className={uiStyles["page-container"]}>
      <h1 className={ppdbStyles["page-title"]}>PPDB</h1>

      <div className={ppdbStyles["ppdb-note"]} role="note">
        Halaman ini menyediakan tautan formulir Penerimaan Peserta Didik Baru (PPDB) yang masih aktif dan dapat digunakan oleh calon peserta didik. 
        Pengisian data pendaftaran dilakukan melalui layanan formulir yang tersedia pada tautan tersebut. 
        Situs ini tidak meminta maupun menyimpan data calon peserta didik melalui halaman ini.
      </div>

      <div className={ppdbStyles["ppdb-grid"]}>
        <section className={ppdbStyles["ppdb-panel"]} aria-labelledby="ppdb-panduan">
          <h2 id="ppdb-panduan">Sebelum mengisi formulir</h2>
          <ol className={ppdbStyles["ppdb-steps"]}>
            <li>Pilih tautan formulir PPDB yang masih aktif untuk memulai proses pendaftaran.</li>
            <li>Pelajari petunjuk pengisian serta persyaratan yang tercantum pada formulir dengan saksama.</li>
            <li>Pastikan seluruh informasi yang telah diisi benar dan lengkap sebelum mengirimkan formulir pendaftaran.</li>
            <li>Perhatikan informasi konfirmasi dan ikuti petunjuk selanjutnya yang diberikan oleh penyedia formulir.</li>
          </ol>
          <p className={ppdbStyles["ppdb-muted"]}>
            Jadwal, biaya, kuota, dokumen, dan tindak lanjut tidak ditentukan di
            halaman ini. Gunakan hanya informasi yang dicantumkan pengelola pada
            formulir resmi.
          </p>
        </section>

        <section className={ppdbStyles["ppdb-panel"]} aria-labelledby="ppdb-formulir">
          <h2 id="ppdb-formulir">Formulir PPDB</h2>
          <ContentFeedback
            loading={loading}
            error={error}
            onRetry={retryRequest}
          />
          {!loading && !error && forms.length === 0 ? (
            <EmptyState title="Formulir PPDB belum tersedia">
              Saat ini belum tersedia tautan formulir PPDB yang dapat digunakan. 
              Silakan kunjungi kembali halaman ini secara berkala untuk memperoleh informasi pendaftaran terbaru.
            </EmptyState>
          ) : null}
          {!loading && !error && forms.length > 0 ? (
            <div className={ppdbStyles["ppdb-form-list"]}>
              {forms.map((form) => (
                <article className={ppdbStyles["ppdb-form-card"]} key={form.id}>
                  <h3>{form.judul}</h3>
                  {form.deskripsi ? <p>{form.deskripsi}</p> : null}
                  <a
                    className={`${uiStyles["button"]} ${ppdbStyles["form-button"]}`}
                    href={form.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Buka formulir <span aria-hidden="true">↗</span>
                  </a>
                  <p className={ppdbStyles["ppdb-external-note"]}>
                    Formulir terbuka di layanan eksternal. Proses pengiriman dan
                    konfirmasi mengikuti petunjuk di layanan tersebut.
                  </p>
                </article>
              ))}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
