"use client";

import { useMemo, useState } from "react";
import type { AppointmentRequest } from "./RequestsPage";
import { AdminAppointment, useAdminList } from "./adminData";
import { BarChart, ChartCard, EmptyChart, HBarChart, LineChart, SegmentedBar, SERIES, STATUS } from "./charts";

type PatientLite = {
  id: number;
  gender?: string | null;
  age?: number | null;
  dateOfBirth?: string | null;
  createdAt?: string | null;
};
type DoctorLite = { id: number; specialty: string };

const DAY = 24 * 60 * 60 * 1000;
const startOfDay = (t: number) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
const startOfWeek = (t: number) => {
  const d = new Date(startOfDay(t));
  const offset = (d.getDay() + 6) % 7; // Monday = 0
  return d.getTime() - offset * DAY;
};
const fmt = (t: number, opts: Intl.DateTimeFormatOptions) => new Date(t).toLocaleDateString(undefined, opts);

function ageOf(p: PatientLite, now: number) {
  if (p.age != null) return p.age;
  if (!p.dateOfBirth) return null;
  return Math.floor((now - new Date(p.dateOfBirth).getTime()) / (365.25 * DAY));
}

function countBy<T>(items: T[], key: (item: T) => string) {
  const map = new Map<string, number>();
  for (const it of items) map.set(key(it), (map.get(key(it)) ?? 0) + 1);
  return [...map.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
}

export default function AnalyticsSection() {
  const patients = useAdminList<PatientLite>("patients-count", "/patients");
  const doctors = useAdminList<DoctorLite>("doctors", "/doctors");
  const appointments = useAdminList<AdminAppointment>("appointments", "/appointments");
  const requests = useAdminList<AppointmentRequest>("appointment-requests", "/appointment-requests");
  const [now] = useState(() => Date.now());

  const loading = patients.isLoading || appointments.isLoading || requests.isLoading || doctors.isLoading;

  const d = useMemo(() => {
    const P = patients.data ?? [];
    const A = appointments.data ?? [];
    const R = requests.data ?? [];
    const D = doctors.data ?? [];

    // 1. Weekly activity — last 8 weeks
    const thisWeek = startOfWeek(now);
    const weeks = Array.from({ length: 8 }, (_, i) => thisWeek - (7 - i) * 7 * DAY);
    const weekIndex = (iso?: string | null) => {
      if (!iso) return -1;
      const w = startOfWeek(new Date(iso).getTime());
      return weeks.indexOf(w);
    };
    const newPatients = weeks.map(() => 0);
    const newRequests = weeks.map(() => 0);
    P.forEach((p) => { const i = weekIndex(p.createdAt); if (i >= 0) newPatients[i]++; });
    R.forEach((r) => { const i = weekIndex(r.createdAt); if (i >= 0) newRequests[i]++; });
    const weekLabels = weeks.map((w) => ({ short: fmt(w, { day: "numeric", month: "short" }), long: `Week of ${fmt(w, { day: "numeric", month: "long" })}` }));

    // 2. Appointments — next 14 days
    const today = startOfDay(now);
    const days = Array.from({ length: 14 }, (_, i) => today + i * DAY);
    const perDay = days.map((day) => ({
      label: i18nDay(day, today),
      tooltip: fmt(day, { weekday: "long", day: "numeric", month: "long" }),
      value: A.filter((a) => a.status !== "CANCELLED" && startOfDay(new Date(a.date).getTime()) === day).length,
    }));

    // 3. Appointment status
    const status = [
      { label: "Pending", value: A.filter((a) => a.status === "PENDING").length, color: STATUS.warning },
      { label: "Confirmed", value: A.filter((a) => a.status === "CONFIRMED").length, color: STATUS.good },
      { label: "Cancelled", value: A.filter((a) => a.status === "CANCELLED").length, color: STATUS.neutral },
    ];

    // 4. Patients by age group
    const groups = [
      { label: "0–17", min: 0, max: 17 },
      { label: "18–34", min: 18, max: 34 },
      { label: "35–49", min: 35, max: 49 },
      { label: "50–64", min: 50, max: 64 },
      { label: "65+", min: 65, max: 200 },
    ];
    const ages = P.map((p) => ageOf(p, now)).filter((a): a is number => a != null && a >= 0);
    const ageData = groups.map((g) => ({ label: g.label, tooltip: `Age ${g.label}`, value: ages.filter((a) => a >= g.min && a <= g.max).length }));

    // 5. Gender split — fixed order so colours follow the category, not its rank
    const norm = (g?: string | null) => {
      const v = (g ?? "").toLowerCase();
      if (v.startsWith("f")) return "Female";
      if (v.startsWith("m")) return "Male";
      return "Other / not given";
    };
    const genderOrder = ["Female", "Male", "Other / not given"];
    const gender = genderOrder.map((label, i) => ({ label, value: P.filter((p) => norm(p.gender) === label).length, color: SERIES[i] }));

    return {
      weekLabels,
      newPatients,
      newRequests,
      perDay,
      status,
      ageData,
      agesKnown: ages.length,
      gender,
      patientsTotal: P.length,
      appointmentsTotal: A.length,
      requestDepts: countBy(R, (r) => r.department),
      specialties: countBy(D, (doc) => doc.specialty),
    };
  }, [patients.data, appointments.data, requests.data, doctors.data, now]);

  if (loading) {
    return (
      <div className="grid gap-4 xl:grid-cols-3">
        {[0, 1, 2].map((i) => <div key={i} className={`h-72 animate-pulse rounded-[1.75rem] bg-white/70 ${i === 0 ? "xl:col-span-2" : ""}`} />)}
      </div>
    );
  }

  const activityEmpty = d.newPatients.every((v) => v === 0) && d.newRequests.every((v) => v === 0);
  const upcomingTotal = d.perDay.reduce((s, x) => s + x.value, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <h3 className="text-xl font-bold">Analytics</h3>
          <p className="text-sm text-slate-500">Live from your clinic&apos;s records. Hover a chart for details, or switch it to a table.</p>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <ChartCard
          className="xl:col-span-2"
          title="Weekly activity"
          subtitle="New patients and booking requests, last 8 weeks"
          legend={[
            { label: "New patients", color: SERIES[0] },
            { label: "Booking requests", color: SERIES[1] },
          ]}
          table={{
            columns: ["Week", "New patients", "Booking requests"],
            rows: d.weekLabels.map((w, i) => [w.long, d.newPatients[i], d.newRequests[i]]),
          }}
        >
          {activityEmpty ? (
            <EmptyChart height={220} message="No new patients or requests in the last 8 weeks" />
          ) : (
            <LineChart
              labels={d.weekLabels}
              series={[
                { name: "New patients", values: d.newPatients },
                { name: "Booking requests", values: d.newRequests },
              ]}
            />
          )}
        </ChartCard>

        <ChartCard
          title="Appointment status"
          subtitle={`${d.appointmentsTotal} appointment${d.appointmentsTotal === 1 ? "" : "s"} in total`}
          table={{ columns: ["Status", "Appointments"], rows: d.status.map((s) => [s.label, s.value]) }}
        >
          {d.appointmentsTotal === 0 ? <EmptyChart height={150} message="No appointments yet" /> : <SegmentedBar parts={d.status} />}
        </ChartCard>

        <ChartCard
          className="xl:col-span-2"
          title="Appointments, next 14 days"
          subtitle={`${upcomingTotal} scheduled · cancelled visits excluded`}
          table={{ columns: ["Day", "Appointments"], rows: d.perDay.map((x) => [x.tooltip, x.value]) }}
        >
          {upcomingTotal === 0 ? (
            <EmptyChart message="Nothing scheduled in the next 14 days" />
          ) : (
            <BarChart data={d.perDay} valueLabel="Appointments" highlightIndex={0} />
          )}
        </ChartCard>

        <ChartCard
          title="Patients by gender"
          subtitle={`${d.patientsTotal} registered patient${d.patientsTotal === 1 ? "" : "s"}`}
          table={{ columns: ["Gender", "Patients"], rows: d.gender.map((g) => [g.label, g.value]) }}
        >
          {d.patientsTotal === 0 ? <EmptyChart height={150} message="No patients yet" /> : <SegmentedBar parts={d.gender} />}
        </ChartCard>

        <ChartCard
          title="Patients by age group"
          subtitle={d.agesKnown < d.patientsTotal ? `${d.patientsTotal - d.agesKnown} without an age are not shown` : "All registered patients"}
          table={{ columns: ["Age group", "Patients"], rows: d.ageData.map((a) => [a.label, a.value]) }}
        >
          {d.agesKnown === 0 ? <EmptyChart height={180} message="No patient ages recorded yet" /> : <BarChart data={d.ageData} height={180} valueLabel="Patients" />}
        </ChartCard>

        <ChartCard
          title="Booking requests by department"
          subtitle="All requests from the website"
          table={{ columns: ["Department", "Requests"], rows: d.requestDepts.map((x) => [x.label, x.value]) }}
        >
          {d.requestDepts.length === 0 ? <EmptyChart height={180} message="No booking requests yet" /> : <HBarChart data={d.requestDepts.slice(0, 6)} color={SERIES[1]} valueLabel="Requests" />}
        </ChartCard>

        <ChartCard
          title="Doctors by specialty"
          subtitle="Current medical team"
          table={{ columns: ["Specialty", "Doctors"], rows: d.specialties.map((x) => [x.label, x.value]) }}
        >
          {d.specialties.length === 0 ? <EmptyChart height={180} message="No doctors added yet" /> : <HBarChart data={d.specialties.slice(0, 6)} valueLabel="Doctors" />}
        </ChartCard>
      </div>
    </div>
  );
}

function i18nDay(day: number, today: number) {
  if (day === today) return "Today";
  return new Date(day).toLocaleDateString(undefined, { weekday: "short" }).slice(0, 3) + " " + new Date(day).getDate();
}
