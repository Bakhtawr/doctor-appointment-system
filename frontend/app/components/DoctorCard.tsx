import Link from "next/link";
import { Award, GraduationCap } from "lucide-react";
import { API_URL } from "../lib/auth";

export type Doctor = {
  id: number;
  name: string;
  specialty: string;
  bio?: string | null;
  education?: string | null;
  experience?: number | null;
  image?: string | null;
};

export default function DoctorCard({ doctor }: { doctor: Doctor }) {
  const initials = doctor.name
    .replace(/^Dr\.?\s*/i, "")
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("");

  return (
    <article className="group rounded-[2rem] bg-white ring-1 ring-slate-900/5 flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lift">
      <div className="relative m-2 aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-brand-100 via-brand-50 to-lime-200/60">
        {doctor.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`${API_URL}/uploads/doctors/${doctor.image}`} alt={doctor.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-2xl font-bold text-brand-700 shadow-soft">
              {initials}
            </span>
          </div>
        )}
        <span className="badge absolute left-3 top-3 bg-white/95 text-brand-700 shadow-soft">{doctor.specialty}</span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-semibold">{doctor.name}</h3>
        {doctor.bio && <p className="mt-1.5 line-clamp-2 text-sm text-slate-500">{doctor.bio}</p>}

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-medium text-slate-500">
          {doctor.experience != null && (
            <span className="flex items-center gap-1.5"><Award size={14} className="text-brand-600" />{doctor.experience} yrs experience</span>
          )}
          {doctor.education && (
            <span className="flex items-center gap-1.5"><GraduationCap size={14} className="text-brand-600" />{doctor.education}</span>
          )}
        </div>

        <Link href={`/appointments?doctorId=${doctor.id}`} className="btn-secondary mt-5 w-full group-hover:border-brand-200 group-hover:text-brand-700">
          Book appointment
        </Link>
      </div>
    </article>
  );
}
