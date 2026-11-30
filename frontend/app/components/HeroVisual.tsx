import { BadgeCheck, CalendarCheck, HeartPulse, Star } from "lucide-react";

const days = [
  { d: "Mon", n: 14 },
  { d: "Tue", n: 15 },
  { d: "Wed", n: 16 },
  { d: "Thu", n: 17 },
  { d: "Fri", n: 18 },
];
const slots = ["09:00", "10:30", "11:15", "14:00", "15:30", "17:00"];

/** Decorative hero illustration: a booking card with floating status chips. Pure markup, always sharp. */
export default function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[34rem]" aria-hidden="true">
      {/* Backdrop */}
      <div className="relative overflow-hidden rounded-[2.5rem] px-5 pb-5 pt-24 sm:aspect-[1/1.12] sm:p-0 bg-gradient-to-br from-brand-300 via-brand-500 to-brand-800">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_10%,rgba(255,255,255,0.35),transparent_45%),radial-gradient(circle_at_10%_90%,theme(colors.lime.300/0.45),transparent_40%)]" />
        <div className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:32px_32px]" />

        {/* Booking card */}
        <div className="relative rounded-[1.75rem] bg-white p-5 sm:absolute sm:inset-x-10 sm:bottom-7 sm:top-[25%] shadow-2xl shadow-ink/30 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-100 to-brand-200 text-base font-bold text-brand-800">
              AK
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-ink">Dr. Ayesha Khan</p>
              <p className="truncate text-xs text-slate-500">Cardiologist · 12 yrs experience</p>
            </div>
            <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700">
              <Star size={12} className="fill-amber-400 text-amber-400" /> 4.9
            </span>
          </div>

          <p className="mt-5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">December</p>
          <div className="mt-2 grid grid-cols-5 gap-2">
            {days.map(({ d, n }) => (
              <div
                key={d}
                className={`rounded-2xl py-2 text-center ${n === 15 ? "bg-ink text-white shadow-lg shadow-ink/20" : "bg-slate-50 text-slate-600"}`}
              >
                <p className={`text-[10px] font-medium ${n === 15 ? "text-white/60" : "text-slate-400"}`}>{d}</p>
                <p className="text-sm font-bold">{n}</p>
              </div>
            ))}
          </div>

          <p className="mt-5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Available times</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {slots.map((s) => (
              <div
                key={s}
                className={`rounded-xl py-2 text-center text-xs font-semibold ${
                  s === "10:30" ? "bg-brand-500 text-white" : s === "14:00" ? "bg-slate-50 text-slate-300 line-through" : "bg-slate-50 text-slate-600 ring-1 ring-slate-100"
                }`}
              >
                {s}
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-center gap-2 rounded-2xl bg-ink py-3 text-sm font-semibold text-white">
            <CalendarCheck size={16} /> Confirm booking
          </div>
        </div>
      </div>

      {/* Floating: heart rate */}
      <div className="absolute -left-4 -top-4 hidden w-48 animate-float sm:block rounded-2xl bg-white p-4 shadow-lift ring-1 ring-slate-900/5 sm:-left-10">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 text-rose-500">
            <HeartPulse size={15} />
          </span>
          <p className="text-xs font-medium text-slate-500">Heart rate</p>
        </div>
        <p className="mt-2 text-xl font-bold text-ink">
          72 <span className="text-xs font-medium text-slate-400">bpm</span>
        </p>
        <svg viewBox="0 0 160 36" className="mt-1 h-8 w-full">
          <polyline
            points="0,22 22,22 30,22 36,8 42,32 48,18 56,22 80,22 88,22 94,6 100,34 106,16 114,22 160,22"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="400"
            className="animate-draw text-rose-500"
          />
        </svg>
      </div>

      {/* Floating: confirmation */}
      <div className="absolute right-4 top-5 flex sm:-right-3 sm:top-[10%] items-center gap-3 rounded-2xl bg-white py-3 pl-3 pr-4 shadow-lift ring-1 ring-slate-900/5 [animation-delay:1.5s] animate-float sm:-right-8">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <BadgeCheck size={20} />
        </span>
        <div>
          <p className="text-xs font-semibold text-ink">Appointment confirmed</p>
          <p className="text-[11px] text-slate-500">Tue 15 Dec · 10:30 AM</p>
        </div>
      </div>
    </div>
  );
}
