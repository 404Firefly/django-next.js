"use client";

import dashboardStyles from "@/components/manage-dashboard.module.css";
import uiStyles from "@/components/ui.module.css";

import { useCallback, useEffect, useRef, useState } from "react";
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
    adminListAll<Berita>("api/kelola/berita/"),
    adminListAll<PesanMasuk>("api/kelola/pesan/"),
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
  const [pendingDelete, setPendingDelete] = useState<Berita | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);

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

  useEffect(() => {
    const dialog = deleteDialogRef.current;
    if (!dialog) return;

    if (pendingDelete && !dialog.open) dialog.showModal();
    if (!pendingDelete && dialog.open) dialog.close();
  }, [pendingDelete]);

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
        editing ? `api/kelola/berita/${editing}/` : "api/kelola/berita/",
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
    setActionError(null);
    setDeletingId(article.id);
    try {
      await adminRequest<null>(`api/kelola/berita/${article.id}/`, { method: "DELETE" });
      await loadData();
    } catch (reason) {
      if (reason instanceof AuthenticationExpiredError) {
        clearTokens();
        router.replace("/masuk");
        return;
      }
      setActionError(messageFromError(reason));
    } finally {
      setDeletingId(null);
      setPendingDelete(null);
    }
  }

  async function markAsRead(message: PesanMasuk) {
    setActionError(null);
    try {
      const updated = await adminRequest<PesanMasuk>(
        `api/kelola/pesan/${message.id}/tandai_dibaca/`,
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

  const publishedNewsCount = news.filter((article) => article.status === "PUBLISHED").length;
  const draftNewsCount = news.filter((article) => article.status === "DRAFT").length;
  const unreadMessageCount = messages.filter((message) => !message.sudah_dibaca).length;
  const summaryUnavailable = loading || Boolean(loadError);
  const summaryValue = (value: number) => summaryUnavailable ? "—" : value;

  return (
    <div className={dashboardStyles["admin-wrap"]}>
      <div className={`${dashboardStyles["admin-heading"]} ${dashboardStyles["dashboard-heading"]}`}>
        <div>
          <p className={uiStyles["eyebrow"]}>Ruang pengelola</p>
          <h1>Dashboard pengurus</h1>
          <p className={dashboardStyles["admin-lead"]}>Kelola berita dan tindak lanjuti pesan masuk.</p>
        </div>
        <button className={`${uiStyles["button"]} ${uiStyles["button-outline"]}`} onClick={logout} type="button">Keluar</button>
      </div>

      <div className={dashboardStyles["dashboard-layout"]}>
        <aside className={dashboardStyles["dashboard-sidebar"]}>
          <p className={dashboardStyles["dashboard-nav-label"]}>Menu</p>
          <nav className={dashboardStyles["dashboard-navigation"]} aria-label="Navigasi dashboard">
            <a className={dashboardStyles["dashboard-nav-link"]} href="#dashboard-summary">Ringkasan</a>
            <a className={dashboardStyles["dashboard-nav-link"]} href="#dashboard-news">
              Berita <span>{summaryUnavailable ? "—" : news.length}</span>
            </a>
            <a className={dashboardStyles["dashboard-nav-link"]} href="#dashboard-messages">
              Pesan masuk <span>{summaryUnavailable ? "—" : unreadMessageCount}</span>
            </a>
          </nav>
          <p className={dashboardStyles["dashboard-sidebar-note"]}>
            Pembaruan konten mengikuti data yang tersimpan di sistem organisasi.
          </p>
        </aside>

        <div className={dashboardStyles["dashboard-main"]}>
          <section className={dashboardStyles["dashboard-summary"]} id="dashboard-summary" aria-labelledby="dashboard-summary-title">
            <div className={dashboardStyles["dashboard-section-heading"]}>
              <p className={uiStyles["eyebrow"]}>Ikhtisar</p>
              <h2 id="dashboard-summary-title">Ringkasan</h2>
            </div>
            <div className={dashboardStyles["dashboard-stat-grid"]}>
              <article className={dashboardStyles["dashboard-stat"]}>
                <span>Berita terbit</span>
                <strong>{summaryValue(publishedNewsCount)}</strong>
                <small>Konten yang dipublikasikan</small>
              </article>
              <article className={dashboardStyles["dashboard-stat"]}>
                <span>Berita draf</span>
                <strong>{summaryValue(draftNewsCount)}</strong>
                <small>Konten yang belum dipublikasikan</small>
              </article>
              <article className={dashboardStyles["dashboard-stat"]}>
                <span>Pesan belum dibaca</span>
                <strong>{summaryValue(unreadMessageCount)}</strong>
                <small>Pesan yang perlu ditinjau</small>
              </article>
            </div>
          </section>

          <ContentFeedback loading={loading} error={loadError} onRetry={() => void loadData()} />
          {actionError ? <p className={uiStyles["error-message"]} role="alert">{actionError}</p> : null}

          <section className={dashboardStyles["dashboard-section"]} id="dashboard-news" aria-labelledby="dashboard-news-title">
            <div className={dashboardStyles["admin-toolbar"]}>
              <div>
                <p className={uiStyles["eyebrow"]}>Publikasi</p>
                <h2 id="dashboard-news-title">Berita</h2>
              </div>
              <button className={`${uiStyles["button"]} ${uiStyles["button-primary"]}`} onClick={startCreate} type="button">
                Tambah berita
              </button>
            </div>
            {editorOpen ? (
              <section className={`${uiStyles["panel"]} ${dashboardStyles["editor-panel"]}`}>
                <h2>{editing ? "Ubah berita" : "Berita baru"}</h2>
                {formError ? <p className={uiStyles["error-message"]} role="alert">{formError}</p> : null}
                <form className={dashboardStyles["admin-form"]} onSubmit={saveNews}>
                  <div className={`${uiStyles["form-field"]} ${dashboardStyles["form-field-wide"]}`}>
                    <label className={uiStyles["field-label"]} htmlFor="news-title">Judul</label>
                    <input
                      aria-invalid={Boolean(fieldErrors.judul)}
                      className={uiStyles["form-control"]}
                      id="news-title"
                      onChange={(event) => setForm((current) => ({ ...current, judul: event.target.value }))}
                      required
                      value={form.judul}
                    />
                    {fieldErrors.judul ? <span className={uiStyles["field-error"]}>{fieldErrors.judul}</span> : null}
                  </div>
                  <div className={uiStyles["form-field"]}>
                    <label className={uiStyles["field-label"]} htmlFor="news-date">Tanggal terbit</label>
                    <input
                      aria-invalid={Boolean(fieldErrors.tanggal_terbit)}
                      className={uiStyles["form-control"]}
                      id="news-date"
                      onChange={(event) => setForm((current) => ({ ...current, tanggal_terbit: event.target.value }))}
                      required
                      type="datetime-local"
                      value={form.tanggal_terbit}
                    />
                    {fieldErrors.tanggal_terbit ? <span className={uiStyles["field-error"]}>{fieldErrors.tanggal_terbit}</span> : null}
                  </div>
                  <div className={uiStyles["form-field"]}>
                    <label className={uiStyles["field-label"]} htmlFor="news-status">Status</label>
                    <select
                      aria-invalid={Boolean(fieldErrors.status)}
                      className={uiStyles["form-control"]}
                      id="news-status"
                      onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as Berita["status"] }))}
                      value={form.status}
                    >
                      <option value="DRAFT">Draf</option>
                      <option value="PUBLISHED">Terbit</option>
                    </select>
                    {fieldErrors.status ? <span className={uiStyles["field-error"]}>{fieldErrors.status}</span> : null}
                  </div>
                  <div className={`${uiStyles["form-field"]} ${dashboardStyles["form-field-wide"]}`}>
                    <label className={uiStyles["field-label"]} htmlFor="news-summary">Ringkasan</label>
                    <textarea
                      aria-invalid={Boolean(fieldErrors.ringkasan)}
                      className={uiStyles["form-control"]}
                      id="news-summary"
                      onChange={(event) => setForm((current) => ({ ...current, ringkasan: event.target.value }))}
                      rows={3}
                      value={form.ringkasan}
                    />
                    {fieldErrors.ringkasan ? <span className={uiStyles["field-error"]}>{fieldErrors.ringkasan}</span> : null}
                  </div>
                  <div className={`${uiStyles["form-field"]} ${dashboardStyles["form-field-wide"]}`}>
                    <label className={uiStyles["field-label"]} htmlFor="news-body">Isi berita</label>
                    <textarea
                      aria-invalid={Boolean(fieldErrors.isi)}
                      className={uiStyles["form-control"]}
                      id="news-body"
                      onChange={(event) => setForm((current) => ({ ...current, isi: event.target.value }))}
                      required
                      rows={9}
                      value={form.isi}
                    />
                    {fieldErrors.isi ? <span className={uiStyles["field-error"]}>{fieldErrors.isi}</span> : null}
                  </div>
                  <div className={`${uiStyles["form-field"]} ${dashboardStyles["form-field-wide"]}`}>
                    <label className={uiStyles["field-label"]} htmlFor="news-image">
                      Gambar sampul {editing ? "(pilih untuk mengganti)" : ""}
                    </label>
                    <input
                      accept="image/*"
                      aria-invalid={Boolean(fieldErrors.gambar_sampul)}
                      className={uiStyles["form-control"]}
                      id="news-image"
                      onChange={(event) => setImage(event.target.files?.[0] ?? null)}
                      type="file"
                    />
                    {fieldErrors.gambar_sampul ? <span className={uiStyles["field-error"]}>{fieldErrors.gambar_sampul}</span> : null}
                  </div>
                  <div className={dashboardStyles["form-actions"]}>
                    <button className={`${uiStyles["button"]} ${uiStyles["button-primary"]}`} disabled={saving} type="submit">
                      {saving ? "Menyimpan…" : "Simpan berita"}
                    </button>
                    <button
                      className={`${uiStyles["button"]} ${uiStyles["button-outline"]}`}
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
              <div className={dashboardStyles["table-wrap"]} role="region" aria-label="Tabel berita" tabIndex={0}>
                <table className={dashboardStyles["data-table"]}>
                  <thead>
                    <tr><th>Judul</th><th>Tanggal</th><th>Status</th><th>Aksi</th></tr>
                  </thead>
                  <tbody>
                    {news.map((article) => (
                      <tr key={article.id}>
                        <td>{article.judul}</td>
                        <td>{formatDate(article.tanggal_terbit)}</td>
                        <td>
                          <span className={`${dashboardStyles["status-pill"]}${article.status === "PUBLISHED" ? ` ${dashboardStyles["is-published"]}` : ""}`}>
                            {article.status === "PUBLISHED" ? "Terbit" : "Draf"}
                          </span>
                        </td>
                        <td>
                          <div className={dashboardStyles["table-actions"]}>
                            <button className={dashboardStyles["table-button"]} onClick={() => startEdit(article)} type="button">Ubah</button>
                            <button className={`${dashboardStyles["table-button"]} ${dashboardStyles["is-danger"]}`} onClick={() => setPendingDelete(article)} type="button">Hapus</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </section>

          <section className={dashboardStyles["dashboard-section"]} id="dashboard-messages" aria-labelledby="dashboard-messages-title">
            <div className={dashboardStyles["admin-toolbar"]}>
              <div>
                <p className={uiStyles["eyebrow"]}>Komunikasi</p>
                <h2 id="dashboard-messages-title">Pesan masuk</h2>
              </div>
            </div>
            {!loading && !loadError && messages.length === 0 ? (
              <EmptyState title="Belum ada pesan masuk." />
            ) : null}
            {messages.length ? (
              <div className={dashboardStyles["table-wrap"]} role="region" aria-label="Tabel pesan masuk" tabIndex={0}>
                <table className={dashboardStyles["data-table"]}>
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
                          <p className={dashboardStyles["message-preview"]}>{message.pesan}</p>
                        </td>
                        <td>{formatDate(message.waktu_kirim, { hour: "2-digit", minute: "2-digit" })}</td>
                        <td>
                          <span className={`${dashboardStyles["status-pill"]} ${message.sudah_dibaca ? dashboardStyles["is-read"] : dashboardStyles["is-unread"]}`}>
                            {message.sudah_dibaca ? "Dibaca" : "Belum dibaca"}
                          </span>
                        </td>
                        <td>
                          {!message.sudah_dibaca ? (
                            <button
                              className={dashboardStyles["table-button"]}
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
          </section>
        </div>
      </div>
      <dialog
        aria-describedby="delete-news-description"
        aria-labelledby="delete-news-title"
        className={dashboardStyles["confirm-dialog"]}
        onClose={() => setPendingDelete(null)}
        ref={deleteDialogRef}
      >
        {pendingDelete ? (
          <div className={dashboardStyles["confirm-dialog-content"]}>
            <p className={uiStyles["eyebrow"]}>Konfirmasi tindakan</p>
            <h2 id="delete-news-title">Hapus berita?</h2>
            <p className={dashboardStyles["confirm-description"]} id="delete-news-description">
              Berita “{pendingDelete.judul}” akan dihapus. Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className={dashboardStyles["confirm-dialog-actions"]}>
              <form method="dialog">
                <button className={`${uiStyles["button"]} ${uiStyles["button-outline"]}`} disabled={deletingId !== null} type="submit">
                  Batal
                </button>
              </form>
              <button
                className={`${uiStyles["button"]} ${uiStyles["button-danger"]}`}
                disabled={deletingId !== null}
                onClick={() => void deleteNews(pendingDelete)}
                type="button"
              >
                {deletingId === pendingDelete.id ? "Menghapus…" : "Hapus berita"}
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
