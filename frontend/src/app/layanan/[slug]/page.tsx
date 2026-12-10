import type { Metadata } from "next";
import { ServiceDetailPage } from "@/components/service-pages";

export const metadata: Metadata = {
  title: "Detail layanan",
  description: "Informasi detail layanan dan program organisasi.",
};

export default async function ServiceDetailRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ServiceDetailPage slug={slug} />;
}
