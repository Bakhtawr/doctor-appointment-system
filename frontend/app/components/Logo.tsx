import Link from "next/link";
import { HeartPulse } from "lucide-react";

export default function Logo({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className="group flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm shadow-brand-600/30 transition group-hover:bg-brand-700">
        <HeartPulse size={19} strokeWidth={2.4} />
      </span>
      <span className={`text-lg font-bold tracking-tight ${light ? "text-white" : "text-slate-900"}`}>
        Care<span className={light ? "text-brand-300" : "text-brand-600"}>Pulse</span>
      </span>
    </Link>
  );
}
