"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarCheck, Eye, Lock, Mail, ShieldCheck, Users } from "lucide-react";
import Logo from "../../components/Logo";
import { API_URL, DEMO_LOGIN } from "../../lib/auth";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    await signIn(formData.get("email") as string, formData.get("password") as string);
  }

  async function signIn(email: string, password: string) {
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        throw new Error("Invalid email or password.");
      }

      const data = await res.json();
      localStorage.setItem("token", data.access_token);
      router.push("/admin/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container-page flex min-h-[calc(100vh-4rem)] items-center py-12">
      <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-lift ring-1 ring-slate-200/70 lg:grid-cols-2">
        {/* Brand panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-ink p-10 text-white lg:flex">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(30rem_20rem_at_0%_0%,theme(colors.brand.500/0.4),transparent),radial-gradient(24rem_16rem_at_100%_100%,theme(colors.sky.500/0.25),transparent)]" />
          <div className="relative">
            <Logo light />
          </div>
          <div className="relative">
            <h2 className="text-4xl font-bold leading-tight text-white">Everything your clinic needs, <span className="font-serif font-normal italic text-lime-300">in one place.</span></h2>
            <ul className="mt-8 space-y-4 text-sm text-slate-300">
              {[
                { icon: Users, text: "Patient records, reports and documents" },
                { icon: CalendarCheck, text: "Appointments without double-booking" },
                { icon: ShieldCheck, text: "Protected files, visible to staff only" },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-brand-300">
                    <Icon size={18} />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <p className="relative text-xs text-slate-500">© {new Date().getFullYear()} CarePulse Health</p>
        </div>

        {/* Form */}
        <div className="p-8 sm:p-12">
          <div className="lg:hidden">
            <Logo />
          </div>
          <span className="badge mt-8 bg-brand-50 text-brand-700 lg:mt-0">Staff portal</span>
          <h1 className="mt-4 text-4xl font-bold">Welcome <span className="accent">back</span></h1>
          <p className="mt-2 text-sm text-slate-500">Sign in with your administrator account.</p>

          {error && (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="label" htmlFor="email">Email address</label>
              <div className="relative">
                <Mail size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input id="email" name="email" type="email" autoComplete="username" placeholder="admin@carepulse.com" required className="input pl-10" />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="password">Password</label>
              <div className="relative">
                <Lock size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input id="password" name="password" type="password" autoComplete="current-password" placeholder="••••••••••" required className="input pl-10" />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <div className="mt-8 rounded-2xl bg-brand-50/70 p-5 ring-1 ring-brand-100">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600 shadow-soft">
                <Eye size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink">Just looking around?</p>
                <p className="mt-0.5 text-sm text-slate-600">
                  Use the read-only demo: browse every screen and chart. Changes are switched off.
                </p>
                <p className="mt-2 font-mono text-xs text-slate-500">
                  {DEMO_LOGIN.email} · {DEMO_LOGIN.password}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={loading}
              onClick={() => signIn(DEMO_LOGIN.email, DEMO_LOGIN.password)}
              className="btn mt-4 w-full rounded-xl bg-white text-brand-800 ring-1 ring-brand-200 hover:bg-brand-50"
            >
              <Eye size={16} /> Try the demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
