"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { CalendarDays, Check, Inbox, Phone, RotateCcw, Stethoscope, Trash2, X } from "lucide-react";
import { authFetch } from "../../lib/auth";
import { useAdminList } from "./adminData";
import { RequestInsights } from "./PageInsights";

export type AppointmentRequest = {
  id: number;
  fullName: string;
  phone: string;
  department: string;
  preferredDate: string;
  notes?: string | null;
  status: "NEW" | "CONTACTED" | "CLOSED";
  createdAt: string;
  doctor?: { id: number; name: string; specialty: string } | null;
};

const tabs = [
  { id: "NEW", label: "New" },
  { id: "CONTACTED", label: "Contacted" },
  { id: "CLOSED", label: "Closed" },
] as const;

const statusStyle: Record<AppointmentRequest["status"], string> = {
  NEW: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  CONTACTED: "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
  CLOSED: "bg-slate-100 text-slate-500 ring-1 ring-slate-200",
};

const formatDate = (v: string) => new Date(v).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const timeAgo = (v: string) => {
  const mins = Math.round((Date.now() - new Date(v).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} h ago`;
  return `${Math.round(hrs / 24)} d ago`;
};

export default function RequestsPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<AppointmentRequest["status"]>("NEW");
  const [error, setError] = useState<string | null>(null);
  const { data = [], isLoading, isError } = useAdminList<AppointmentRequest>("appointment-requests", "/appointment-requests");

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["appointment-requests"] });

  const setStatus = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: AppointmentRequest["status"] }) => {
      const res = await authFetch(`/appointment-requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Couldn't update the request.");
      return res.json();
    },
    onSuccess: () => { setError(null); refresh(); },
    onError: (e: Error) => setError(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: number) => {
      const res = await authFetch(`/appointment-requests/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Couldn't delete the request.");
      return res.json();
    },
    onSuccess: () => { setError(null); refresh(); },
    onError: (e: Error) => setError(e.message),
  });

  const counts = Object.fromEntries(tabs.map((t) => [t.id, data.filter((r) => r.status === t.id).length]));
  const rows = data.filter((r) => r.status === tab);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Booking requests</h2>
          <p className="mt-1 text-sm text-slate-500">Sent from the website. Call each person back, then mark the request as contacted.</p>
        </div>
        <div className="flex rounded-xl bg-white p-1 ring-1 ring-slate-200">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                tab === t.id ? "bg-slate-900 text-white" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {t.label}
              <span className={`rounded-full px-1.5 text-[10px] ${tab === t.id ? "bg-white/20" : "bg-slate-100"}`}>{counts[t.id] ?? 0}</span>
            </button>
          ))}
        </div>
      </div>

      <RequestInsights />

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}

      {isLoading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="card h-28 animate-pulse bg-slate-100/70" />)}</div>
      ) : isError ? (
        <div className="card p-10 text-center text-sm text-red-600">Couldn&apos;t load requests.</div>
      ) : rows.length === 0 ? (
        <div className="card flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"><Inbox size={24} /></span>
          <p className="mt-4 font-semibold text-slate-900">No {tabs.find((t) => t.id === tab)?.label.toLowerCase()} requests</p>
          <p className="mt-1 text-sm text-slate-500">
            {tab === "NEW" ? "New requests from the website's booking form will appear here." : "Nothing here yet."}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="card p-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-start">
                <div className="flex min-w-0 flex-1 gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50 font-semibold text-brand-700">
                    {r.fullName[0]?.toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-slate-900">{r.fullName}</p>
                      <span className={`badge ${statusStyle[r.status]}`}>{r.status.toLowerCase()}</span>
                      <span className="text-xs text-slate-400">{timeAgo(r.createdAt)}</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate-600">
                      <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-1.5 font-medium text-brand-700 hover:underline">
                        <Phone size={14} /> {r.phone}
                      </a>
                      <span className="flex items-center gap-1.5"><CalendarDays size={14} className="text-slate-400" /> {formatDate(r.preferredDate)}</span>
                      <span className="flex items-center gap-1.5">
                        <Stethoscope size={14} className="text-slate-400" /> {r.department}
                        {r.doctor && <span className="text-slate-400">· {r.doctor.name}</span>}
                      </span>
                    </div>
                    {r.notes && <p className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm text-slate-600">{r.notes}</p>}
                  </div>
                </div>

                <div className="flex shrink-0 gap-2 md:flex-col md:items-stretch">
                  {r.status === "NEW" && (
                    <button disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: r.id, status: "CONTACTED" })} className="btn-primary px-3 py-2">
                      <Check size={16} /> Mark contacted
                    </button>
                  )}
                  {r.status !== "CLOSED" && (
                    <button disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: r.id, status: "CLOSED" })} className="btn-secondary px-3 py-2">
                      <X size={16} /> Close
                    </button>
                  )}
                  {r.status !== "NEW" && (
                    <button disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: r.id, status: "NEW" })} className="btn-ghost px-3 py-2">
                      <RotateCcw size={16} /> Reopen
                    </button>
                  )}
                  <button
                    disabled={remove.isPending}
                    onClick={() => window.confirm(`Delete the request from ${r.fullName}?`) && remove.mutate(r.id)}
                    className="btn-ghost px-3 py-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    title="Delete request"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
