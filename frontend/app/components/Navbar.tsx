"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import Logo from "./Logo";

const links = [
  { href: "/", label: "Home" },
  { href: "/doctors", label: "Doctors" },
  { href: "/#services", label: "Services" },
  { href: "/#contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read login state after mount
    setIsLoggedIn(!!localStorage.getItem("token"));
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The admin dashboard has its own sidebar layout.
  if (pathname.startsWith("/admin/dashboard")) return null;

  function handleLogout() {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    router.push("/admin/login");
  }

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href);

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5">
      <div
        className={`mx-auto flex h-16 max-w-6xl items-center justify-between rounded-2xl px-4 transition-all duration-300 sm:px-5 ${
          scrolled || open
            ? "bg-white/85 shadow-lift ring-1 ring-slate-900/5 backdrop-blur-xl"
            : "bg-white/60 ring-1 ring-slate-900/5 backdrop-blur-md"
        }`}
      >
        <Logo />

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                isActive(l.href) ? "bg-ink text-white" : "text-ink-soft hover:bg-slate-900/5 hover:text-ink"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {isLoggedIn ? (
            <>
              <Link href="/admin/dashboard" className="btn-secondary rounded-full">
                <LayoutDashboard size={16} /> Dashboard
              </Link>
              <button onClick={handleLogout} className="btn-ghost rounded-full" title="Log out">
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <>
              <Link href="/admin/login" className="btn-ghost rounded-full">
                Staff login
              </Link>
              <Link href="/appointments" className="btn-primary rounded-full pl-5">
                Book a visit <ArrowUpRight size={16} />
              </Link>
            </>
          )}
        </div>

        <button
          className="rounded-xl p-2 text-ink hover:bg-slate-900/5 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="mx-auto mt-2 max-w-6xl rounded-2xl bg-white p-3 shadow-lift ring-1 ring-slate-900/5 md:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-slate-100">
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
            {isLoggedIn ? (
              <>
                <Link href="/admin/dashboard" className="btn-secondary">Dashboard</Link>
                <button onClick={handleLogout} className="btn-ghost">Log out</button>
              </>
            ) : (
              <>
                <Link href="/admin/login" className="btn-secondary">Staff login</Link>
                <Link href="/appointments" className="btn-primary">Book a visit</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
