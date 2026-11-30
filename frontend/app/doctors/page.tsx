"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Stethoscope } from "lucide-react";
import DoctorCard, { Doctor } from "../components/DoctorCard";
import { API_URL } from "../lib/auth";

export default function DoctorsPage() {
  const [search, setSearch] = useState("");
  const [specialty, setSpecialty] = useState("All");

  const { data: doctors = [], isLoading, isError } = useQuery<Doctor[]>({
    queryKey: ["public-doctors"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/doctors`);
      if (!res.ok) throw new Error("Failed to load doctors");
      return res.json();
    },
  });

  const specialties = useMemo(
    () => ["All", ...Array.from(new Set(doctors.map((d) => d.specialty))).sort()],
    [doctors],
  );

  const filtered = doctors.filter((d) => {
    const q = search.toLowerCase().trim();
    const matchesSearch = !q || d.name.toLowerCase().includes(q) || d.specialty.toLowerCase().includes(q);
    return matchesSearch && (specialty === "All" || d.specialty === specialty);
  });

  return (
    <div className="container-page py-14 md:py-20">
      <div className="max-w-2xl">
        <p className="eyebrow">Our doctors</p>
        <h1 className="section-title mt-3">Find the <span className="accent">right specialist</span></h1>
        <p className="mt-3 text-slate-600">Experienced doctors across every department, ready to help.</p>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or specialty" className="input pl-10" />
        </div>
        <div className="flex flex-wrap gap-2">
          {specialties.map((s) => (
            <button
              key={s}
              onClick={() => setSpecialty(s)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                specialty === s ? "bg-ink text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10">
        {isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card h-80 animate-pulse bg-slate-100/70" />
            ))}
          </div>
        ) : isError ? (
          <div className="card p-10 text-center text-slate-500">We couldn&apos;t load the doctor list right now. Please try again later.</div>
        ) : filtered.length === 0 ? (
          <div className="card flex flex-col items-center p-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"><Stethoscope size={24} /></span>
            <h3 className="mt-4 font-semibold">{doctors.length === 0 ? "No doctors listed yet" : "No doctors match your search"}</h3>
            <p className="mt-1 text-sm text-slate-500">
              {doctors.length === 0 ? "Doctors added by the clinic will appear here." : "Try a different name or specialty."}
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((doc) => (
              <DoctorCard key={doc.id} doctor={doc} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
