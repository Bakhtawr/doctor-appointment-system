"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Award, CalendarDays, GraduationCap, Search, Stethoscope, Trash2, X } from "lucide-react";
import { API_URL, authFetch } from "../../lib/auth";
import { useAdminList } from "./adminData";
import { DoctorInsights } from "./PageInsights";

type Doctor = {
  id: number;
  name: string;
  specialty: string;
  bio?: string | null;
  education?: string | null;
  experience?: number | null;
  dateJoined?: string | null;
  image?: string | null;
};

function Avatar({ doctor, size = "h-10 w-10 text-sm" }: { doctor: Doctor; size?: string }) {
  return doctor.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`${API_URL}/uploads/doctors/${doctor.image}`} alt={doctor.name} className={`${size} shrink-0 rounded-full object-cover`} />
  ) : (
    <span className={`${size} flex shrink-0 items-center justify-center rounded-full bg-brand-50 font-semibold text-brand-700`}>
      {doctor.name.replace(/^Dr\.?\s*/i, "")[0]}
    </span>
  );
}

export default function ListDoctors() {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<Doctor | null>(null);
  const [search, setSearch] = useState("");
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const { data: doctors = [], isLoading, isError } = useAdminList<Doctor>("doctors", "/doctors");

  const deleteDoctor = useMutation({
    mutationFn: async (id: number) => {
      const res = await authFetch(`/doctors/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || "Failed to delete doctor");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
      setSelected(null);
      setDeleteError(null);
    },
    onError: (err: Error) => setDeleteError(err.message),
  });

  const confirmDelete = (doc: Doctor) => {
    if (window.confirm(`Delete ${doc.name}? This cannot be undone.`)) deleteDoctor.mutate(doc.id);
  };

  const q = search.toLowerCase().trim();
  const rows = doctors.filter((d) => !q || d.name.toLowerCase().includes(q) || d.specialty.toLowerCase().includes(q));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Doctors</h2>
          <p className="mt-1 text-sm text-slate-500">{doctors.length} registered doctor{doctors.length === 1 ? "" : "s"}</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search doctors" className="input pl-10" />
        </div>
      </div>

      <DoctorInsights />

      {deleteError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{deleteError}</div>
      )}

      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="space-y-3 p-6">{[0, 1, 2].map((i) => <div key={i} className="h-12 animate-pulse rounded-xl bg-slate-100" />)}</div>
        ) : isError ? (
          <p className="p-10 text-center text-sm text-red-600">Couldn&apos;t load doctors.</p>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"><Stethoscope size={24} /></span>
            <p className="mt-4 font-semibold text-slate-900">{doctors.length === 0 ? "No doctors yet" : "No matches"}</p>
            <p className="mt-1 text-sm text-slate-500">{doctors.length === 0 ? "Add your first doctor to get started." : "Try another name or specialty."}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">Doctor</th>
                  <th className="px-6 py-3">Experience</th>
                  <th className="px-6 py-3">Joined</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((doc) => (
                  <tr key={doc.id} className="cursor-pointer transition hover:bg-slate-50/70" onClick={() => setSelected(doc)}>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar doctor={doc} />
                        <div>
                          <p className="font-medium text-slate-900">{doc.name}</p>
                          <p className="text-xs text-slate-500">{doc.specialty}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-slate-600">{doc.experience != null ? `${doc.experience} years` : "—"}</td>
                    <td className="px-6 py-3.5 text-slate-600">{doc.dateJoined ? new Date(doc.dateJoined).toLocaleDateString() : "—"}</td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        title="Delete doctor"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                        onClick={(e) => {
                          e.stopPropagation();
                          confirmDelete(doc);
                        }}
                      >
                        <Trash2 size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm" onClick={() => setSelected(null)}>
          <div className="card relative w-full max-w-md overflow-hidden shadow-lift" onClick={(e) => e.stopPropagation()}>
            <div className="h-20 bg-gradient-to-r from-brand-500 to-sky-500" />
            <button className="absolute right-3 top-3 rounded-full bg-white/80 p-1.5 text-slate-600 hover:bg-white" onClick={() => setSelected(null)}>
              <X size={18} />
            </button>
            <div className="-mt-10 px-6 pb-6">
              <div className="rounded-full bg-white p-1 shadow-soft w-fit">
                <Avatar doctor={selected} size="h-20 w-20 text-2xl" />
              </div>
              <h3 className="mt-3 text-xl font-bold">{selected.name}</h3>
              <span className="badge mt-1 bg-brand-50 text-brand-700">{selected.specialty}</span>

              <dl className="mt-5 grid grid-cols-3 gap-3 text-center">
                {[
                  { icon: Award, label: "Experience", value: selected.experience != null ? `${selected.experience} yrs` : "—" },
                  { icon: GraduationCap, label: "Education", value: selected.education || "—" },
                  { icon: CalendarDays, label: "Joined", value: selected.dateJoined ? new Date(selected.dateJoined).toLocaleDateString() : "—" },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="rounded-xl bg-slate-50 p-3">
                    <Icon size={16} className="mx-auto text-brand-600" />
                    <dd className="mt-1.5 truncate text-sm font-semibold text-slate-900" title={value}>{value}</dd>
                    <dt className="text-[11px] text-slate-500">{label}</dt>
                  </div>
                ))}
              </dl>

              {selected.bio && <p className="mt-5 text-sm leading-relaxed text-slate-600">{selected.bio}</p>}

              <div className="mt-6 flex justify-end">
                <button onClick={() => confirmDelete(selected)} className="btn-ghost text-red-600 hover:bg-red-50 hover:text-red-700">
                  <Trash2 size={16} /> Delete doctor
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
