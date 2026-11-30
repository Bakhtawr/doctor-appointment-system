"use client";

import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, CalendarPlus, Check, Search, Trash2, X } from "lucide-react";
import { authFetch } from "../../lib/auth";
import { AdminAppointment, formatDateTime, statusStyles, useAdminList } from "./adminData";
import { AppointmentInsights } from "./PageInsights";

type PatientOption = { id: number; fullName: string; mobileNumber: string };
type DoctorOption = { id: number; name: string; specialty: string };

const statusFilters = ["ALL", "PENDING", "CONFIRMED", "CANCELLED"] as const;
const timeFilters = [
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past" },
  { id: "all", label: "All" },
] as const;

// 30-minute slots from 09:00 to 17:30
const SLOTS = Array.from({ length: 18 }, (_, i) => {
  const mins = 9 * 60 + i * 30;
  return `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
});

const localDateValue = (d = new Date()) => {
  const x = new Date(d);
  x.setMinutes(x.getMinutes() - x.getTimezoneOffset());
  return x.toISOString().slice(0, 10);
};

async function readError(res: Response, fallback: string) {
  const data = await res.json().catch(() => null);
  const msg = Array.isArray(data?.message) ? data.message.join(". ") : data?.message;
  return msg || fallback;
}

function NewAppointmentModal({ appointments, onClose }: { appointments: AdminAppointment[]; onClose: () => void }) {
  const queryClient = useQueryClient();
  const patients = useAdminList<PatientOption>("patients-count", "/patients");
  const doctors = useAdminList<DoctorOption>("doctors", "/doctors");

  const [patientSearch, setPatientSearch] = useState("");
  const [patientId, setPatientId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState(localDateValue());
  const [time, setTime] = useState("");
  const [status, setStatus] = useState<"PENDING" | "CONFIRMED">("CONFIRMED");
  const [error, setError] = useState<string | null>(null);

  const filteredPatients = (patients.data ?? []).filter((p) => {
    const q = patientSearch.toLowerCase().trim();
    return !q || p.fullName.toLowerCase().includes(q) || p.mobileNumber.includes(q);
  });

  // Times already taken by this doctor on this day (active visits only).
  const takenTimes = useMemo(() => {
    if (!doctorId || !date) return new Set<string>();
    return new Set(
      appointments
        .filter((a) => a.status !== "CANCELLED" && String(a.doctor?.id) === doctorId && localDateValue(new Date(a.date)) === date)
        .map((a) => {
          const d = new Date(a.date);
          return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
        }),
    );
  }, [appointments, doctorId, date]);

  const [openedAt] = useState(() => Date.now());
  const isPastSlot = (slot: string) => new Date(`${date}T${slot}`).getTime() < openedAt;

  const create = useMutation({
    mutationFn: async () => {
      const res = await authFetch("/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: Number(patientId),
          doctorId: Number(doctorId),
          date: new Date(`${date}T${time}`).toISOString(),
          status,
        }),
      });
      if (!res.ok) throw new Error(await readError(res, "Couldn't create the appointment."));
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      onClose();
    },
    onError: (e: Error) => setError(e.message),
  });

  const canSave = patientId && doctorId && date && time && !create.isPending;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-[1.75rem] bg-white p-6 shadow-lift sm:p-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-bold">New appointment</h3>
            <p className="mt-1 text-sm text-slate-500">Visits are 30 minutes. Times a doctor is already booked are greyed out.</p>
          </div>
          <button onClick={onClose} className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-ink" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {error && <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}

        <form
          className="mt-6 space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            create.mutate();
          }}
        >
          <div>
            <label className="label" htmlFor="appt-patient">Patient</label>
            {(patients.data?.length ?? 0) > 6 && (
              <div className="relative mb-2">
                <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={patientSearch} onChange={(e) => setPatientSearch(e.target.value)} placeholder="Search by name or mobile" className="input py-2 pl-9" />
              </div>
            )}
            <select id="appt-patient" required value={patientId} onChange={(e) => setPatientId(e.target.value)} className="input">
              <option value="">{patients.isLoading ? "Loading patients…" : (patients.data?.length ?? 0) === 0 ? "No patients registered yet" : "Choose a patient"}</option>
              {filteredPatients.map((p) => (
                <option key={p.id} value={p.id}>{p.fullName} — {p.mobileNumber}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label" htmlFor="appt-doctor">Doctor</label>
            <select id="appt-doctor" required value={doctorId} onChange={(e) => { setDoctorId(e.target.value); setTime(""); }} className="input">
              <option value="">Choose a doctor</option>
              {(doctors.data ?? []).map((d) => (
                <option key={d.id} value={d.id}>{d.name} — {d.specialty}</option>
              ))}
            </select>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="appt-date">Date</label>
              <input id="appt-date" type="date" required min={localDateValue()} value={date} onChange={(e) => { setDate(e.target.value); setTime(""); }} className="input" />
            </div>
            <div>
              <label className="label" htmlFor="appt-status">Status</label>
              <select id="appt-status" value={status} onChange={(e) => setStatus(e.target.value as "PENDING" | "CONFIRMED")} className="input">
                <option value="CONFIRMED">Confirmed</option>
                <option value="PENDING">Pending</option>
              </select>
            </div>
          </div>

          <div>
            <p className="label">Time</p>
            {!doctorId ? (
              <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">Choose a doctor to see free times.</p>
            ) : (
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {SLOTS.map((slot) => {
                  const taken = takenTimes.has(slot);
                  const past = isPastSlot(slot);
                  const disabled = taken || past;
                  return (
                    <button
                      type="button"
                      key={slot}
                      disabled={disabled}
                      onClick={() => setTime(slot)}
                      title={taken ? "Already booked" : past ? "In the past" : `Book ${slot}`}
                      className={`rounded-xl py-2 text-xs font-semibold transition ${
                        time === slot
                          ? "bg-brand-600 text-white shadow-sm"
                          : disabled
                            ? "cursor-not-allowed bg-slate-50 text-slate-300 line-through"
                            : "bg-white text-slate-700 ring-1 ring-slate-200 hover:ring-brand-300"
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-5">
            <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
            <button type="submit" disabled={!canSave} className="btn-primary min-w-40">
              {create.isPending ? "Saving…" : "Create appointment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AppointmentsPage() {
  const queryClient = useQueryClient();
  const { data = [], isLoading, isError } = useAdminList<AdminAppointment>("appointments", "/appointments");
  const [statusFilter, setStatusFilter] = useState<(typeof statusFilters)[number]>("ALL");
  const [timeFilter, setTimeFilter] = useState<(typeof timeFilters)[number]["id"]>("upcoming");
  const [search, setSearch] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now] = useState(() => Date.now());

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["appointments"] });

  const update = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const res = await authFetch(`/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(await readError(res, "Couldn't update the appointment."));
      return res.json();
    },
    onSuccess: () => { setError(null); refresh(); },
    onError: (e: Error) => setError(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: number) => {
      const res = await authFetch(`/appointments/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await readError(res, "Couldn't delete the appointment."));
      return res.json();
    },
    onSuccess: () => { setError(null); refresh(); },
    onError: (e: Error) => setError(e.message),
  });

  const q = search.toLowerCase().trim();
  const rows = data
    .filter((a) => statusFilter === "ALL" || a.status === statusFilter)
    .filter((a) => {
      const t = new Date(a.date).getTime();
      return timeFilter === "all" || (timeFilter === "upcoming" ? t >= now - 30 * 60 * 1000 : t < now - 30 * 60 * 1000);
    })
    .filter((a) => !q || a.patient?.fullName.toLowerCase().includes(q) || a.doctor?.name.toLowerCase().includes(q))
    .sort((a, b) => (timeFilter === "past" ? +new Date(b.date) - +new Date(a.date) : +new Date(a.date) - +new Date(b.date)));

  const busy = update.isPending || remove.isPending;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Appointments</h2>
          <p className="mt-1 text-sm text-slate-500">Create visits, and confirm or cancel them as plans change.</p>
        </div>
        <button onClick={() => setShowNew(true)} className="btn-primary rounded-full pl-4 pr-5">
          <CalendarPlus size={17} /> New appointment
        </button>
      </div>

      <AppointmentInsights />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1 lg:max-w-xs">
          <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient or doctor" className="input bg-white pl-10" />
        </div>
        <div className="flex flex-wrap gap-2 lg:ml-auto">
          <div className="flex rounded-xl bg-white p-1 ring-1 ring-slate-200">
            {timeFilters.map((f) => (
              <button
                key={f.id}
                onClick={() => setTimeFilter(f.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${timeFilter === f.id ? "bg-ink text-white" : "text-slate-500 hover:text-ink"}`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="flex rounded-xl bg-white p-1 ring-1 ring-slate-200">
            {statusFilters.map((f) => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${statusFilter === f ? "bg-ink text-white" : "text-slate-500 hover:text-ink"}`}
              >
                {f.toLowerCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}

      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="space-y-3 p-6">{[0, 1, 2, 3].map((i) => <div key={i} className="h-12 animate-pulse rounded-xl bg-slate-100" />)}</div>
        ) : isError ? (
          <p className="p-10 text-center text-sm text-red-600">Couldn&apos;t load appointments.</p>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"><CalendarDays size={24} /></span>
            <p className="mt-4 font-semibold text-ink">No appointments here</p>
            <p className="mt-1 text-sm text-slate-500">Try another filter, or create a new appointment.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">Date &amp; time</th>
                  <th className="px-6 py-3">Patient</th>
                  <th className="px-6 py-3">Doctor</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((a) => {
                  const d = new Date(a.date);
                  return (
                    <tr key={a.id} className="transition hover:bg-slate-50/70">
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-ink text-white">
                            <span className="text-[9px] font-medium uppercase text-white/60">{d.toLocaleDateString(undefined, { month: "short" })}</span>
                            <span className="text-sm font-bold leading-none">{d.getDate()}</span>
                          </div>
                          <div>
                            <p className="font-medium text-ink">{d.toLocaleDateString(undefined, { weekday: "short" })}, {d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}</p>
                            <p className="text-xs text-slate-500">{formatDateTime(a.date)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-3.5">
                        <p className="font-medium text-ink">{a.patient?.fullName ?? "—"}</p>
                        {a.patient?.mobileNumber && <p className="text-xs text-slate-500">{a.patient.mobileNumber}</p>}
                      </td>
                      <td className="px-6 py-3.5">
                        <p className="font-medium text-ink">{a.doctor?.name ?? "—"}</p>
                        <p className="text-xs text-slate-500">{a.doctor?.specialty}</p>
                      </td>
                      <td className="px-6 py-3.5">
                        <span className={`badge ${statusStyles[a.status] ?? statusStyles.PENDING}`}>{a.status.toLowerCase()}</span>
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="flex justify-end gap-1">
                          {a.status === "PENDING" && (
                            <button disabled={busy} onClick={() => update.mutate({ id: a.id, status: "CONFIRMED" })} title="Confirm" className="flex h-8 items-center gap-1 rounded-lg bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100">
                              <Check size={14} /> Confirm
                            </button>
                          )}
                          {a.status !== "CANCELLED" ? (
                            <button disabled={busy} onClick={() => window.confirm(`Cancel ${a.patient?.fullName ?? "this"}'s appointment?`) && update.mutate({ id: a.id, status: "CANCELLED" })} title="Cancel" className="flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-ink">
                              <X size={14} /> Cancel
                            </button>
                          ) : (
                            <button disabled={busy} onClick={() => update.mutate({ id: a.id, status: "PENDING" })} title="Restore" className="flex h-8 items-center rounded-lg px-2.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-ink">
                              Restore
                            </button>
                          )}
                          <button disabled={busy} onClick={() => window.confirm("Delete this appointment permanently?") && remove.mutate(a.id)} title="Delete" className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showNew && <NewAppointmentModal appointments={data} onClose={() => setShowNew(false)} />}
    </div>
  );
}
