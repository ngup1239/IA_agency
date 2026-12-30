"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Cpu, Menu, Moon, Sun, X } from "lucide-react";

const links = [
  ["Solutions", "/services"],
  ["Industries", "/industries"],
  ["Demos", "/demos"],
  ["Technology", "/technology"],
  ["How it works", "/how-it-works"],
  ["About", "/about"],
] as const;

function ThemeToggle() {
  const [light, setLight] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("enqodex-theme");
      if (saved === "light") {
        document.documentElement.dataset.theme = "light";
        setLight(true);
      }
    } catch {
      // Theme preference is optional when browser storage is unavailable.
    }
  }, []);

  function toggleTheme() {
    const next = !light;
    setLight(next);
    document.documentElement.dataset.theme = next ? "light" : "dark";
    try {
      window.localStorage.setItem("enqodex-theme", next ? "light" : "dark");
    } catch {
      // Theme preference is optional when browser storage is unavailable.
    }
  }

  return (
    <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label={`Switch to ${light ? "dark" : "light"} theme`}>
      {light ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="container nav-row">
        <Link className="brand" href="/" aria-label="Enqodex home" onClick={() => setOpen(false)}>
          <span className="brand-mark"><Cpu size={20} /></span>
          <span>enqo<span>dex</span></span>
        </Link>
        <nav className="nav-links" data-open={open} aria-label="Main navigation">
          {links.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>)}
          <Link className="mobile-consult" href="/consultation" onClick={() => setOpen(false)}>Book a consultation <ArrowUpRight size={15} /></Link>
        </nav>
        <div className="nav-actions">
          <ThemeToggle />
          <Link className="button button-primary button-small nav-cta" href="/consultation">Let&apos;s talk <ArrowUpRight size={15} /></Link>
          <button className="menu-toggle" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>
    </header>
  );
}
