"use client";

import ppdbStyles from "@/components/ppdb-page-client.module.css";
import uiStyles from "@/components/ui.module.css";

import { useEffect, useState } from "react";
import { apiGet, listItems, messageFromError } from "@/lib/api";
import type { Formulir, ListResponse } from "@/lib/types";
import { ContentFeedback, EmptyState, PageIntro } from "@/components/ui";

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

    apiGet<ListResponse<Formulir>>("formulir/?search=PPDB")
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
      <PageIntro
        eyebrow="Penerimaan Peserta Didik Baru"
        title="PPDB"
        description="Informasi pendaftaran dan tautan formulir resmi yang dipublikasikan oleh pengelola."
      />

      <div className={ppdbStyles["ppdb-note"]} role="note">
        Halaman ini menampilkan tautan formulir PPDB aktif dari sistem pengelola.
        Data pendaftaran diisi langsung pada layanan formulir yang ditautkan;
        halaman ini tidak meminta atau menyimpan data calon peserta didik.
      </div>

      <div className={ppdbStyles["ppdb-grid"]}>
        <section className={ppdbStyles["ppdb-panel"]} aria-labelledby="ppdb-panduan">
          <p className={uiStyles["eyebrow"]}>Panduan</p>
          <h2 id="ppdb-panduan">Sebelum mengisi formulir</h2>
          <ol className={ppdbStyles["ppdb-steps"]}>
            <li>Pilih tautan formulir PPDB aktif yang tersedia.</li>
            <li>Baca petunjuk dan informasi persyaratan pada formulir tersebut.</li>
            <li>Periksa kembali jawaban sebelum mengirim pendaftaran.</li>
            <li>Ikuti konfirmasi dan petunjuk tindak lanjut dari layanan formulir.</li>
          </ol>
          <p className={ppdbStyles["ppdb-muted"]}>
            Jadwal, biaya, kuota, dokumen, dan tindak lanjut tidak ditentukan di
            halaman ini. Gunakan hanya informasi yang dicantumkan pengelola pada
            formulir resmi.
          </p>
        </section>

        <section className={ppdbStyles["ppdb-panel"]} aria-labelledby="ppdb-formulir">
          <p className={uiStyles["eyebrow"]}>Pendaftaran</p>
          <h2 id="ppdb-formulir">Formulir PPDB</h2>
          <ContentFeedback
            loading={loading}
            error={error}
            onRetry={retryRequest}
          />
          {!loading && !error && forms.length === 0 ? (
            <EmptyState title="Formulir PPDB belum tersedia">
              Belum ada tautan formulir aktif dengan keterangan PPDB di sistem
              pengelola. Silakan periksa kembali nanti.
            </EmptyState>
          ) : null}
          {!loading && !error && forms.length > 0 ? (
            <div className={ppdbStyles["ppdb-form-list"]}>
              {forms.map((form) => (
                <article className={ppdbStyles["ppdb-form-card"]} key={form.id}>
                  <h3>{form.judul}</h3>
                  {form.deskripsi ? <p>{form.deskripsi}</p> : null}
                  <a
                    className={`${uiStyles["button"]} ${uiStyles["button-primary"]}`}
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
