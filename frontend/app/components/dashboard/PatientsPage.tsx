"use client";

import { useActionState, useRef, useState } from "react";
import {
  User,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Phone,
  HeartPulse,
  ShieldCheck,
  CalendarDays,
  FileText,
} from "lucide-react";
import { authFetch } from "../../lib/auth";

type FormState = {
  success: boolean;
  message: string;
  errors?: Record<string, string>;
};

const initialState: FormState = {
  success: false,
  message: "",
  errors: {},
};

async function createPatient(
  _previousState: FormState,
  formData: FormData
): Promise<FormState> {
  const getString = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value.trim() : "";
  };

  const errors: Record<string, string> = {};

  if (!getString("fullName")) errors.fullName = "Full name is required.";
  if (!getString("mobileNumber")) errors.mobileNumber = "Mobile number is required.";
  if (!getString("gender")) errors.gender = "Gender is required.";
  if (formData.get("consent") !== "on") errors.consent = "Patient consent is required.";
  if (formData.get("privacyAgreement") !== "on") errors.privacyAgreement = "Privacy agreement is required.";

  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      message: "Please fix the highlighted fields.",
      errors,
    };
  }

  // Omit empty files AND empty string values before sending to backend
  const payloadData = new FormData();
  for (const [key, value] of formData.entries()) {
    if (value instanceof File) {
      if (value.size === 0) continue; // Skip empty files
      payloadData.append(key, value);
    } else if (typeof value === "string") {
      const trimmed = value.trim();
      if (trimmed === "") continue; // Skip empty text inputs to prevent backend @unique constraints on ""
      payloadData.append(key, trimmed);
    }
  }

  try {
    const response = await authFetch("/patients",
      {
        method: "POST",
        body: payloadData,
      }
    );

    const resData = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        success: false,
        message: Array.isArray(resData?.message)
          ? resData.message.join(", ")
          : resData?.message || "Failed to create patient.",
        errors: {},
      };
    }

    return {
      success: true,
      message: "Patient registered successfully!",
      errors: {},
    };
  } catch (error) {
    console.error("Create patient error:", error);
    return {
      success: false,
      message: "Server unreachable. Please check backend execution.",
      errors: {},
    };
  }
}

