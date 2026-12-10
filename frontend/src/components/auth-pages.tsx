"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { apiPost, messageFromError } from "@/lib/api";
import { saveTokens, type AuthTokens } from "@/lib/auth";

export function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const tokens = await apiPost<AuthTokens>("auth/token/", { username, password });
      saveTokens(tokens);
      router.replace("/kelola");
    } catch (reason) {
      setError(messageFromError(reason));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-wrap">
      <section className="login-card">
        <p className="eyebrow">Area pengelola</p>
        <h1>Masuk</h1>
        <p>Gunakan akun staf untuk mengelola berita dan pesan masuk.</p>
        {error ? <p className="error-message" role="alert">{error}</p> : null}
        <form onSubmit={submit}>
          <div className="form-field">
            <label className="field-label" htmlFor="username">Nama pengguna</label>
            <input
              autoComplete="username"
              className="form-control"
              id="username"
              onChange={(event) => setUsername(event.target.value)}
              required
              value={username}
            />
          </div>
          <div className="form-field">
            <label className="field-label" htmlFor="password">Kata sandi</label>
            <input
              autoComplete="current-password"
              className="form-control"
              id="password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </div>
          <button className="button button-primary" disabled={submitting} type="submit">
            {submitting ? "Memeriksa…" : "Masuk ke dashboard"}
          </button>
        </form>
      </section>
    </div>
  );
}
