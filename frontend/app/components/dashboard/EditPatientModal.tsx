"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Save, X } from "lucide-react";
import { authFetch } from "../../lib/auth";

type FieldType = "text" | "email" | "tel" | "number" | "date" | "select" | "textarea" | "checkbox";
type Field = {
  name: string;
  label: string;
  type?: FieldType;
  options?: string[];
  suggestions?: string[];
  required?: boolean;
  full?: boolean;
  placeholder?: string;
};

const sections: { title: string; fields: Field[] }[] = [
  {
    title: "Basic information",
    fields: [
      { name: "fullName", label: "Full name", required: true },
      { name: "fatherOrHusband", label: "Father / husband name" },
      { name: "gender", label: "Gender", type: "select", options: ["Male", "Female", "Other"], required: true },
      { name: "dateOfBirth", label: "Date of birth", type: "date" },
      { name: "age", label: "Age", type: "number" },
      { name: "cnic", label: "CNIC", placeholder: "42101-1234567-1" },
      { name: "bloodGroup", label: "Blood group", type: "select", options: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] },
      { name: "maritalStatus", label: "Marital status", type: "select", options: ["Single", "Married", "Divorced", "Widowed"] },
    ],
  },
  {
    title: "Contact",
    fields: [
      { name: "mobileNumber", label: "Mobile number", type: "tel", required: true },
      { name: "alternateNumber", label: "Alternate number", type: "tel" },
      { name: "email", label: "Email", type: "email", full: true },
      { name: "address", label: "Address", full: true },
      { name: "city", label: "City" },
      { name: "state", label: "Province / state" },
      { name: "country", label: "Country" },
    ],
  },
  {
    title: "Emergency contact",
    fields: [
      { name: "emergencyContact", label: "Name" },
      { name: "emergencyContactNo", label: "Number", type: "tel" },
      { name: "emergencyRelation", label: "Relation", suggestions: ["Spouse", "Father", "Mother", "Son", "Daughter", "Brother", "Sister", "Friend"] },
    ],
  },
  {
    title: "Visit",
    fields: [
      {
        name: "department",
        label: "Department",
        suggestions: ["General Medicine", "Cardiology", "Pediatrics", "Neurology", "Orthopedics", "Dermatology", "Gynecology", "ENT", "Ophthalmology", "Psychiatry", "Endocrinology", "Pulmonology", "Gastroenterology"],
      },
      { name: "visitType", label: "Visit type", type: "select", options: ["New", "Follow-up", "Emergency"] },
      { name: "referralSource", label: "Referral source" },
      { name: "appointmentDate", label: "Appointment date", type: "date" },
      { name: "chiefComplaint", label: "Chief complaint", full: true },
    ],
  },
  {
    title: "Medical information",
    fields: [
      { name: "currentSymptoms", label: "Current symptoms", type: "textarea", full: true },
      { name: "symptomsSince", label: "Symptoms since", type: "date" },
      { name: "allergies", label: "Allergies", placeholder: "e.g. Penicillin, or None known" },
      { name: "medicalHistory", label: "Medical history", type: "textarea" },
      { name: "chronicConditions", label: "Chronic conditions", type: "textarea" },
      { name: "currentMedications", label: "Current medications", type: "textarea" },
      { name: "previousSurgeries", label: "Previous surgeries", type: "textarea" },
      { name: "familyHistory", label: "Family history", type: "textarea", full: true },
    ],
  },
  {
    title: "Insurance & billing",
    fields: [
      { name: "insuranceProvider", label: "Insurance provider" },
      { name: "policyNumber", label: "Policy number" },
      { name: "insuranceType", label: "Insurance type", type: "select", options: ["Health Insurance", "Corporate", "Government", "Private", "Other"] },
      { name: "paymentMethod", label: "Payment method", type: "select", options: ["Cash", "Card", "Bank Transfer", "Insurance", "Other"] },
      { name: "billingAddress", label: "Billing address", full: true },
    ],
  },
  {
    title: "Consent",
    fields: [
      { name: "consent", label: "Patient has given consent to treatment", type: "checkbox", full: true },
      { name: "privacyAgreement", label: "Patient has accepted the privacy agreement", type: "checkbox", full: true },
      { name: "consentDate", label: "Consent date", type: "date" },
      { name: "guardianSignature", label: "Parent / guardian (for minors)" },
    ],
  },
];

const allFields = sections.flatMap((s) => s.fields);

function toInputValue(f: Field, v: unknown): string | boolean {
  if (f.type === "checkbox") return !!v;
  if (v === null || v === undefined) return "";
  if (f.type === "date") return String(v).slice(0, 10);
  return String(v);
}

