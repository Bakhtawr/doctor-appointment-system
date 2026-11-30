import { useQuery } from "@tanstack/react-query";
import { authFetch } from "../../lib/auth";

export type AdminAppointment = {
  id: number;
  date: string;
  status: string;
  patient?: { id: number; fullName: string; mobileNumber?: string | null } | null;
  doctor?: { id: number; name: string; specialty: string } | null;
};

async function getJson<T>(path: string): Promise<T> {
  const res = await authFetch(path);
  if (!res.ok) throw new Error(`Failed to load ${path}`);
  return res.json();
}

export const useAdminList = <T,>(key: string, path: string, enabled = true) =>
  useQuery<T[]>({ queryKey: [key], queryFn: () => getJson<T[]>(path), enabled });

export const statusStyles: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  CONFIRMED: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  CANCELLED: "bg-slate-100 text-slate-500 ring-1 ring-slate-200",
};

export const formatDateTime = (value: string) =>
  new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
