"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { adminListAll, adminRequest, AuthenticationExpiredError, clearTokens } from "@/lib/auth";
import type { Berita, PesanMasuk } from "@/lib/types";
import { formatDate, formatDateTimeLocal, toIsoDateTime } from "@/lib/format";
import { fieldError, messageFromError } from "@/lib/api";
import { ContentFeedback, EmptyState } from "@/components/ui";

interface NewsForm {
  judul: string;
  ringkasan: string;
  isi: string;
  tanggal_terbit: string;
  status: Berita["status"];
}

const blankNews: NewsForm = {
  judul: "",
  ringkasan: "",
  isi: "",
  tanggal_terbit: "",
  status: "DRAFT",
};

function requestDashboardData() {
  return Promise.all([
    adminListAll<Berita>("kelola/berita/"),
    adminListAll<PesanMasuk>("kelola/pesan/"),
  ]);
}

export default function ManageDashboard() {
  const router = useRouter();
  const [news, setNews] = useState<Berita[]>([]);
  const [messages, setMessages] = useState<PesanMasuk[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [form, setForm] = useState<NewsForm>(blankNews);
  const [image, setImage] = useState<File | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    return requestDashboardData()
      .then(([allNews, allMessages]) => {
        setNews(allNews);
        setMessages(allMessages);
      })
      .catch((reason: unknown) => {
        if (reason instanceof AuthenticationExpiredError) {
          clearTokens();
          router.replace("/masuk");
          return;
        }
        setLoadError(messageFromError(reason));
      })
      .finally(() => setLoading(false));
  }, [router]);

  useEffect(() => {
    let active = true;
    requestDashboardData()
      .then(([allNews, allMessages]) => {
        if (!active) return;
        setNews(allNews);
        setMessages(allMessages);
      })
      .catch((reason: unknown) => {
        if (!active) return;
        if (reason instanceof AuthenticationExpiredError) {
          clearTokens();
          router.replace("/masuk");
          return;
        }
        setLoadError(messageFromError(reason));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  function startCreate() {
    setEditing(null);
    setForm(blankNews);
    setImage(null);
    setFieldErrors({});
    setFormError(null);
    setEditorOpen(true);
  }

  function startEdit(article: Berita) {
    setEditing(article.id);
    setForm({
      judul: article.judul,
      ringkasan: article.ringkasan,
      isi: article.isi,
      tanggal_terbit: formatDateTimeLocal(article.tanggal_terbit),
      status: article.status,
    });
    setImage(null);
    setFieldErrors({});
    setFormError(null);
    setEditorOpen(true);
  }

  async function saveNews(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (image && image.size > 4 * 1024 * 1024) {
      setFormError("Ukuran gambar terlalu besar. Batas unggahan adalah 4 MB.");
      setFieldErrors({ gambar_sampul: "Pilih gambar dengan ukuran maksimal 4 MB." });
      return;
    }
    setSaving(true);
    setFormError(null);
    setFieldErrors({});
    const body = new FormData();
    body.set("judul", form.judul);
    body.set("ringkasan", form.ringkasan);
    body.set("isi", form.isi);
    body.set("tanggal_terbit", toIsoDateTime(form.tanggal_terbit));
    body.set("status", form.status);
    if (image) body.set("gambar_sampul", image);

    try {
      await adminRequest<Berita>(
        editing ? `kelola/berita/${editing}/` : "kelola/berita/",
        { method: editing ? "PATCH" : "POST", body },
      );
      setEditorOpen(false);
      await loadData();
    } catch (reason) {
      if (reason instanceof AuthenticationExpiredError) {
        clearTokens();
        router.replace("/masuk");
        return;
      }
      setFormError(messageFromError(reason));
      setFieldErrors({
        judul: fieldError(reason, "judul") || "",
        ringkasan: fieldError(reason, "ringkasan") || "",
        isi: fieldError(reason, "isi") || "",
        tanggal_terbit: fieldError(reason, "tanggal_terbit") || "",
        status: fieldError(reason, "status") || "",
        gambar_sampul: fieldError(reason, "gambar_sampul") || "",
      });
    } finally {
      setSaving(false);
    }
  }

  async function deleteNews(article: Berita) {
    if (!window.confirm(`Hapus berita “${article.judul}”?`)) return;
    setActionError(null);
    try {
      await adminRequest<null>(`kelola/berita/${article.id}/`, { method: "DELETE" });
      await loadData();
    } catch (reason) {
      if (reason instanceof AuthenticationExpiredError) {
        clearTokens();
        router.replace("/masuk");
        return;
      }
      setActionError(messageFromError(reason));
    }
  }

  async function markAsRead(message: PesanMasuk) {
    setActionError(null);
    try {
      const updated = await adminRequest<PesanMasuk>(
        `kelola/pesan/${message.id}/tandai_dibaca/`,
        { method: "PATCH" },
      );
      setMessages((current) => current.map((item) => item.id === updated.id ? updated : item));
    } catch (reason) {
      if (reason instanceof AuthenticationExpiredError) {
        clearTokens();
        router.replace("/masuk");
        return;
      }
      setActionError(messageFromError(reason));
    }
  }

  function logout() {
    clearTokens();
    router.replace("/masuk");
  }

  return (
    <div className="admin-wrap">
      <div className="admin-heading">
        <div>
          <p className="eyebrow">Pengelolaan konten</p>
          <h1>Dashboard pengurus</h1>
        </div>
        <button className="button button-outline" onClick={logout} type="button">Keluar</button>
      </div>

      <ContentFeedback loading={loading} error={loadError} onRetry={() => void loadData()} />
      {actionError ? <p className="error-message" role="alert">{actionError}</p> : null}

      <div className="admin-toolbar">
        <h2>Berita</h2>
        <button className="button button-primary" onClick={startCreate} type="button">
          Tambah berita
        </button>
      </div>
      {editorOpen ? (
        <section className="admin-panel">
          <h2>{editing ? "Ubah berita" : "Berita baru"}</h2>
          {formError ? <p className="error-message" role="alert">{formError}</p> : null}
          <form className="admin-form" onSubmit={saveNews}>
            <div className="form-field is-wide">
              <label className="field-label" htmlFor="news-title">Judul</label>
              <input
                aria-invalid={Boolean(fieldErrors.judul)}
                className="form-control"
                id="news-title"
                onChange={(event) => setForm((current) => ({ ...current, judul: event.target.value }))}
                required
                value={form.judul}
              />
              {fieldErrors.judul ? <span className="field-error">{fieldErrors.judul}</span> : null}
            </div>
            <div className="form-field">
              <label className="field-label" htmlFor="news-date">Tanggal terbit</label>
              <input
                aria-invalid={Boolean(fieldErrors.tanggal_terbit)}
                className="form-control"
                id="news-date"
                onChange={(event) => setForm((current) => ({ ...current, tanggal_terbit: event.target.value }))}
                required
                type="datetime-local"
                value={form.tanggal_terbit}
              />
              {fieldErrors.tanggal_terbit ? <span className="field-error">{fieldErrors.tanggal_terbit}</span> : null}
            </div>
            <div className="form-field">
              <label className="field-label" htmlFor="news-status">Status</label>
              <select
                aria-invalid={Boolean(fieldErrors.status)}
                className="form-control"
                id="news-status"
                onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as Berita["status"] }))}
                value={form.status}
              >
                <option value="DRAFT">Draf</option>
                <option value="PUBLISHED">Terbit</option>
              </select>
              {fieldErrors.status ? <span className="field-error">{fieldErrors.status}</span> : null}
            </div>
            <div className="form-field is-wide">
              <label className="field-label" htmlFor="news-summary">Ringkasan</label>
              <textarea
                aria-invalid={Boolean(fieldErrors.ringkasan)}
                className="form-control"
                id="news-summary"
                onChange={(event) => setForm((current) => ({ ...current, ringkasan: event.target.value }))}
                rows={3}
                value={form.ringkasan}
              />
              {fieldErrors.ringkasan ? <span className="field-error">{fieldErrors.ringkasan}</span> : null}
            </div>
            <div className="form-field is-wide">
              <label className="field-label" htmlFor="news-body">Isi berita</label>
              <textarea
                aria-invalid={Boolean(fieldErrors.isi)}
                className="form-control"
                id="news-body"
                onChange={(event) => setForm((current) => ({ ...current, isi: event.target.value }))}
                required
                rows={9}
                value={form.isi}
              />
              {fieldErrors.isi ? <span className="field-error">{fieldErrors.isi}</span> : null}
            </div>
            <div className="form-field is-wide">
              <label className="field-label" htmlFor="news-image">
                Gambar sampul {editing ? "(pilih untuk mengganti)" : ""}
              </label>
              <input
                accept="image/*"
                aria-invalid={Boolean(fieldErrors.gambar_sampul)}
                className="form-control"
                id="news-image"
                onChange={(event) => setImage(event.target.files?.[0] ?? null)}
                type="file"
              />
              {fieldErrors.gambar_sampul ? <span className="field-error">{fieldErrors.gambar_sampul}</span> : null}
            </div>
            <div className="form-actions">
              <button className="button button-primary" disabled={saving} type="submit">
                {saving ? "Menyimpan…" : "Simpan berita"}
              </button>
              <button
                className="button button-outline"
                onClick={() => setEditorOpen(false)}
                type="button"
              >
                Batal
              </button>
            </div>
          </form>
        </section>
      ) : null}
      {!loading && !loadError && news.length === 0 ? (
        <EmptyState title="Belum ada berita untuk dikelola." />
      ) : null}
      {news.length ? (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>Judul</th><th>Tanggal</th><th>Status</th><th>Aksi</th></tr>
            </thead>
            <tbody>
              {news.map((article) => (
                <tr key={article.id}>
                  <td>{article.judul}</td>
                  <td>{formatDate(article.tanggal_terbit)}</td>
                  <td>
                    <span className={`status-pill${article.status === "PUBLISHED" ? " is-published" : ""}`}>
                      {article.status === "PUBLISHED" ? "Terbit" : "Draf"}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button className="table-button" onClick={() => startEdit(article)} type="button">Ubah</button>
                      <button className="table-button is-danger" onClick={() => void deleteNews(article)} type="button">Hapus</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <div className="admin-toolbar">
        <h2>Pesan masuk</h2>
      </div>
      {!loading && !loadError && messages.length === 0 ? (
        <EmptyState title="Belum ada pesan masuk." />
      ) : null}
      {messages.length ? (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>Pengirim</th><th>Subjek dan pesan</th><th>Diterima</th><th>Status</th><th>Aksi</th></tr>
            </thead>
            <tbody>
              {messages.map((message) => (
                <tr key={message.id}>
                  <td>
                    <strong>{message.nama}</strong><br />
                    <a href={`mailto:${message.email}`}>{message.email}</a>
                  </td>
                  <td>
                    <strong>{message.subjek}</strong>
                    <p className="message-preview">{message.pesan}</p>
                  </td>
                  <td>{formatDate(message.waktu_kirim, { hour: "2-digit", minute: "2-digit" })}</td>
                  <td>
                    <span className={`status-pill ${message.sudah_dibaca ? "is-read" : "is-unread"}`}>
                      {message.sudah_dibaca ? "Dibaca" : "Belum dibaca"}
                    </span>
                  </td>
                  <td>
                    {!message.sudah_dibaca ? (
                      <button
                        className="table-button"
                        onClick={() => void markAsRead(message)}
                        type="button"
                      >
                        Tandai dibaca
                      </button>
                    ) : <span aria-label="Pesan sudah dibaca">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