type Props<T> = {
  patient: T & { id: number; fullName: string };
  onClose: () => void;
  onSaved: (updated: T) => void;
};

export default function EditPatientModal<T extends object>({ patient, onClose, onSaved }: Props<T>) {
  const initial = useMemo(
    () => Object.fromEntries(allFields.map((f) => [f.name, toInputValue(f, (patient as Record<string, unknown>)[f.name])])),
    [patient],
  );
  const [values, setValues] = useState<Record<string, string | boolean>>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const changed = allFields.filter((f) => values[f.name] !== initial[f.name]);

  const set = (name: string, v: string | boolean) => setValues((prev) => ({ ...prev, [name]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (changed.length === 0) {
      onClose();
      return;
    }
    setSaving(true);
    setError(null);

    // Send only what changed. An emptied field is sent as "" so the server clears it.
    const body = Object.fromEntries(
      changed.map((f) => {
        const v = values[f.name];
        return [f.name, typeof v === "string" ? v.trim() : v];
      }),
    );

    try {
      const res = await authFetch(`/patients/${patient.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const msg = Array.isArray(data?.message) ? data.message.join(". ") : data?.message;
        throw new Error(msg || "Couldn't save the changes.");
      }
      onSaved(data as T);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save the changes.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form onSubmit={save} className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-lift">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold">Edit patient</h2>
            <p className="text-sm text-slate-500">
              {patient.fullName} · Patient #{patient.id}
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-ink" aria-label="Close">
            <X size={19} />
          </button>
        </div>

        <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {sections.map((section) => (
            <fieldset key={section.title}>
              <legend className="mb-3 text-sm font-semibold text-ink">{section.title}</legend>
              <div className="grid gap-4 rounded-2xl bg-slate-50/70 p-4 ring-1 ring-slate-100 sm:grid-cols-2">
                {section.fields.map((f) => {
                  const id = `edit-${f.name}`;
                  const isChanged = values[f.name] !== initial[f.name];
                  const wrap = f.full ? "sm:col-span-2" : "";

                  if (f.type === "checkbox") {
                    return (
                      <label key={f.name} htmlFor={id} className={`flex items-center gap-3 text-sm text-slate-700 ${wrap}`}>
                        <input id={id} type="checkbox" checked={!!values[f.name]} onChange={(e) => set(f.name, e.target.checked)} className="h-4 w-4 rounded border-slate-300 accent-brand-600" />
                        {f.label}
                        {isChanged && <span className="text-xs font-semibold text-amber-600">edited</span>}
                      </label>
                    );
                  }

                  const common = {
                    id,
                    value: values[f.name] as string,
                    required: f.required,
                    placeholder: f.placeholder,
                    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => set(f.name, e.target.value),
                    className: `input bg-white ${isChanged ? "border-amber-300 ring-2 ring-amber-100" : ""}`,
                  };

                  return (
                    <div key={f.name} className={wrap}>
                      <label className="label flex items-center gap-2" htmlFor={id}>
                        {f.label}
                        {f.required && <span className="text-red-500">*</span>}
                        {isChanged && <span className="text-xs font-semibold text-amber-600">edited</span>}
                      </label>
                      {f.type === "select" ? (
                        <select {...common}>
                          <option value="">{f.required ? "Choose…" : "—"}</option>
                          {[...(f.options ?? []), ...(values[f.name] && !f.options?.includes(values[f.name] as string) ? [values[f.name] as string] : [])].map((o) => (
                            <option key={o} value={o}>{o}</option>
                          ))}
                        </select>
                      ) : f.type === "textarea" ? (
                        <textarea {...common} rows={2} />
                      ) : (
                        <>
                          <input {...common} type={f.type ?? "text"} min={f.type === "number" ? 0 : undefined} list={f.suggestions ? `${id}-list` : undefined} />
                          {f.suggestions && (
                            <datalist id={`${id}-list`}>
                              {f.suggestions.map((s) => <option key={s} value={s} />)}
                            </datalist>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </fieldset>
          ))}

          <p className="text-xs text-slate-400">Uploaded documents and the profile photo can&apos;t be changed here.</p>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-6 py-4">
          <p className="text-sm text-slate-500">
            {changed.length === 0 ? "No changes yet" : `${changed.length} field${changed.length === 1 ? "" : "s"} changed`}
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
            <button type="submit" disabled={saving || changed.length === 0} className="btn-primary min-w-36">
              <Save size={16} /> {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