export default function PatientsPage() {
  const [state, formAction, isPending] = useActionState(
    createPatient,
    initialState
  );

  const formRef = useRef<HTMLFormElement>(null);

  const [clientErrors, setClientErrors] = useState<
    Record<string, string>
  >({});

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    const form = event.currentTarget;
    const formData = new FormData(form);

    const fullName = String(formData.get("fullName") || "").trim();
    const mobileNumber = String(
      formData.get("mobileNumber") || ""
    ).trim();
    const gender = String(formData.get("gender") || "").trim();

    const errors: Record<string, string> = {};

    if (!fullName) {
      errors.fullName = "Full name is required.";
    }

    if (!mobileNumber) {
      errors.mobileNumber = "Mobile number is required.";
    }

    if (!gender) {
      errors.gender = "Gender is required.";
    }

    if (formData.get("consent") !== "on") {
      errors.consent = "Patient consent is required.";
    }

    if (formData.get("privacyAgreement") !== "on") {
      errors.privacyAgreement = "Privacy agreement is required.";
    }

    setClientErrors(errors);

    if (Object.keys(errors).length > 0) {
      event.preventDefault();
    }
  };

  const handleReset = () => {
    formRef.current?.reset();
    setClientErrors({});
  };

  const errors = {
    ...clientErrors,
    ...state.errors,
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Register a patient</h2>
          <p className="mt-1 text-sm text-slate-500">Fields marked * are required. Files can be JPG, PNG, WebP or PDF up to 5 MB.</p>
        </div>
      </div>

      <div>
        {/* Global message */}
        {state.message && (
          <div
            className={`mb-6 flex items-start gap-3 rounded-xl border p-4 ${
              state.success
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            {state.success ? (
              <CheckCircle2 size={20} />
            ) : (
              <AlertCircle size={20} />
            )}

            <p className="font-medium">{state.message}</p>
          </div>
        )}

        <form
          ref={formRef}
          action={formAction}
          onSubmit={handleSubmit}
        >
          <div className="space-y-6">

            {/* PATIENT INFORMATION */}
            <section className="rounded-[1.75rem] bg-white ring-1 ring-slate-900/5">
              <SectionHeader
                icon={<User size={19} />}
                title="Patient Information"
                description="Basic information about the patient."
              />

              <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
                <InputField
                  label="Full Name"
                  name="fullName"
                  placeholder="Enter patient's full name"
                  required
                  error={errors.fullName}
                />

                <InputField
                  label="Father / Husband Name"
                  name="fatherOrHusband"
                  placeholder="Enter father or husband name"
                />

                <InputField
                  label="Date of Birth"
                  name="dateOfBirth"
                  type="date"
                  error={errors.dateOfBirth}
                />

                <InputField
                  label="Age"
                  name="age"
                  type="number"
                  min="0"
                  max="150"
                  placeholder="Enter age"
                />

                <SelectField
                  label="Gender"
                  name="gender"
                  required
                  error={errors.gender}
                  options={[
                    ["", "Select Gender"],
                    ["Male", "Male"],
                    ["Female", "Female"],
                    ["Other", "Other"],
                  ]}
                />

                <InputField
                  label="CNIC"
                  name="cnic"
                  placeholder="42101-1234567-1"
                />

                <SelectField
                  label="Blood Group"
                  name="bloodGroup"
                  options={[
                    ["", "Select Blood Group"],
                    ["A+", "A+"],
                    ["A-", "A-"],
                    ["B+", "B+"],
                    ["B-", "B-"],
                    ["AB+", "AB+"],
                    ["AB-", "AB-"],
                    ["O+", "O+"],
                    ["O-", "O-"],
                  ]}
                />

                <SelectField
                  label="Marital Status"
                  name="maritalStatus"
                  options={[
                    ["", "Select Marital Status"],
                    ["Single", "Single"],
                    ["Married", "Married"],
                    ["Divorced", "Divorced"],
                    ["Widowed", "Widowed"],
                  ]}
                />

                <FileField
                  label="Profile Photo"
                  name="profilePhoto"
                  accept="image/*"
                />
              </div>
            </section>

            {/* CONTACT INFORMATION */}
            <section className="rounded-[1.75rem] bg-white ring-1 ring-slate-900/5">
              <SectionHeader
                icon={<Phone size={19} />}
                title="Contact Information"
                description="Patient contact and emergency contact details."
              />

              <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
                <InputField
                  label="Mobile Number"
                  name="mobileNumber"
                  type="tel"
                  placeholder="+92 300 1234567"
                  required
                  error={errors.mobileNumber}
                />

                <InputField
                  label="Alternate Number"
                  name="alternateNumber"
                  type="tel"
                  placeholder="+92 300 1234567"
                />

                <InputField
                  label="Email"
                  name="email"
                  type="email"
                  placeholder="patient@example.com"
                />

                <InputField
                  label="City"
                  name="city"
                  placeholder="Enter city"
                />

                <InputField
                  label="State / Province"
                  name="state"
                  placeholder="Enter state or province"
                />

                <InputField
                  label="Country"
                  name="country"
                  placeholder="Pakistan"
                  defaultValue="Pakistan"
                />

                <div className="md:col-span-2">
                  <TextareaField
                    label="Address"
                    name="address"
                    placeholder="Enter complete address"
                    rows={3}
                  />
                </div>

                <InputField
                  label="Emergency Contact Name"
                  name="emergencyContact"
                  placeholder="Enter emergency contact name"
                />

                <InputField
                  label="Emergency Contact Number"
                  name="emergencyContactNo"
                  type="tel"
                  placeholder="+92 300 1234567"
                />

                <InputField
                  label="Emergency Contact Relation"
                  name="emergencyRelation"
                  placeholder="e.g. Father, Mother, Spouse"
                />
              </div>
            </section>

            {/* MEDICAL INFORMATION */}
            <section className="rounded-[1.75rem] bg-white ring-1 ring-slate-900/5">
              <SectionHeader
                icon={<HeartPulse size={19} />}
                title="Medical Information"
                description="Patient symptoms, history and medical information."
              />

              <div className="space-y-5 p-6">
                <TextareaField
                  label="Chief Complaint"
                  name="chiefComplaint"
                  placeholder="What is the main reason for today's visit?"
                  rows={3}
                />

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <TextareaField
                    label="Current Symptoms"
                    name="currentSymptoms"
                    placeholder="Describe current symptoms"
                    rows={4}
                  />

                  <InputField
                    label="Symptoms Since"
                    name="symptomsSince"
                    type="date"
                  />
                </div>

                <TextareaField
                  label="Medical History"
                  name="medicalHistory"
                  placeholder="Previous illnesses, conditions, hospitalizations..."
                  rows={4}
                />

                <TextareaField
                  label="Previous Surgeries"
                  name="previousSurgeries"
                  placeholder="List previous surgeries and approximate dates"
                  rows={3}
                />

                <TextareaField
                  label="Current Medications"
                  name="currentMedications"
                  placeholder="List current medications and dosages"
                  rows={3}
                />

                <TextareaField
                  label="Allergies"
                  name="allergies"
                  placeholder="Drug, food or other allergies"
                  rows={3}
                />

                <TextareaField
                  label="Chronic Conditions"
                  name="chronicConditions"
                  placeholder="Diabetes, hypertension, asthma, etc."
                  rows={3}
                />

                <TextareaField
                  label="Family History"
                  name="familyHistory"
                  placeholder="Relevant family medical history"
                  rows={3}
                />
              </div>
            </section>

            {/* INSURANCE & BILLING */}
            <section className="rounded-[1.75rem] bg-white ring-1 ring-slate-900/5">
              <SectionHeader
                icon={<ShieldCheck size={19} />}
                title="Insurance & Billing"
                description="Insurance and payment information."
              />

              <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
                <InputField
                  label="Insurance Provider"
                  name="insuranceProvider"
                  placeholder="e.g. Jubilee, EFU, State Life"
                />

                <InputField
                  label="Policy Number"
                  name="policyNumber"
                  placeholder="Enter policy number"
                />

                <SelectField
                  label="Insurance Type"
                  name="insuranceType"
                  options={[
                    ["", "Select Insurance Type"],
                    ["Health Insurance", "Health Insurance"],
                    ["Corporate", "Corporate"],
                    ["Government", "Government"],
                    ["Private", "Private"],
                    ["Other", "Other"],
                  ]}
                />

                <SelectField
                  label="Payment Method"
                  name="paymentMethod"
                  options={[
                    ["", "Select Payment Method"],
                    ["Cash", "Cash"],
                    ["Card", "Card"],
                    ["Bank Transfer", "Bank Transfer"],
                    ["Insurance", "Insurance"],
                    ["Other", "Other"],
                  ]}
                />

                <div className="md:col-span-2">
                  <TextareaField
                    label="Billing Address"
                    name="billingAddress"
                    placeholder="Enter billing address"
                    rows={3}
                  />
                </div>
              </div>
            </section>

            {/* APPOINTMENT INFORMATION */}
            <section className="rounded-[1.75rem] bg-white ring-1 ring-slate-900/5">
              <SectionHeader
                icon={<CalendarDays size={19} />}
                title="Appointment Information"
                description="Information about the patient's visit."
              />

              <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
                <InputField
                  label="Appointment Date & Time"
                  name="appointmentDate"
                  type="datetime-local"
                />

                <InputField
                  label="Department"
                  name="department"
                  placeholder="e.g. Cardiology"
                />

                <SelectField
                  label="Visit Type"
                  name="visitType"
                  options={[
                    ["", "Select Visit Type"],
                    ["New", "New"],
                    ["Follow-up", "Follow-up"],
                    ["Emergency", "Emergency"],
                  ]}
                />

                <InputField
                  label="Referral Source"
                  name="referralSource"
                  placeholder="e.g. Doctor, Friend, Google"
                />
              </div>
            </section>

            {/* DOCUMENTS & UPLOADS */}
            <section className="rounded-[1.75rem] bg-white ring-1 ring-slate-900/5">
              <SectionHeader
                icon={<FileText size={19} />}
                title="Documents & File Uploads"
                description="Upload patient documents, medical reports, and images."
              />

              <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
                <FileField
                  label="CNIC Copy"
                  name="cnicCopy"
                  accept="image/*,.pdf"
                />

                <FileField
                  label="Medical Reports"
                  name="medicalReports"
                  accept="image/*,.pdf"
                  multiple
                />

                <FileField
                  label="Prescription"
                  name="prescription"
                  accept="image/*,.pdf"
                  multiple
                />

                <FileField
                  label="Lab Reports"
                  name="labReports"
                  accept="image/*,.pdf"
                  multiple
                />

                <FileField
                  label="Insurance Card"
                  name="insuranceCard"
                  accept="image/*,.pdf"
                />
              </div>
            </section>

            {/* CONSENT */}
            <section className="rounded-[1.75rem] bg-white ring-1 ring-slate-900/5">
              <SectionHeader
                icon={<ShieldCheck size={19} />}
                title="Consent & Privacy"
                description="Patient consent and privacy agreement."
              />

              <div className="space-y-5 p-6">
                <label className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    name="consent"
                    className={`mt-1 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 ${
                      errors.consent ? "border-red-500" : ""
                    }`}
                  />

                  <div>
                    <p className="text-sm font-medium text-slate-700">
                      Patient Consent{" "}
                      <span className="text-red-500">*</span>
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      I confirm that the patient has provided consent for
                      registration and treatment.
                    </p>

                    {errors.consent && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-red-600">
                        <AlertCircle size={13} />
                        {errors.consent}
                      </p>
                    )}
                  </div>
                </label>

                <label className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    name="privacyAgreement"
                    className={`mt-1 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 ${
                      errors.privacyAgreement ? "border-red-500" : ""
                    }`}
                  />

                  <div>
                    <p className="text-sm font-medium text-slate-700">
                      Privacy Agreement{" "}
                      <span className="text-red-500">*</span>
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      I acknowledge that the patient&apos;s information will be
                      stored and processed according to the clinic&apos;s privacy
                      policy.
                    </p>

                    {errors.privacyAgreement && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-red-600">
                        <AlertCircle size={13} />
                        {errors.privacyAgreement}
                      </p>
                    )}
                  </div>
                </label>

                <InputField
                  label="Guardian Signature"
                  name="guardianSignature"
                  placeholder="Guardian name / signature reference"
                />
              </div>
            </section>

            {/* ACTIONS */}
            <div className="flex justify-end gap-3 rounded-[1.75rem] bg-white ring-1 ring-slate-900/5 p-5 shadow-sm">
              <button
                type="button"
                onClick={handleReset}
                disabled={isPending}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <RotateCcw size={16} />
                Reset
              </button>

              <button
                type="submit"
                disabled={isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPending ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Registering...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={17} />
                    Register Patient
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

/* REUSABLE COMPONENTS */

function SectionHeader({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-slate-100 px-6 py-5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
        {icon}
      </div>

      <div>
        <h2 className="font-semibold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
    </div>
  );
}

function InputField({
  label,
  name,
  type = "text",
  placeholder,
  required = false,
  error,
  min,
  max,
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  error?: string;
  min?: string;
  max?: string;
  defaultValue?: string;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1.5 block text-sm font-medium text-slate-700"
      >
        {label}{" "}
        {required && <span className="text-red-500">*</span>}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        min={min}
        max={max}
        defaultValue={defaultValue}
        className={`h-11 w-full rounded-lg border px-3 text-sm outline-none transition ${
          error
            ? "border-red-500 bg-red-50/30 focus:border-red-500 focus:ring-2 focus:ring-red-500/10"
            : "border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
        }`}
      />

      {error && (
        <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
          <AlertCircle size={13} />
          {error}
        </p>
      )}
    </div>
  );
}

function TextareaField({
  label,
  name,
  placeholder,
  rows = 3,
  error,
}: {
  label: string;
  name: string;
  placeholder?: string;
  rows?: number;
  error?: string;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1.5 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      <textarea
        id={name}
        name={name}
        rows={rows}
        placeholder={placeholder}
        className={`w-full resize-y rounded-lg border px-3 py-2.5 text-sm outline-none transition ${
          error
            ? "border-red-500 bg-red-50/30 focus:border-red-500 focus:ring-2 focus:ring-red-500/10"
            : "border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
        }`}
      />

      {error && (
        <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
          <AlertCircle size={13} />
          {error}
        </p>
      )}
    </div>
  );
}

function SelectField({
  label,
  name,
  options,
  required = false,
  error,
}: {
  label: string;
  name: string;
  options: [string, string][];
  required?: boolean;
  error?: string;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1.5 block text-sm font-medium text-slate-700"
      >
        {label}{" "}
        {required && <span className="text-red-500">*</span>}
      </label>

      <select
        id={name}
        name={name}
        className={`h-11 w-full rounded-lg border bg-white px-3 text-sm outline-none transition ${
          error
            ? "border-red-500 bg-red-50/30 focus:border-red-500 focus:ring-2 focus:ring-red-500/10"
            : "border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
        }`}
      >
        {options.map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>

      {error && (
        <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
          <AlertCircle size={13} />
          {error}
        </p>
      )}
    </div>
  );
}

function FileField({
  label,
  name,
  multiple = false,
  accept,
}: {
  label: string;
  name: string;
  multiple?: boolean;
  accept?: string;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1.5 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      <input
        id={name}
        name={name}
        type="file"
        accept={accept}
        multiple={multiple}
        className="block w-full cursor-pointer rounded-lg border border-slate-300 bg-white text-sm text-slate-600 file:mr-4 file:border-0 file:border-r file:border-slate-300 file:bg-slate-50 file:px-4 file:py-2.5 file:text-sm file:font-medium file:text-slate-700 hover:file:bg-slate-100"
      />
    </div>
  );
}