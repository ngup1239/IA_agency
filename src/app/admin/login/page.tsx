import type { Metadata } from "next";
import { AdminLoginForm } from "./admin-login-form";

export const metadata: Metadata = { title: "Admin Sign In", robots: { index: false, follow: false } };

export default function AdminLoginPage() {
  const configured = Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD_HASH && process.env.ADMIN_SESSION_SECRET);
  return <section className="container section-tight admin-login"><AdminLoginForm configured={configured} /></section>;
}
