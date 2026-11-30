"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { CheckCircle2, ImagePlus, Plus, X } from "lucide-react";
import { authFetch } from "../../lib/auth";

export default function DoctorsPage() {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>("");
  const [specialtiesList, setSpecialtiesList] = useState<string[]>([
    "Cardiologist",
    "Dermatologist",
    "Neurologist",
    "Orthopedic",
    "Pediatrician",
  ]);
  const [isAddingSpecialty, setIsAddingSpecialty] = useState(false);
  const [newSpecialtyName, setNewSpecialtyName] = useState("");

  const addDoctor = useMutation({
    mutationFn: async (doctor: FormData) => {
      const res = await authFetch("/doctors", { method: "POST", body: doctor });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        const msg = Array.isArray(data?.message) ? data.message.join(", ") : data?.message;
        throw new Error(msg || "Failed to add doctor");
      }
      return res.json();
    },
    onSuccess: () => {
      setMessage({ ok: true, text: "Doctor added successfully." });
      setSelectedSpecialty("");
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
    },
    onError: (err: Error) => setMessage({ ok: false, text: err.message }),
  });

  const handleAddNewSpecialty = () => {
    const trimmed = newSpecialtyName.trim();
    if (trimmed && !specialtiesList.includes(trimmed)) {
      setSpecialtiesList((prev) => [...prev, trimmed]);
      setSelectedSpecialty(trimmed);
    }
    setIsAddingSpecialty(false);
    setNewSpecialtyName("");
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Add a doctor</h2>
        <p className="mt-1 text-sm text-slate-500">New doctors appear on the public Doctors page straight away.</p>
      </div>

      {message && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
            message.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {message.ok && <CheckCircle2 size={18} />}
          {message.text}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const formData = new FormData(form);
          formData.set("specialty", selectedSpecialty);
          addDoctor.mutate(formData);
          form.reset();
          setSelectedSpecialty("");
        }}
        className="card space-y-6 p-6 sm:p-8"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="doc-name">Full name <span className="text-red-500">*</span></label>
            <input id="doc-name" name="name" placeholder="Dr. Ayesha Khan" className="input" required />
          </div>

          <div>
            <label className="label" htmlFor="doc-specialty">Specialty <span className="text-red-500">*</span></label>
            <div className="flex gap-2">
              <select
                id="doc-specialty"
                name="specialty"
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                className="input"
                required
              >
                <option value="">Select specialty</option>
                {specialtiesList.map((spec) => (
                  <option key={spec} value={spec}>{spec}</option>
                ))}
              </select>
              <button type="button" onClick={() => setIsAddingSpecialty(true)} className="btn-secondary px-3" title="Add a new specialty">
                <Plus size={18} />
              </button>
            </div>
          </div>

          <div>
            <label className="label" htmlFor="doc-education">Education</label>
            <input id="doc-education" name="education" placeholder="MBBS, FCPS" className="input" />
          </div>

          <div>
            <label className="label" htmlFor="doc-experience">Years of experience</label>
            <input id="doc-experience" name="experience" type="number" min={0} max={80} placeholder="8" className="input" />
          </div>

          <div>
            <label className="label" htmlFor="doc-joined">Joined on</label>
            <input id="doc-joined" type="date" name="dateJoined" className="input" />
          </div>

          <div>
            <label className="label" htmlFor="doc-image">Profile photo</label>
            <input id="doc-image" type="file" name="image" accept="image/png,image/jpeg,image/webp" className="input" />
            <p className="mt-1.5 flex items-center gap-1 text-xs text-slate-400"><ImagePlus size={13} /> JPG, PNG or WebP, up to 5 MB</p>
          </div>
        </div>

        <div>
          <label className="label" htmlFor="doc-bio">Short bio</label>
          <textarea id="doc-bio" name="bio" placeholder="A sentence or two patients will see on the website." className="input" rows={3} />
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-6">
          <button type="submit" disabled={addDoctor.isPending} className="btn-primary min-w-40">
            {addDoctor.isPending ? "Saving…" : "Add doctor"}
          </button>
        </div>
      </form>

      {isAddingSpecialty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="card relative w-full max-w-sm p-6 shadow-lift">
            <button type="button" className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600" onClick={() => setIsAddingSpecialty(false)}>
              <X size={18} />
            </button>
            <h3 className="text-lg font-semibold">New specialty</h3>
            <p className="mt-1 text-sm text-slate-500">It will be added to the specialty list.</p>
            <input
              type="text"
              placeholder="e.g. Oncologist"
              value={newSpecialtyName}
              onChange={(e) => setNewSpecialtyName(e.target.value)}
              className="input mt-4"
              autoFocus
            />
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setIsAddingSpecialty(false)} className="btn-ghost">Cancel</button>
              <button type="button" disabled={!newSpecialtyName.trim()} onClick={handleAddNewSpecialty} className="btn-primary">Add</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
