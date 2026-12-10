import type { Metadata } from "next";
import { NewsDetailPage } from "@/components/news-pages";

export const metadata: Metadata = {
  title: "Detail berita",
  description: "Berita dan informasi organisasi.",
};

export default async function NewsDetailRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <NewsDetailPage slug={slug} />;
}
