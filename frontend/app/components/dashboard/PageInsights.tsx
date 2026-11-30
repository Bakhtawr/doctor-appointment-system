"use client";

import { ReactNode, useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { AppointmentRequest } from "./RequestsPage";
import { AdminAppointment, useAdminList } from "./adminData";
import { BarChart, ChartCard, EmptyChart, HBarChart, SegmentedBar, SERIES, STATUS } from "./charts";

/* ───────────────────────── helpers ───────────────────────── */

const DAY = 24 * 60 * 60 * 1000;
const startOfDay = (t: number) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
const startOfWeek = (t: number) => {
  const d = startOfDay(t);
  return d - ((new Date(d).getDay() + 6) % 7) * DAY; // Monday
};
const fmt = (t: number, o: Intl.DateTimeFormatOptions) => new Date(t).toLocaleDateString(undefined, o);

/** Counts per week for the last 8 weeks (oldest first). */
function weekly(dates: (string | null | undefined)[], now: number) {
  const thisWeek = startOfWeek(now);
  const weeks = Array.from({ length: 8 }, (_, i) => thisWeek - (7 - i) * 7 * DAY);
  const counts = weeks.map(() => 0);
  for (const iso of dates) {
    if (!iso) continue;
    const i = weeks.indexOf(startOfWeek(new Date(iso).getTime()));
    if (i >= 0) counts[i]++;
  }
  return weeks.map((w, i) => ({
    label: fmt(w, { day: "numeric", month: "short" }),
    tooltip: `Week of ${fmt(w, { day: "numeric", month: "long" })}`,
    value: counts[i],
  }));
}

function countBy<T>(items: T[], key: (item: T) => string | null | undefined) {
  const map = new Map<string, number>();
  for (const it of items) {
    const k = key(it);
    if (!k) continue;
    map.set(k, (map.get(k) ?? 0) + 1);
  }
  return [...map.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
}

type Row = { label: string; value: number; tooltip?: string };

const table = (columns: string[], rows: Row[]) => ({
  columns,
  rows: rows.map((r) => [r.tooltip ?? r.label, r.value] as (string | number)[]),
});

/* ───────────────────────── collapsible strip ───────────────────────── */

function InsightsStrip({ id, children, cols = "lg:grid-cols-3" }: { id: string; children: ReactNode; cols?: string }) {
  const storageKey = `insights-hidden-${id}`;
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restore the user's choice after mount
    setHidden(localStorage.getItem(storageKey) === "1");
  }, [storageKey]);

  const toggle = () => {
    setHidden((h) => {
      localStorage.setItem(storageKey, h ? "0" : "1");
      return !h;
    });
  };

  return (
    <section className="space-y-3">
      <div className="flex justify-end">
        <button onClick={toggle} className="flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-slate-500 transition hover:bg-white hover:text-ink">
          {hidden ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          {hidden ? "Show charts" : "Hide charts"}
        </button>
      </div>
      {!hidden && <div className={`grid gap-4 ${cols}`}>{children}</div>}
    </section>
  );
}

function Loading({ n = 3, cols = "lg:grid-cols-3" }: { n?: number; cols?: string }) {
  return (
    <div className={`grid gap-4 ${cols}`}>
      {Array.from({ length: n }).map((_, i) => <div key={i} className="h-64 animate-pulse rounded-[1.75rem] bg-white/70" />)}
    </div>
  );
}

/* ───────────────────────── Patients ───────────────────────── */

type PatientLite = { id: number; city?: string | null; bloodGroup?: string | null; insuranceProvider?: string | null; createdAt?: string | null };

export function PatientInsights() {
  const { data, isLoading } = useAdminList<PatientLite>("patients-count", "/patients");
  const [now] = useState(() => Date.now());

  const d = useMemo(() => {
    const P = data ?? [];
    const insured = P.filter((p) => p.insuranceProvider).length;
    const bloodOrder = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
    return {
      total: P.length,
      perWeek: weekly(P.map((p) => p.createdAt), now),
      cities: countBy(P, (p) => p.city).slice(0, 6),
      blood: bloodOrder.map((g) => ({ label: g, tooltip: `Blood group ${g}`, value: P.filter((p) => p.bloodGroup === g).length })),
      bloodKnown: P.filter((p) => p.bloodGroup).length,
      payment: [
        { label: "Insured", value: insured, color: SERIES[0] },
        { label: "Self-pay", value: P.length - insured, color: SERIES[1] },
      ],
    };
  }, [data, now]);

  if (isLoading) return <Loading n={4} cols="lg:grid-cols-2 2xl:grid-cols-4" />;
  const weekTotal = d.perWeek.reduce((s, x) => s + x.value, 0);

  return (
    <InsightsStrip id="patients" cols="lg:grid-cols-2 2xl:grid-cols-4">
      <ChartCard title="New registrations" subtitle={`${weekTotal} in the last 8 weeks`} table={table(["Week", "Patients"], d.perWeek)}>
        {weekTotal === 0 ? <EmptyChart height={170} message="No registrations in the last 8 weeks" /> : <BarChart data={d.perWeek} height={170} valueLabel="Patients" />}
      </ChartCard>
      <ChartCard title="Top cities" subtitle="Where patients live" table={table(["City", "Patients"], d.cities)}>
        {d.cities.length === 0 ? <EmptyChart height={170} message="No cities recorded yet" /> : <HBarChart data={d.cities} valueLabel="Patients" />}
      </ChartCard>
      <ChartCard title="Blood groups" subtitle={`${d.bloodKnown} of ${d.total} recorded`} table={table(["Blood group", "Patients"], d.blood)}>
        {d.bloodKnown === 0 ? <EmptyChart height={170} message="No blood groups recorded yet" /> : <BarChart data={d.blood} height={170} color={SERIES[2]} valueLabel="Patients" />}
      </ChartCard>
      <ChartCard title="Insurance" subtitle="Insured vs paying themselves" table={{ columns: ["Payment", "Patients"], rows: d.payment.map((p) => [p.label, p.value]) }}>
        {d.total === 0 ? <EmptyChart height={170} message="No patients yet" /> : <SegmentedBar parts={d.payment} />}
      </ChartCard>
    </InsightsStrip>
  );
}

/* ───────────────────────── Doctors ───────────────────────── */

type DoctorLite = { id: number; name: string; experience?: number | null };

export function DoctorInsights() {
  const doctors = useAdminList<DoctorLite>("doctors", "/doctors");
  const appointments = useAdminList<AdminAppointment>("appointments", "/appointments");
  const [now] = useState(() => Date.now());

  const d = useMemo(() => {
    const D = doctors.data ?? [];
    const A = appointments.data ?? [];
    const soon = A.filter((a) => {
      const t = new Date(a.date).getTime();
      return a.status !== "CANCELLED" && t >= now && t < now + 14 * DAY;
    });
    const workload = countBy(soon, (a) => a.doctor?.name).slice(0, 8);
    const bands = [
      { label: "0–5 yrs", min: 0, max: 5 },
      { label: "6–10 yrs", min: 6, max: 10 },
      { label: "11–15 yrs", min: 11, max: 15 },
      { label: "16+ yrs", min: 16, max: 100 },
    ];
    const withExp = D.filter((x) => x.experience != null);
    const experience = bands.map((b) => ({
      label: b.label,
      tooltip: `${b.label} of experience`,
      value: withExp.filter((x) => (x.experience as number) >= b.min && (x.experience as number) <= b.max).length,
    }));
    const busy = new Set(soon.map((a) => a.doctor?.id));
    return {
      workload,
      soonTotal: soon.length,
      experience,
      withExp: withExp.length,
      availability: [
        { label: "Has visits booked", value: D.filter((x) => busy.has(x.id)).length, color: SERIES[0] },
        { label: "Free next 2 weeks", value: D.filter((x) => !busy.has(x.id)).length, color: STATUS.neutral },
      ],
      total: D.length,
    };
  }, [doctors.data, appointments.data, now]);

  if (doctors.isLoading || appointments.isLoading) return <Loading />;

  return (
    <InsightsStrip id="doctors">
      <ChartCard title="Busiest doctors" subtitle={`Visits in the next 14 days · ${d.soonTotal} total`} table={table(["Doctor", "Visits"], d.workload)}>
        {d.workload.length === 0 ? <EmptyChart height={170} message="No visits booked in the next 14 days" /> : <HBarChart data={d.workload} valueLabel="Visits" />}
      </ChartCard>
      <ChartCard title="Experience" subtitle={`${d.withExp} of ${d.total} doctors recorded`} table={table(["Experience", "Doctors"], d.experience)}>
        {d.withExp === 0 ? <EmptyChart height={170} message="No experience recorded yet" /> : <BarChart data={d.experience} height={170} valueLabel="Doctors" />}
      </ChartCard>
      <ChartCard title="Availability" subtitle="Next 14 days" table={{ columns: ["Status", "Doctors"], rows: d.availability.map((p) => [p.label, p.value]) }}>
        {d.total === 0 ? <EmptyChart height={170} message="No doctors yet" /> : <SegmentedBar parts={d.availability} />}
      </ChartCard>
    </InsightsStrip>
  );
}

/* ───────────────────────── Appointments ───────────────────────── */

export function AppointmentInsights() {
  const { data, isLoading } = useAdminList<AdminAppointment>("appointments", "/appointments");

  const d = useMemo(() => {
    const A = (data ?? []).filter((a) => a.status !== "CANCELLED");
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const longDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    const byDay = days.map((label, i) => ({
      label,
      tooltip: longDays[i],
      value: A.filter((a) => (new Date(a.date).getDay() + 6) % 7 === i).length,
    }));
    const hours = Array.from({ length: 9 }, (_, i) => 9 + i); // 09–17
    const byHour = hours.map((h) => ({
      label: `${String(h).padStart(2, "0")}`,
      tooltip: `${String(h).padStart(2, "0")}:00 – ${String(h).padStart(2, "0")}:59`,
      value: A.filter((a) => new Date(a.date).getHours() === h).length,
    }));
    const all = data ?? [];
    const status = [
      { label: "Pending", value: all.filter((a) => a.status === "PENDING").length, color: STATUS.warning },
      { label: "Confirmed", value: all.filter((a) => a.status === "CONFIRMED").length, color: STATUS.good },
      { label: "Cancelled", value: all.filter((a) => a.status === "CANCELLED").length, color: STATUS.neutral },
    ];
    const cancelRate = all.length ? Math.round((status[2].value / all.length) * 100) : 0;
    return { byDay, byHour, status, total: all.length, active: A.length, cancelRate };
  }, [data]);

  if (isLoading) return <Loading />;

  return (
    <InsightsStrip id="appointments">
      <ChartCard title="Busiest days" subtitle={`${d.active} active visits by weekday`} table={table(["Day", "Visits"], d.byDay)}>
        {d.active === 0 ? <EmptyChart height={170} message="No visits yet" /> : <BarChart data={d.byDay} height={170} valueLabel="Visits" />}
      </ChartCard>
      <ChartCard title="Busiest hours" subtitle="Visits by start hour" table={table(["Hour", "Visits"], d.byHour)}>
        {d.active === 0 ? <EmptyChart height={170} message="No visits yet" /> : <BarChart data={d.byHour} height={170} color={SERIES[2]} valueLabel="Visits" />}
      </ChartCard>
      <ChartCard title="Status" subtitle={`${d.total} total · ${d.cancelRate}% cancelled`} table={{ columns: ["Status", "Appointments"], rows: d.status.map((s) => [s.label, s.value]) }}>
        {d.total === 0 ? <EmptyChart height={170} message="No appointments yet" /> : <SegmentedBar parts={d.status} />}
      </ChartCard>
    </InsightsStrip>
  );
}

/* ───────────────────────── Booking requests ───────────────────────── */

export function RequestInsights() {
  const { data, isLoading } = useAdminList<AppointmentRequest>("appointment-requests", "/appointment-requests");
  const [now] = useState(() => Date.now());

  const d = useMemo(() => {
    const R = data ?? [];
    return {
      perWeek: weekly(R.map((r) => r.createdAt), now),
      status: [
        { label: "New", value: R.filter((r) => r.status === "NEW").length, color: STATUS.warning },
        { label: "Contacted", value: R.filter((r) => r.status === "CONTACTED").length, color: STATUS.good },
        { label: "Closed", value: R.filter((r) => r.status === "CLOSED").length, color: STATUS.neutral },
      ],
      departments: countBy(R, (r) => r.department).slice(0, 6),
      total: R.length,
    };
  }, [data, now]);

  if (isLoading) return <Loading />;
  const weekTotal = d.perWeek.reduce((s, x) => s + x.value, 0);

  return (
    <InsightsStrip id="requests">
      <ChartCard title="Requests per week" subtitle={`${weekTotal} in the last 8 weeks`} table={table(["Week", "Requests"], d.perWeek)}>
        {weekTotal === 0 ? <EmptyChart height={170} message="No requests in the last 8 weeks" /> : <BarChart data={d.perWeek} height={170} color={SERIES[1]} valueLabel="Requests" />}
      </ChartCard>
      <ChartCard title="Follow-up progress" subtitle={`${d.total} requests in total`} table={{ columns: ["Status", "Requests"], rows: d.status.map((s) => [s.label, s.value]) }}>
        {d.total === 0 ? <EmptyChart height={170} message="No requests yet" /> : <SegmentedBar parts={d.status} />}
      </ChartCard>
      <ChartCard title="Most requested" subtitle="By department" table={table(["Department", "Requests"], d.departments)}>
        {d.departments.length === 0 ? <EmptyChart height={170} message="No requests yet" /> : <HBarChart data={d.departments} color={SERIES[1]} valueLabel="Requests" />}
      </ChartCard>
    </InsightsStrip>
  );
}

