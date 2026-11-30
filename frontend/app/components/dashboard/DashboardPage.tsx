"use client";

import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Inbox,
  Phone,
  Stethoscope,
  UserPlus,
  UserRoundPlus,
  Users,
} from "lucide-react";
import type { AdminPage } from "@/app/admin/dashboard/page";
import type { AppointmentRequest } from "./RequestsPage";
import { AdminAppointment, formatDateTime, statusStyles, useAdminList } from "./adminData";
import AnalyticsSection from "./AnalyticsSection";

function greeting(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function DashboardPage({ onNavigate }: { onNavigate: (page: AdminPage) => void }) {
  const patients = useAdminList<{ id: number }>("patients-count", "/patients");
  const doctors = useAdminList<{ id: number }>("doctors", "/doctors");
  const appointments = useAdminList<AdminAppointment>("appointments", "/appointments");
  const requests = useAdminList<AppointmentRequest>("appointment-requests", "/appointment-requests");

  const [now] = useState(() => Date.now());
  const hello = greeting(new Date(now).getHours());

  const upcoming = (appointments.data ?? [])
    .filter((a) => new Date(a.date).getTime() >= now && a.status !== "CANCELLED")
    .sort((a, b) => +new Date(a.date) - +new Date(b.date));
  const newRequests = (requests.data ?? []).filter((r) => r.status === "NEW");

  const stats = [
    { label: "Patients", value: patients.data?.length, icon: Users, tint: "bg-brand-100 text-brand-700", go: "listPatients" as const },
    { label: "Doctors", value: doctors.data?.length, icon: Stethoscope, tint: "bg-sky-100 text-sky-700", go: "listDoctors" as const },
    { label: "Upcoming visits", value: appointments.data ? upcoming.length : undefined, icon: CalendarDays, tint: "bg-violet-100 text-violet-700", go: "appointments" as const },
    { label: "New requests", value: requests.data ? newRequests.length : undefined, icon: Inbox, tint: "bg-amber-100 text-amber-700", go: "requests" as const },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Welcome banner */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-500 via-brand-600 to-brand-800 p-7 text-white sm:p-9">
        <div className="pointer-events-none absolute -right-10 -top-24 h-72 w-72 rounded-full bg-lime-300/25 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.1] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:28px_28px]" />
        <svg viewBox="0 0 400 80" className="pointer-events-none absolute bottom-6 right-0 hidden h-20 w-[26rem] text-white/30 xl:block" aria-hidden="true">
          <polyline
            points="0,50 90,50 110,50 125,15 140,70 155,35 170,50 250,50 270,50 285,10 300,75 315,40 330,50 400,50"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div className="relative max-w-xl">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            {hello}, <span className="font-serif font-normal italic text-lime-200">Admin</span>
          </h2>
          <p className="mt-2 text-brand-50/90">
            {newRequests.length > 0
              ? `You have ${newRequests.length} new booking request${newRequests.length === 1 ? "" : "s"} waiting for a call back.`
              : "Everything is up to date. Here's an overview of the clinic."}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <button onClick={() => onNavigate("patients")} className="btn rounded-full bg-white px-5 text-brand-800 hover:bg-brand-50">
              <UserPlus size={16} /> Register patient
            </button>
            <button onClick={() => onNavigate("doctors")} className="btn rounded-full bg-white/15 px-5 text-white ring-1 ring-white/25 hover:bg-white/25">
              <UserRoundPlus size={16} /> Add doctor
            </button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tint, go }) => (
          <button
            key={label}
            onClick={() => onNavigate(go)}
            className="group rounded-[1.75rem] bg-white p-5 text-left ring-1 ring-slate-900/5 transition hover:-translate-y-0.5 hover:shadow-lift"
          >
            <div className="flex items-start justify-between">
              <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tint}`}>
                <Icon size={20} />
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 text-slate-400 transition group-hover:bg-ink group-hover:text-white">
                <ArrowUpRight size={15} />
              </span>
            </div>
            <p className="mt-6 text-4xl font-extrabold tracking-tight text-ink">
              {value ?? <span className="inline-block h-9 w-14 animate-pulse rounded-xl bg-slate-100 align-middle" />}
            </p>
            <p className="mt-1 text-sm font-medium text-slate-500">{label}</p>
          </button>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        {/* Upcoming appointments */}
        <section className="rounded-[1.75rem] bg-white ring-1 ring-slate-900/5">
          <div className="flex items-center justify-between px-6 pb-2 pt-6">
            <div>
              <h3 className="text-lg font-semibold">Upcoming appointments</h3>
              <p className="text-sm text-slate-500">Next confirmed and pending visits</p>
            </div>
            <button onClick={() => onNavigate("appointments")} className="btn-ghost rounded-full px-3 py-1.5 text-xs">
              View all <ArrowRight size={14} />
            </button>
          </div>
          {appointments.isLoading ? (
            <div className="space-y-3 p-6">{[0, 1, 2].map((i) => <div key={i} className="h-14 animate-pulse rounded-2xl bg-slate-100" />)}</div>
          ) : upcoming.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-14 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-500"><CalendarDays size={24} /></span>
              <p className="mt-4 font-semibold text-ink">No upcoming appointments</p>
              <p className="mt-1 text-sm text-slate-500">New appointments will show up here.</p>
            </div>
          ) : (
            <ul className="space-y-2 p-4">
              {upcoming.slice(0, 5).map((a) => {
                const d = new Date(a.date);
                return (
                  <li key={a.id} className="flex items-center gap-4 rounded-2xl p-2.5 transition hover:bg-slate-50">
                    <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-ink text-white">
                      <span className="text-[10px] font-medium uppercase text-white/60">{d.toLocaleDateString(undefined, { month: "short" })}</span>
                      <span className="text-lg font-bold leading-none">{d.getDate()}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-ink">{a.patient?.fullName ?? "Unknown patient"}</p>
                      <p className="truncate text-sm text-slate-500">{a.doctor?.name} · {formatDateTime(a.date)}</p>
                    </div>
                    <span className={`badge ${statusStyles[a.status] ?? statusStyles.PENDING}`}>{a.status.toLowerCase()}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Booking requests preview */}
        <section className="relative flex flex-col overflow-hidden rounded-[1.75rem] bg-ink p-6 text-white">
          <div className="pointer-events-none absolute -bottom-16 -right-16 h-56 w-56 rounded-full bg-brand-500/30 blur-3xl" />
          <div className="relative flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">Booking requests</h3>
              <p className="text-sm text-white/50">From the website</p>
            </div>
            <span className="rounded-full bg-lime-300 px-3 py-1 text-sm font-bold text-ink">{newRequests.length} new</span>
          </div>

          <div className="relative mt-5 flex-1 space-y-2">
            {requests.isLoading ? (
              [0, 1, 2].map((i) => <div key={i} className="h-14 animate-pulse rounded-2xl bg-white/5" />)
            ) : newRequests.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 px-4 py-10 text-center">
                <Inbox size={22} className="text-white/40" />
                <p className="mt-3 text-sm text-white/60">No new requests right now.</p>
              </div>
            ) : (
              newRequests.slice(0, 4).map((r) => (
                <div key={r.id} className="flex items-center gap-3 rounded-2xl bg-white/[0.06] p-3 ring-1 ring-white/10">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-sm font-semibold">
                    {r.fullName[0]?.toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">{r.fullName}</p>
                    <p className="truncate text-xs text-white/50">{r.department}</p>
                  </div>
                  <a
                    href={`tel:${r.phone.replace(/[^\d+]/g, "")}`}
                    title={`Call ${r.phone}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500 text-white transition hover:bg-brand-400"
                  >
                    <Phone size={14} />
                  </a>
                </div>
              ))
            )}
          </div>

          <button onClick={() => onNavigate("requests")} className="btn relative mt-5 w-full rounded-full bg-white text-ink hover:bg-brand-50">
            Open requests <ArrowRight size={16} />
          </button>
        </section>
      </div>

      <AnalyticsSection />
    </div>
  );
}
