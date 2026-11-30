"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import Logo from "./Logo";

export default function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin/dashboard")) return null;

  return (
    <footer className="px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="mx-auto max-w-[90rem] overflow-hidden rounded-[2rem] bg-ink text-slate-400">
        <div className="container-page grid gap-12 py-16 md:grid-cols-[1.5fr_1fr_1fr]">
          <div className="max-w-sm space-y-5">
            <Logo light />
            <p className="text-sm leading-relaxed">
              Book trusted specialists in minutes and keep every visit, report and prescription in one place.
            </p>
            <Link href="/appointments" className="inline-flex items-center gap-1.5 text-sm font-semibold text-lime-300 hover:text-lime-200">
              Book an appointment <ArrowUpRight size={16} />
            </Link>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Explore</h4>
            <ul className="mt-5 space-y-3 text-sm">
              <li><Link href="/doctors" className="hover:text-white">Find a doctor</Link></li>
              <li><Link href="/appointments" className="hover:text-white">Book an appointment</Link></li>
              <li><Link href="/#services" className="hover:text-white">Services</Link></li>
              <li><Link href="/admin/login" className="hover:text-white">Staff login</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Contact</h4>
            <ul className="mt-5 space-y-3.5 text-sm">
              <li className="flex items-start gap-2.5"><MapPin size={16} className="mt-0.5 shrink-0 text-brand-400" />123 Health Ave, Suite 400, Medical City</li>
              <li className="flex items-center gap-2.5"><Phone size={16} className="shrink-0 text-brand-400" /><a href="tel:+18001234567" className="hover:text-white">+1 (800) 123-4567</a></li>
              <li className="flex items-center gap-2.5"><Mail size={16} className="shrink-0 text-brand-400" /><a href="mailto:support@carepulse.com" className="hover:text-white">support@carepulse.com</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="container-page flex flex-col justify-between gap-2 py-6 text-xs sm:flex-row">
            <p>© {new Date().getFullYear()} CarePulse Health. All rights reserved.</p>
            <p>Made with care for patients and clinic staff.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
