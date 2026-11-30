"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, CalendarCheck, CheckCircle2, Clock, PhoneCall, ShieldCheck } from "lucide-react";
import { API_URL } from "../lib/auth";

const departments = ["General Medicine", "Cardiology", "Pediatrics", "Neurology", "Orthopedics", "Dermatology"];

type PublicDoctor = { id: number; name: string; specialty: string };

function todayInputValue() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

function AppointmentForm() {
  const params = useSearchParams();
  const [doctorId, setDoctorId] = useState(params.get("doctorId") ?? "");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const [sentName, setSentName] = useState("");

  const { data: doctors = [] } = useQuery<PublicDoctor[]>({
    queryKey: ["public-doctors"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/doctors`);
      if (!res.ok) throw new Error("Failed to load doctors");
      return res.json();
    },
  });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setStatus("sending");

    const form = new FormData(e.currentTarget);
    const body = {
      fullName: String(form.get("fullName") ?? ""),
      phone: String(form.get("phone") ?? ""),
      department: String(form.get("department") ?? ""),
      doctorId: doctorId || undefined,
      preferredDate: String(form.get("preferredDate") ?? ""),
      notes: String(form.get("notes") ?? ""),
    };

    try {
      const res = await fetch(`${API_URL}/appointment-requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        const msg = Array.isArray(data?.message) ? data.message.join(". ") : data?.message;
        throw new Error(msg || "Something went wrong. Please try again.");
      }
      setSentName(body.fullName.trim().split(" ")[0]);
      setStatus("sent");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("idle");
    }
  }

  if (status === "sent") {
    return (
      <div className="card flex flex-col items-center p-10 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 size={32} />
        </span>
        <h2 className="mt-6 text-2xl font-bold">Request received{sentName ? `, ${sentName}` : ""}!</h2>
        <p className="mt-2 max-w-sm text-slate-600">
          Our front desk will call you shortly to confirm the exact time of your appointment.
        </p>
        <div className="mt-8 flex gap-3">
          <Link href="/" className="btn-secondary">Back to home</Link>
          <button onClick={() => setStatus("idle")} className="btn-ghost">Send another request</button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-5 p-6 sm:p-8">
      <div>
        <h2 className="text-xl font-semibold">Your details</h2>
        <p className="mt-1 text-sm text-slate-500">We&apos;ll call you to confirm the exact time.</p>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="fullName">Full name</label>
          <input id="fullName" name="fullName" required maxLength={100} autoComplete="name" placeholder="e.g. Ayesha Khan" className="input" />
        </div>
        <div>
          <label className="label" htmlFor="phone">Phone number</label>
          <input id="phone" name="phone" type="tel" required autoComplete="tel" pattern="\+?[0-9\s\-()]{7,20}" title="Digits, spaces, + - ( ) only" placeholder="+92 300 0000000" className="input" />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="department">Department</label>
          <select id="department" name="department" className="input" defaultValue={departments[0]}>
            {departments.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="preferredDate">Preferred date</label>
          <input id="preferredDate" name="preferredDate" type="date" required min={todayInputValue()} className="input" />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="doctor">Doctor <span className="font-normal text-slate-400">(optional)</span></label>
        <select id="doctor" value={doctorId} onChange={(e) => setDoctorId(e.target.value)} className="input">
          <option value="">Any available doctor</option>
          {doctors.map((d) => (
            <option key={d.id} value={d.id}>{d.name} — {d.specialty}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="label" htmlFor="notes">Notes <span className="font-normal text-slate-400">(optional)</span></label>
        <textarea id="notes" name="notes" rows={3} maxLength={1000} placeholder="Briefly describe your symptoms" className="input" />
      </div>

      <button type="submit" disabled={status === "sending"} className="btn-primary w-full py-3 text-base">
        <CalendarCheck size={18} /> {status === "sending" ? "Sending…" : "Request appointment"}
      </button>
      <p className="text-center text-xs text-slate-400">By sending this request you agree to be contacted by the clinic by phone.</p>
    </form>
  );
}

export default function AppointmentPage() {
  return (
    <div className="container-page grid gap-12 py-14 lg:grid-cols-[1fr_1.25fr] lg:py-20">
      <div>
        <p className="eyebrow">Book a visit</p>
        <h1 className="section-title mt-3">Request an <span className="accent">appointment</span></h1>
        <p className="mt-4 leading-relaxed text-slate-600">
          Tell us when suits you best. Our front desk confirms every request by phone, usually within a few hours.
        </p>

        <ul className="mt-10 space-y-6">
          {[
            { icon: Clock, title: "Quick confirmation", desc: "Most requests are confirmed the same day." },
            { icon: PhoneCall, title: "We call you", desc: "No account needed — just leave a number." },
            { icon: ShieldCheck, title: "Private & secure", desc: "Your details are only seen by clinic staff." },
          ].map(({ icon: Icon, title, desc }) => (
            <li key={title} className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Icon size={20} />
              </span>
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-0.5 text-sm text-slate-500">{desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <Suspense fallback={<div className="card h-[30rem] animate-pulse bg-slate-100/70" />}>
        <AppointmentForm />
      </Suspense>
    </div>
  );
}
