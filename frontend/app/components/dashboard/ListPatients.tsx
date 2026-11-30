"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  User,
  Phone,
  CalendarDays,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Users,
  X,
  AlertTriangle,
  FileText,
} from "lucide-react";
import { authFetch } from "../../lib/auth";
import AuthImage from "../AuthImage";
import EditPatientModal from "./EditPatientModal";
import { PatientInsights } from "./PageInsights";

type Patient = {
  id: number;
  fullName: string;
  fatherOrHusband?: string | null;
  dateOfBirth?: string | null;
  age?: number | null;
  gender: string;
  cnic?: string | null;
  bloodGroup?: string | null;
  maritalStatus?: string | null;

  mobileNumber: string;
  alternateNumber?: string | null;
  email?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;

  emergencyContact?: string | null;
  emergencyContactNo?: string | null;
  emergencyRelation?: string | null;

  chiefComplaint?: string | null;
  department?: string | null;
  visitType?: string | null;
  appointmentDate?: string | null;
  referralSource?: string | null;

  currentSymptoms?: string | null;
  symptomsSince?: string | null;
  medicalHistory?: string | null;
  previousSurgeries?: string | null;
  currentMedications?: string | null;
  allergies?: string | null;
  chronicConditions?: string | null;
  familyHistory?: string | null;

  insuranceProvider?: string | null;
  policyNumber?: string | null;
  insuranceType?: string | null;
  billingAddress?: string | null;
  paymentMethod?: string | null;

  consent?: boolean;
  privacyAgreement?: boolean;
  consentDate?: string | null;
  guardianSignature?: string | null;
  createdAt?: string | null;

  profilePhoto?: string | null;
  cnicCopy?: string | null;
  insuranceCard?: string | null;
  medicalReports?: string[];
  prescription?: string[];
  labReports?: string[];
};

const hasAllergy = (a?: string | null) => !!a && !/^(none|nil|no)\b/i.test(a.trim());

const isNone = (v?: string | null) => !v || /^none\b/i.test(v.trim());

function patientDocuments(p: Patient) {
  return [
    ...(p.cnicCopy ? [{ label: "CNIC copy", path: p.cnicCopy }] : []),
    ...(p.insuranceCard ? [{ label: "Insurance card", path: p.insuranceCard }] : []),
    ...(p.medicalReports ?? []).map((path, i) => ({ label: `Medical report ${i + 1}`, path })),
    ...(p.prescription ?? []).map((path, i) => ({ label: `Prescription ${i + 1}`, path })),
    ...(p.labReports ?? []).map((path, i) => ({ label: `Lab report ${i + 1}`, path })),
  ];
}


