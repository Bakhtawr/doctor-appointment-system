"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CalendarDays,
  Bell,
  Globe,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Stethoscope,
  UserPlus,
  Users,
  UserRoundPlus,
  X,
} from "lucide-react";
import Logo from "@/app/components/Logo";
import DemoNotice from "@/app/components/dashboard/DemoNotice";
import { isDemo } from "@/app/lib/auth";
import DashboardPage from "@/app/components/dashboard/DashboardPage";
import DoctorsPage from "@/app/components/dashboard/DoctorsPage";
import AppointmentsPage from "@/app/components/dashboard/AppointmentsPage";
import RequestsPage, { AppointmentRequest } from "@/app/components/dashboard/RequestsPage";
import { useAdminList } from "@/app/components/dashboard/adminData";
import PatientsPage from "@/app/components/dashboard/PatientsPage";
import ListDoctors from "@/app/components/dashboard/ListDoctors";
import PatientsList from "@/app/components/dashboard/ListPatients";

export type AdminPage = "dashboard" | "doctors" | "listDoctors" | "appointments" | "requests" | "patients" | "listPatients";

const nav: { group: string; items: { id: AdminPage; label: string; icon: typeof Users }[] }[] = [
  { group: "Overview", items: [{ id: "dashboard", label: "Dashboard", icon: LayoutDashboard }] },
  {
    group: "Patients",
    items: [
      { id: "listPatients", label: "All patients", icon: Users },
      { id: "patients", label: "Register patient", icon: UserPlus },
    ],
  },
  {
    group: "Doctors",
    items: [
      { id: "listDoctors", label: "All doctors", icon: Stethoscope },
      { id: "doctors", label: "Add doctor", icon: UserRoundPlus },
    ],
  },
  {
    group: "Schedule",
    items: [
      { id: "requests", label: "Booking requests", icon: Inbox },
      { id: "appointments", label: "Appointments", icon: CalendarDays },
    ],
  },
];

const titles: Record<AdminPage, string> = {
  dashboard: "Dashboard",
  doctors: "Add doctor",
  listDoctors: "Doctors",
  appointments: "Appointments",
  requests: "Booking requests",
  patients: "Register patient",
  listPatients: "Patients",
};

export default function AdminDashboard() {
  const router = useRouter();
  const [selectedPage, setSelectedPage] = useState<AdminPage>("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [demo, setDemo] = useState(false);
  const requests = useAdminList<AppointmentRequest>("appointment-requests", "/appointment-requests", ready);
  const newRequests = (requests.data ?? []).filter((r) => r.status === "NEW").length;

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      router.replace("/admin/login");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- only render once we know the user is logged in
    setReady(true);
    setDemo(isDemo());
  }, [router]);

  function go(page: AdminPage) {
    setSelectedPage(page);
    setMenuOpen(false);
  }

  function logout() {
    localStorage.removeItem("token");
    router.push("/admin/login");
  }

  if (!ready) return <div className="min-h-screen bg-[#eef2f0]" />;

  const today = new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-[4.5rem] items-center px-6">
        <Logo href="/admin/dashboard" light />
      </div>
      <nav className="flex-1 space-y-5 overflow-y-auto px-4 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {nav.map((section) => (
          <div key={section.group}>
            <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">{section.group}</p>
            <div className="mt-2 space-y-1">
              {section.items.map(({ id, label, icon: Icon }) => {
                const active = selectedPage === id;
                return (
                  <button
                    key={id}
                    onClick={() => go(id)}
                    className={`group relative flex w-full items-center gap-3 whitespace-nowrap rounded-2xl px-3 py-2 text-sm font-medium transition ${
                      active ? "bg-white text-ink shadow-lg shadow-black/20" : "text-white/65 hover:bg-white/[0.07] hover:text-white"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-xl transition ${
                        active ? "bg-brand-500 text-white" : "bg-white/[0.06] text-white/70 group-hover:text-white"
                      }`}
                    >
                      <Icon size={16} />
                    </span>
                    {label}
                    {id === "requests" && newRequests > 0 && (
                      <span className="ml-auto rounded-full bg-lime-300 px-2 py-0.5 text-[11px] font-bold text-ink">{newRequests}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="m-4 rounded-2xl bg-white/[0.06] p-3 ring-1 ring-white/10">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-sm font-bold text-white">{demo ? "D" : "A"}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{demo ? "Demo visitor" : "Administrator"}</p>
            <p className="truncate text-xs text-white/45">{demo ? "Read-only access" : "Clinic staff"}</p>
          </div>
          <button onClick={logout} title="Log out" className="rounded-xl p-2 text-white/50 transition hover:bg-white/10 hover:text-white">
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#eef2f0]">
      {/* Desktop sidebar: floating dark panel */}
      <div className="sticky top-0 hidden h-screen w-[17.5rem] shrink-0 p-3 lg:block">
        <aside className="relative h-full overflow-hidden rounded-[1.75rem] bg-ink">
          <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-brand-500/25 blur-3xl" />
          <div className="relative h-full">{sidebar}</div>
        </aside>
      </div>

      {/* Mobile sidebar */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
          <aside className="absolute inset-y-3 left-3 w-72 overflow-hidden rounded-[1.75rem] bg-ink shadow-lift">
            <button onClick={() => setMenuOpen(false)} className="absolute right-4 top-6 z-10 rounded-xl p-2 text-white/60 hover:bg-white/10" aria-label="Close menu">
              <X size={20} />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-20 items-center gap-3 bg-[#eef2f0]/80 px-5 backdrop-blur-xl sm:px-8">
          <button onClick={() => setMenuOpen(true)} className="rounded-xl bg-white p-2.5 text-ink shadow-soft lg:hidden" aria-label="Open menu">
            <Menu size={20} />
          </button>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">{today}</p>
            <p className="truncate text-sm font-semibold text-ink">
              CarePulse Clinic <span className="font-normal text-slate-400">/ {titles[selectedPage]}</span>
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => go("requests")}
              title="Booking requests"
              className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-ink-soft shadow-soft ring-1 ring-slate-900/5 transition hover:text-ink"
            >
              <Bell size={18} />
              {newRequests > 0 && <span className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white" />}
            </button>
            <Link href="/" className="hidden h-11 items-center gap-2 rounded-2xl bg-white px-4 text-sm font-semibold text-ink shadow-soft ring-1 ring-slate-900/5 transition hover:bg-slate-50 sm:flex">
              <Globe size={16} /> Website
            </Link>
          </div>
        </header>

        <main className="flex-1 px-5 pb-10 pt-2 sm:px-8">
          {demo && <DemoNotice />}
          {selectedPage === "dashboard" && <DashboardPage onNavigate={go} />}
          {selectedPage === "doctors" && <DoctorsPage />}
          {selectedPage === "listDoctors" && <ListDoctors />}
          {selectedPage === "appointments" && <AppointmentsPage />}
          {selectedPage === "requests" && <RequestsPage />}
          {selectedPage === "patients" && <PatientsPage />}
          {selectedPage === "listPatients" && <PatientsList />}
        </main>
      </div>
    </div>
  );
}
