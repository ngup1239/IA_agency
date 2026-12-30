"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, FileText, LayoutDashboard, LogOut, Mail, Settings2 } from "lucide-react";

const links = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/inquiries", label: "Inquiries", icon: Mail },
  { href: "/admin/services", label: "Services", icon: Settings2 },
  { href: "/admin/content", label: "Content", icon: FileText },
  { href: "/admin/blog", label: "Blog", icon: BarChart3 },
];

export function AdminShell({ children, email }: { children: React.ReactNode; email: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  return <div className="container admin-shell">
    <aside className="admin-sidebar">
      <span className="eyebrow">Management</span>
      <nav aria-label="Admin navigation">
        {links.map(({ href, label, icon: Icon }) => <Link className={`admin-nav-link ${pathname === href ? "active" : ""}`} href={href} key={href}><Icon size={17} />{label}</Link>)}
      </nav>
      <div className="admin-account"><small>Signed in as</small><span>{email}</span><button className="admin-signout" type="button" onClick={signOut}><LogOut size={15} /> Sign out</button></div>
    </aside>
    <div className="admin-content">{children}</div>
  </div>;
}
