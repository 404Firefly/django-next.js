"use client";

import contactStyles from "@/components/contact-page.module.css";
import uiStyles from "@/components/ui.module.css";

import { FormEvent, useEffect, useState } from "react";
import {
  apiGet,
  apiPost,
  fieldError,
  messageFromError,
} from "@/lib/api";
import type { PesanMasuk, Profil } from "@/lib/types";
import { ContentFeedback, PageIntro } from "@/components/ui";

interface ContactValues {
  nama: string;
  email: string;
  subjek: string;
  pesan: string;
}

const emptyValues: ContactValues = {
  nama: "",
  email: "",
  subjek: "",
  pesan: "",
};

const fields: Array<{ name: keyof ContactValues; label: string }> = [
  { name: "nama", label: "Nama" },
  { name: "email", label: "Email" },
  { name: "subjek", label: "Subjek" },
  { name: "pesan", label: "Pesan" },
];

export default function ContactPage() {
  const [profile, setProfile] = useState<Profil | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [values, setValues] = useState<ContactValues>(emptyValues);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof ContactValues, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    apiGet<Profil>("profil/")
      .then((result) => {
        if (active) setProfile(result);
      })
      .catch((reason: unknown) => {
        if (active) setProfileError(messageFromError(reason));
      })
      .finally(() => {
        if (active) setProfileLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setSuccess(false);
    setSubmitError(null);
    setFieldErrors({});

    try {
      await apiPost<PesanMasuk>("pesan/", values);
      setValues(emptyValues);
      setSuccess(true);
    } catch (reason) {
      setSubmitError(messageFromError(reason));
      setFieldErrors({
        nama: fieldError(reason, "nama"),
        email: fieldError(reason, "email"),
        subjek: fieldError(reason, "subjek"),
        pesan: fieldError(reason, "pesan"),
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={uiStyles["page-container"]}>
      <PageIntro
        eyebrow="Hubungi kami"
        title="Kontak"
        description="Kirim pertanyaan melalui formulir. Pesan akan diterima oleh pengelola."
      />
      <ContentFeedback loading={profileLoading} error={profileError} />
      <div className={contactStyles["contact-grid"]}>
        <aside className={contactStyles["contact-panel"]}>
          <p className={uiStyles["eyebrow"]}>Informasi resmi</p>
          <h2>{profile?.nama_singkat || profile?.nama || "Kontak organisasi"}</h2>
          {profile?.alamat ? <p><strong>Alamat</strong><br />{profile.alamat}</p> : null}
          {profile?.jam_layanan ? <p><strong>Jam layanan</strong><br />{profile.jam_layanan}</p> : null}
          {profile?.telepon ? <p><strong>Telepon</strong><br />{profile.telepon}</p> : null}
          {profile?.email ? (
            <p><strong>Email</strong><br /><a href={`mailto:${profile.email}`}>{profile.email}</a></p>
          ) : null}
          {!profileLoading && !profileError && !profile?.alamat && !profile?.telepon && !profile?.email ? (
            <p>Kontak resmi belum dipublikasikan.</p>
          ) : null}
        </aside>

        <form className={uiStyles["panel"]} onSubmit={submit} noValidate>
          <h2>Kirim pesan</h2>
          {success ? (
            <p className={uiStyles["success-message"]} role="status">
              Pesan berhasil dikirim. Terima kasih telah menghubungi kami.
            </p>
          ) : null}
          {submitError ? <p className={uiStyles["error-message"]} role="alert">{submitError}</p> : null}
          {fields.map(({ name, label }) => (
            <div className={uiStyles["form-field"]} key={name}>
              <label className={uiStyles["field-label"]} htmlFor={`contact-${name}`}>{label}</label>
              {name === "pesan" ? (
                <textarea
                  aria-describedby={fieldErrors[name] ? `contact-${name}-error` : undefined}
                  aria-invalid={Boolean(fieldErrors[name])}
                  className={uiStyles["form-control"]}
                  id={`contact-${name}`}
                  minLength={20}
                  onChange={(event) => setValues((current) => ({ ...current, [name]: event.target.value }))}
                  required
                  rows={6}
                  value={values[name]}
                />
              ) : (
                <input
                  aria-describedby={fieldErrors[name] ? `contact-${name}-error` : undefined}
                  aria-invalid={Boolean(fieldErrors[name])}
                  className={uiStyles["form-control"]}
                  id={`contact-${name}`}
                  onChange={(event) => setValues((current) => ({ ...current, [name]: event.target.value }))}
                  required
                  type={name === "email" ? "email" : "text"}
                  value={values[name]}
                />
              )}
              {fieldErrors[name] ? (
                <span className={uiStyles["field-error"]} id={`contact-${name}-error`}>
                  {fieldErrors[name]}
                </span>
              ) : null}
            </div>
          ))}
          <button className={`${uiStyles["button"]} ${uiStyles["button-primary"]}`} disabled={submitting} type="submit">
            {submitting ? "Mengirim…" : "Kirim pesan"}
          </button>
        </form>
      </div>
    </div>
  );
}
