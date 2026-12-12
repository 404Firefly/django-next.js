"use client";

import cardStyles from "@/components/content-cards.module.css";
import detailStyles from "@/components/content-detail.module.css";
import newsStyles from "@/components/news-pages.module.css";
import uiStyles from "@/components/ui.module.css";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { NewsCard } from "@/components/content-cards";
import { ContentFeedback, EmptyState } from "@/components/ui";
import { apiGet, messageFromError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Berita, Paginated } from "@/lib/types";

export function NewsListing({
  initialPage,
  initialQuery,
}: {
  initialPage: number;
  initialQuery: string;
}) {
  const router = useRouter();
  const page = initialPage;
  const query = initialQuery;
  const [draftQuery, setDraftQuery] = useState(initialQuery);
  const [result, setResult] = useState<Paginated<Berita> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page) });
    if (query) params.set("search", query);
    apiGet<Paginated<Berita>>(`berita/?${params.toString()}`)
      .then((response) => {
        if (active) setResult(response);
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
  }, [page, query, retry]);

  function retryLoad() {
    setLoading(true);
    setError(null);
    setRetry((current) => current + 1);
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextQuery = draftQuery.trim();
    const params = new URLSearchParams();
    if (nextQuery) params.set("q", nextQuery);
    router.push(`/berita${params.size ? `?${params.toString()}` : ""}`);
  }

  const pageCount = result ? Math.max(1, Math.ceil(result.count / 6)) : 1;
  const hrefForPage = (nextPage: number) => {
    const params = new URLSearchParams({ page: String(nextPage) });
    if (query) params.set("q", query);
    return `/berita?${params.toString()}`;
  };

  return (
    <div className={uiStyles["page-container"]}>
      <header className={uiStyles["page-intro"]}>
        <p className={uiStyles["eyebrow"]}>Cerita dan kabar</p>
        <h1>Berita</h1>
        <p className={uiStyles["page-description"]}>Kabar terbaru yang dipublikasikan oleh pengelola.</p>
      </header>
      <form className={newsStyles["search-form"]} onSubmit={submitSearch} role="search">
        <label className={uiStyles["visually-hidden"]} htmlFor="news-search">Cari berita</label>
        <input
          className={uiStyles["form-control"]}
          id="news-search"
          name="q"
          onChange={(event) => setDraftQuery(event.target.value)}
          placeholder="Cari berita…"
          value={draftQuery}
        />
        <button className={`${uiStyles["button"]} ${uiStyles["button-primary"]}`} type="submit">Cari berita</button>
      </form>
      <ContentFeedback loading={loading} error={error} onRetry={retryLoad} />
      {result && result.results.length ? (
        <div className={cardStyles["card-grid"]}>
          {result.results.map((article) => <NewsCard article={article} key={article.id} />)}
        </div>
      ) : null}
      {!loading && !error && result?.results.length === 0 ? (
        <EmptyState title="Berita tidak ditemukan." />
      ) : null}
      {result && pageCount > 1 ? (
        <nav className={newsStyles["pagination"]} aria-label="Navigasi halaman berita">
          {page > 1 ? <Link href={hrefForPage(page - 1)} aria-label="Halaman sebelumnya">←</Link> : null}
          {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) =>
            pageNumber === page ? (
              <span className={newsStyles["is-current"]} aria-current="page" key={pageNumber}>{pageNumber}</span>
            ) : (
              <Link href={hrefForPage(pageNumber)} key={pageNumber}>{pageNumber}</Link>
            ),
          )}
          {page < pageCount ? <Link href={hrefForPage(page + 1)} aria-label="Halaman berikutnya">→</Link> : null}
        </nav>
      ) : null}
    </div>
  );
}

export function NewsDetailPage({ slug }: { slug: string }) {
  const [article, setArticle] = useState<Berita | null>(null);
  const [related, setRelated] = useState<Berita[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiGet<Berita>(`berita/${encodeURIComponent(slug)}/`),
      apiGet<Paginated<Berita>>("berita/?page_size=6"),
    ])
      .then(([nextArticle, relatedPage]) => {
        if (!active) return;
        setArticle(nextArticle);
        setRelated(relatedPage.results.filter((item) => item.slug !== nextArticle.slug).slice(0, 3));
      })
      .catch((reason: unknown) => {
        if (!active) return;
        if (typeof reason === "object" && reason !== null && "status" in reason && reason.status === 404) {
          setMissing(true);
        } else {
          setError(messageFromError(reason));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (article) {
      document.title = `${article.judul} | Informasi Organisasi`;
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute("content", article.ringkasan || article.judul);
    }
    if (missing) document.title = "404 | Informasi Organisasi";
  }, [article, missing]);

  if (missing) {
    return (
      <div className={uiStyles["not-found"]}>
        <strong>404</strong>
        <h1>Berita tidak ditemukan</h1>
        <Link className={uiStyles["back-link"]} href="/berita">Kembali ke berita →</Link>
      </div>
    );
  }

  return (
    <>
      <article className={detailStyles["content-detail"]}>
        <ContentFeedback loading={loading} error={error} />
        {article ? (
          <>
            <p className={uiStyles["eyebrow"]}><Link href="/berita">Berita</Link></p>
            <h1>{article.judul}</h1>
            <p className={detailStyles["detail-meta"]}>{formatDate(article.tanggal_terbit)}</p>
            {article.gambar_sampul ? (
              <Image
                className={detailStyles["detail-cover"]}
                src={article.gambar_sampul}
                alt={article.judul}
                width={1200}
                height={700}
                unoptimized
              />
            ) : null}
            {article.ringkasan ? <p className={uiStyles["page-description"]}>{article.ringkasan}</p> : null}
            <div className={detailStyles["detail-body"]}>{article.isi}</div>
          </>
        ) : null}
      </article>
      {article && related.length ? (
        <section className={cardStyles["section-block"]}>
          <div className={cardStyles["section-title"]}>
            <div><p className={uiStyles["eyebrow"]}>Baca juga</p><h2>Berita lainnya</h2></div>
          </div>
          <div className={cardStyles["card-grid"]}>
            {related.map((item) => <NewsCard article={item} key={item.id} />)}
          </div>
        </section>
      ) : null}
    </>
  );
}
