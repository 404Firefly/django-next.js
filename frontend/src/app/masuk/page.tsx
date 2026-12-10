import type { Metadata } from "next";
import { LoginForm } from "@/components/auth-pages";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke dashboard pengurus.",
};

export default function LoginPage() {
  return <LoginForm />;
}
