"use client";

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
    <div className="page-container">
      <PageIntro
        eyebrow="Penerimaan Peserta Didik Baru"
        title="PPDB"
        description="Informasi pendaftaran dan tautan formulir resmi yang dipublikasikan oleh pengelola."
      />

      <div className="ppdb-note" role="note">
        Halaman ini menampilkan tautan formulir PPDB aktif dari sistem pengelola.
        Data pendaftaran diisi langsung pada layanan formulir yang ditautkan;
        halaman ini tidak meminta atau menyimpan data calon peserta didik.
      </div>

      <div className="ppdb-grid">
        <section className="ppdb-panel" aria-labelledby="ppdb-panduan">
          <p className="eyebrow">Panduan</p>
          <h2 id="ppdb-panduan">Sebelum mengisi formulir</h2>
          <ol className="ppdb-steps">
            <li>Pilih tautan formulir PPDB aktif yang tersedia.</li>
            <li>Baca petunjuk dan informasi persyaratan pada formulir tersebut.</li>
            <li>Periksa kembali jawaban sebelum mengirim pendaftaran.</li>
            <li>Ikuti konfirmasi dan petunjuk tindak lanjut dari layanan formulir.</li>
          </ol>
          <p className="ppdb-muted">
            Jadwal, biaya, kuota, dokumen, dan tindak lanjut tidak ditentukan di
            halaman ini. Gunakan hanya informasi yang dicantumkan pengelola pada
            formulir resmi.
          </p>
        </section>

        <section className="ppdb-panel" aria-labelledby="ppdb-formulir">
          <p className="eyebrow">Pendaftaran</p>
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
            <div className="ppdb-form-list">
              {forms.map((form) => (
                <article className="ppdb-form-card" key={form.id}>
                  <h3>{form.judul}</h3>
                  {form.deskripsi ? <p>{form.deskripsi}</p> : null}
                  <a
                    className="button button-primary"
                    href={form.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Buka formulir <span aria-hidden="true">↗</span>
                  </a>
                  <p className="ppdb-external-note">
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
