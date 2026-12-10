import type { Metadata } from "next";
import ProfilePageClient from "@/components/profile-page-client";

export const metadata: Metadata = {
  title: "Profil",
  description: "Profil, sejarah, visi, misi, dan pengurus organisasi.",
};

export default function ProfilePage() {
  return <ProfilePageClient />;
}