export default function PatientsList() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [gender, setGender] = useState("");
  const [page, setPage] = useState(1);
  const [selectedPatient, setSelectedPatient] =
    useState<Patient | null>(null);

  const [deleteLoading, setDeleteLoading] = useState<number | null>(null);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);

  function handlePatientSaved(updated: Patient) {
    setPatients((current) => current.map((p) => (p.id === updated.id ? { ...p, ...updated } : p)));
    setSelectedPatient((current) => (current?.id === updated.id ? { ...current, ...updated } : current));
    setEditingPatient(null);
  }

  const pageSize = 10;

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      setLoading(true);

      const response = await authFetch("/patients");

      if (!response.ok) {
        throw new Error("Failed to fetch patients");
      }

      const data = await response.json();

      /*
       * Supports both:
       *
       * [
       *   {...}
       * ]
       *
       * and:
       *
       * {
       *   data: [...]
       * }
       */
      const patientList = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
        ? data.data
        : [];

      setPatients(patientList);
    } catch (error) {
      console.error("Fetch patients error:", error);
      setPatients([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredPatients = useMemo(() => {
    const query = search.toLowerCase().trim();

    return patients.filter((patient) => {
      const matchesSearch =
        !query ||
        patient.fullName?.toLowerCase().includes(query) ||
        patient.mobileNumber?.toLowerCase().includes(query) ||
        patient.cnic?.toLowerCase().includes(query) ||
        patient.email?.toLowerCase().includes(query);

      const matchesGender =
        !gender || patient.gender === gender;

      return matchesSearch && matchesGender;
    });
  }, [patients, search, gender]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPatients.length / pageSize)
  );

  const paginatedPatients = filteredPatients.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleGenderChange = (value: string) => {
    setGender(value);
    setPage(1);
  };

  const clearFilters = () => {
    setSearch("");
    setGender("");
    setPage(1);
  };

  const handleDelete = async (patient: Patient) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${patient.fullName}?`
    );

    if (!confirmed) return;

    try {
      setDeleteLoading(patient.id);

      const response = await authFetch(`/patients/${patient.id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete patient");
      }

      setPatients((current) =>
        current.filter((item) => item.id !== patient.id)
      );

      if (selectedPatient?.id === patient.id) {
        setSelectedPatient(null);
      }
    } catch (error) {
      console.error("Delete patient error:", error);
      alert("Failed to delete patient.");
    } finally {
      setDeleteLoading(null);
    }
  };

  const formatDate = (date?: string | null) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Patients</h2>
          <p className="mt-1 text-sm text-slate-500">Search, view and manage registered patients.</p>
        </div>
        <span className="badge bg-brand-50 px-3 py-1 text-sm text-brand-700">
          {patients.length} {patients.length === 1 ? "patient" : "patients"}
        </span>
      </div>

      <PatientInsights />

      <div>
        {/* Filters */}
        <div className="mb-6 rounded-[1.75rem] bg-white ring-1 ring-slate-900/5 p-4 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row">
            {/* Search */}
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search by name, mobile, CNIC or email..."
                className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-10 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => handleSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X size={17} />
                </button>
              )}
            </div>

            {/* Gender */}
            <select
              value={gender}
              onChange={(e) => handleGenderChange(e.target.value)}
              className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
            >
              <option value="">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>

            {(search || gender) && (
              <button
                type="button"
                onClick={clearFilters}
                className="h-11 rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-[1.75rem] bg-white ring-1 ring-slate-900/5">
          {loading ? (
            <div className="flex min-h-[400px] items-center justify-center">
              <div className="flex flex-col items-center gap-3 text-slate-500">
                <Loader2
                  size={30}
                  className="animate-spin text-brand-600"
                />

                <p className="text-sm">
                  Loading patients...
                </p>
              </div>
            </div>
          ) : paginatedPatients.length === 0 ? (
            <div className="flex min-h-[400px] flex-col items-center justify-center px-6 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <Users size={26} />
              </div>

              <h3 className="font-semibold text-slate-900">
                No patients found
              </h3>

              <p className="mt-1 max-w-sm text-sm text-slate-500">
                {search || gender
                  ? "Try changing your search or filters."
                  : "No patients have been registered yet."}
              </p>

              {(search || gender) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-4 text-sm font-medium text-brand-600 hover:text-brand-700"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full">
                  <thead className="border-b border-slate-200 bg-slate-50">
                    <tr>
                      <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Patient
                      </th>

                      <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Contact
                      </th>

                      <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Gender / Age
                      </th>

                      <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                        CNIC
                      </th>

                      <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Registered
                      </th>

                      <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {paginatedPatients.map((patient) => (
                      <tr
                        key={patient.id}
                        className="transition hover:bg-slate-50"
                      >
                        {/* Patient */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            {patient.profilePhoto ? (
                              <AuthImage
                                src={patient.profilePhoto}
                                alt={patient.fullName}
                                className="h-10 w-10 rounded-full object-cover"
                              />
                            ) : (
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                                {getInitials(patient.fullName)}
                              </div>
                            )}

                            <div className="min-w-0">
                              <p className="truncate font-medium text-slate-900">
                                {patient.fullName}
                              </p>

                              {patient.fatherOrHusband && (
                                <p className="truncate text-xs text-slate-500">
                                  {patient.fatherOrHusband}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Contact */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 text-sm text-slate-700">
                            <Phone
                              size={14}
                              className="text-slate-400"
                            />

                            {patient.mobileNumber || "—"}
                          </div>

                          {patient.email && (
                            <p className="mt-1 text-xs text-slate-500">
                              {patient.email}
                            </p>
                          )}
                        </td>

                        {/* Gender */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                patient.gender === "Male"
                                  ? "bg-brand-50 text-brand-700"
                                  : patient.gender === "Female"
                                  ? "bg-pink-50 text-pink-700"
                                  : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {patient.gender}
                            </span>

                            {patient.age !== null &&
                              patient.age !== undefined && (
                                <span className="text-sm text-slate-500">
                                  {patient.age} yrs
                                </span>
                              )}
                          </div>
                        </td>

                        {/* CNIC */}
                        <td className="px-5 py-4 text-sm text-slate-600">
                          {patient.cnic || "—"}
                        </td>

                        {/* Date */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <CalendarDays
                              size={14}
                              className="text-slate-400"
                            />

                            {formatDate(patient.dateOfBirth)}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedPatient(patient)
                              }
                              title="View patient"
                              className="rounded-lg p-2 text-slate-500 hover:bg-brand-50 hover:text-brand-600"
                            >
                              <Eye size={17} />
                            </button>

                            <button
                              type="button"
                              title="Edit patient"
                              onClick={() => setEditingPatient(patient)}
                              className="rounded-lg p-2 text-slate-500 hover:bg-amber-50 hover:text-amber-600"
                            >
                              <Pencil size={17} />
                            </button>

                            <button
                              type="button"
                              title="Delete patient"
                              disabled={deleteLoading === patient.id}
                              onClick={() => handleDelete(patient)}
                              className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                            >
                              {deleteLoading === patient.id ? (
                                <Loader2
                                  size={17}
                                  className="animate-spin"
                                />
                              ) : (
                                <Trash2 size={17} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="divide-y divide-slate-100 md:hidden">
                {paginatedPatients.map((patient) => (
                  <div
                    key={patient.id}
                    className="p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        {patient.profilePhoto ? (
                          <AuthImage
                            src={patient.profilePhoto}
                            alt={patient.fullName}
                            className="h-11 w-11 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                            {getInitials(patient.fullName)}
                          </div>
                        )}

                        <div className="min-w-0">
                          <h3 className="truncate font-semibold text-slate-900">
                            {patient.fullName}
                          </h3>

                          <p className="mt-0.5 text-xs text-slate-500">
                            {patient.gender}
                            {patient.age
                              ? ` • ${patient.age} years`
                              : ""}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setSelectedPatient(patient)
                        }
                        className="rounded-lg p-2 text-slate-500 hover:bg-brand-50 hover:text-brand-600"
                      >
                        <Eye size={18} />
                      </button>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-2 text-sm">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Phone
                          size={14}
                          className="text-slate-400"
                        />
                        {patient.mobileNumber || "—"}
                      </div>

                      {patient.cnic && (
                        <div className="text-slate-600">
                          CNIC: {patient.cnic}
                        </div>
                      )}

                      {patient.bloodGroup && (
                        <div className="text-slate-600">
                          Blood Group: {patient.bloodGroup}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingPatient(patient)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>

                      <button
                        type="button"
                        disabled={deleteLoading === patient.id}
                        onClick={() => handleDelete(patient)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600"
                      >
                        {deleteLoading === patient.id ? (
                          <Loader2
                            size={14}
                            className="animate-spin"
                          />
                        ) : (
                          <Trash2 size={14} />
                        )}
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-500">
                  Showing{" "}
                  <span className="font-medium text-slate-700">
                    {filteredPatients.length === 0
                      ? 0
                      : (page - 1) * pageSize + 1}
                  </span>{" "}
                  to{" "}
                  <span className="font-medium text-slate-700">
                    {Math.min(
                      page * pageSize,
                      filteredPatients.length
                    )}
                  </span>{" "}
                  of{" "}
                  <span className="font-medium text-slate-700">
                    {filteredPatients.length}
                  </span>{" "}
                  patients
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page === 1}
                    onClick={() =>
                      setPage((current) => Math.max(1, current - 1))
                    }
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={16} />
                    Previous
                  </button>

                  <span className="px-2 text-sm text-slate-500">
                    Page {page} of {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() =>
                      setPage((current) =>
                        Math.min(totalPages, current + 1)
                      )
                    }
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Patient Details Modal */}
      {selectedPatient && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedPatient(null);
            }
          }}
        >
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-[1.75rem] bg-white shadow-xl">
            {/* Modal Header */}
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
              <div>
                <h2 className="font-semibold text-slate-900">
                  Patient Details
                </h2>

                <p className="text-sm text-slate-500">
                  Patient #{selectedPatient.id}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPatient(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-6 p-6">
              {/* Profile */}
              <div className="flex items-center gap-4">
                {selectedPatient.profilePhoto ? (
                  <AuthImage
                    src={selectedPatient.profilePhoto}
                    alt={selectedPatient.fullName}
                    className="h-16 w-16 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-lg font-bold text-brand-700">
                    {getInitials(selectedPatient.fullName)}
                  </div>
                )}

                <div>
                  <h3 className="text-lg font-semibold text-slate-900">
                    {selectedPatient.fullName}
                  </h3>

                  {selectedPatient.fatherOrHusband && (
                    <p className="text-sm text-slate-500">
                      Father / Husband:{" "}
                      {selectedPatient.fatherOrHusband}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {selectedPatient.bloodGroup && (
                      <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
                        Blood {selectedPatient.bloodGroup}
                      </span>
                    )}
                    {!isNone(selectedPatient.chronicConditions) && (
                      <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700 ring-1 ring-violet-200">
                        {selectedPatient.chronicConditions}
                      </span>
                    )}
                    {selectedPatient.insuranceProvider && (
                      <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700 ring-1 ring-sky-200">
                        Insured
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {hasAllergy(selectedPatient.allergies) && (
                <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                  <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                  <p>
                    <span className="font-semibold">Allergy: </span>
                    {selectedPatient.allergies}
                  </p>
                </div>
              )}

              {/* Basic Information */}
              <DetailSection title="Basic Information">
                <DetailItem
                  label="Gender"
                  value={selectedPatient.gender}
                />

                <DetailItem
                  label="Age"
                  value={
                    selectedPatient.age
                      ? `${selectedPatient.age} years`
                      : "—"
                  }
                />

                <DetailItem
                  label="Date of Birth"
                  value={formatDate(selectedPatient.dateOfBirth)}
                />

                <DetailItem
                  label="CNIC"
                  value={selectedPatient.cnic}
                />

                <DetailItem
                  label="Blood Group"
                  value={selectedPatient.bloodGroup}
                />

                <DetailItem
                  label="Marital Status"
                  value={selectedPatient.maritalStatus}
                />
              </DetailSection>

              {/* Contact */}
              <DetailSection title="Contact Information">
                <DetailItem
                  label="Mobile"
                  value={selectedPatient.mobileNumber}
                />

                <DetailItem
                  label="Alternate"
                  value={selectedPatient.alternateNumber}
                />

                <DetailItem
                  label="Email"
                  value={selectedPatient.email}
                />

                <DetailItem
                  label="City"
                  value={selectedPatient.city}
                />

                <DetailItem
                  label="State"
                  value={selectedPatient.state}
                />

                <DetailItem
                  label="Country"
                  value={selectedPatient.country}
                />

                <DetailItem
                  label="Address"
                  value={selectedPatient.address}
                  fullWidth
                />
              </DetailSection>

              {/* Emergency */}
              <DetailSection title="Emergency Contact">
                <DetailItem
                  label="Name"
                  value={selectedPatient.emergencyContact}
                />

                <DetailItem
                  label="Number"
                  value={selectedPatient.emergencyContactNo}
                />

                <DetailItem
                  label="Relation"
                  value={selectedPatient.emergencyRelation}
                />
              </DetailSection>

              {/* Appointment */}
              <DetailSection title="Appointment">
                <DetailItem
                  label="Department"
                  value={selectedPatient.department}
                />

                <DetailItem
                  label="Visit Type"
                  value={selectedPatient.visitType}
                />

                <DetailItem
                  label="Appointment"
                  value={formatDate(
                    selectedPatient.appointmentDate
                  )}
                />

                <DetailItem
                  label="Referral Source"
                  value={selectedPatient.referralSource}
                />

                <DetailItem
                  label="Chief Complaint"
                  value={selectedPatient.chiefComplaint}
                  fullWidth
                />
              </DetailSection>

              {/* Medical */}
              <DetailSection title="Medical Information">
                <DetailItem label="Current Symptoms" value={selectedPatient.currentSymptoms} fullWidth />
                <DetailItem label="Symptoms Since" value={formatDate(selectedPatient.symptomsSince)} />
                <DetailItem label="Allergies" value={selectedPatient.allergies} />
                <DetailItem label="Medical History" value={selectedPatient.medicalHistory} />
                <DetailItem label="Chronic Conditions" value={selectedPatient.chronicConditions} />
                <DetailItem label="Current Medications" value={selectedPatient.currentMedications} />
                <DetailItem label="Previous Surgeries" value={selectedPatient.previousSurgeries} />
                <DetailItem label="Family History" value={selectedPatient.familyHistory} fullWidth />
              </DetailSection>

              {/* Insurance & billing */}
              <DetailSection title="Insurance & Billing">
                <DetailItem label="Insurance Provider" value={selectedPatient.insuranceProvider ?? "Not insured"} />
                <DetailItem label="Policy Number" value={selectedPatient.policyNumber} />
                <DetailItem label="Insurance Type" value={selectedPatient.insuranceType} />
                <DetailItem label="Payment Method" value={selectedPatient.paymentMethod} />
                <DetailItem label="Billing Address" value={selectedPatient.billingAddress} fullWidth />
              </DetailSection>

              {/* Registration & consent */}
              <DetailSection title="Registration & Consent">
                <DetailItem label="Registered On" value={formatDate(selectedPatient.createdAt)} />
                <DetailItem label="Consent Date" value={formatDate(selectedPatient.consentDate)} />
                <DetailItem label="Treatment Consent" value={selectedPatient.consent ? "✓ Given" : "Not given"} />
                <DetailItem label="Privacy Agreement" value={selectedPatient.privacyAgreement ? "✓ Accepted" : "Not accepted"} />
                {selectedPatient.guardianSignature && (
                  <DetailItem label="Parent / Guardian" value={selectedPatient.guardianSignature} fullWidth />
                )}
              </DetailSection>

              {/* Documents */}
              <DetailSection title="Documents">
                <div className="sm:col-span-2">
                  {patientDocuments(selectedPatient).length === 0 ? (
                    <p className="text-sm text-slate-500">No documents uploaded.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {patientDocuments(selectedPatient).map((doc) => (
                        <button
                          key={doc.path}
                          type="button"
                          onClick={() => openProtectedFile(doc.path)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-brand-700 ring-1 ring-slate-200 hover:ring-brand-300"
                        >
                          <FileText size={15} /> {doc.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </DetailSection>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
              <button
                type="button"
                onClick={() => setSelectedPatient(null)}
                className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => setEditingPatient(selectedPatient)}
                className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
              >
                <Pencil size={16} />
                Edit Patient
              </button>
            </div>
          </div>
        </div>
      )}

      {editingPatient && (
        <EditPatientModal
          patient={editingPatient}
          onClose={() => setEditingPatient(null)}
          onSaved={handlePatientSaved}
        />
      )}
    </div>
  );
}

/** Patient files need the login token, so fetch them and open the result in a new tab. */
async function openProtectedFile(path: string) {
  const win = window.open("", "_blank");
  const res = await authFetch(path);
  if (!res.ok) {
    win?.close();
    alert("Couldn't open this file.");
    return;
  }
  const url = URL.createObjectURL(await res.blob());
  if (win) win.location.href = url;
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/* ================================================================ */
/* REUSABLE COMPONENTS */
/* ================================================================ */

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold text-slate-900">
        {title}
      </h3>

      <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
        {children}
      </div>
    </div>
  );
}

function DetailItem({
  label,
  value,
  fullWidth = false,
}: {
  label: string;
  value?: string | number | null;
  fullWidth?: boolean;
}) {
  return (
    <div className={fullWidth ? "sm:col-span-2" : ""}>
      <p className="text-xs font-medium text-slate-500">
        {label}
      </p>

      <p className="mt-1 break-words text-sm text-slate-900">
        {value || "—"}
      </p>
    </div>
  );
}
