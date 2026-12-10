import type { Metadata } from "next";
import { NewsListing } from "@/components/news-pages";

export const metadata: Metadata = {
  title: "Berita",
  description: "Berita terbaru dan arsip kegiatan organisasi.",
};

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q : "";
  const requestedPage = typeof params.page === "string" ? Number(params.page) : 1;
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  return <NewsListing key={`${page}:${query}`} initialPage={page} initialQuery={query} />;
}
