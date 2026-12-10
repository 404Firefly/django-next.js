import type { Metadata } from "next";
import ContactPage from "@/components/contact-page";

export const metadata: Metadata = {
  title: "Kontak",
  description: "Informasi kontak resmi dan formulir pesan untuk organisasi.",
};

export default function ContactRoute() {
  return <ContactPage />;
}
