"use client";

import { ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { BarChart3, Table2 } from "lucide-react";

/**
 * Small dependency-free SVG charts for the admin dashboard.
 * Colours were checked with the dataviz palette validator (light surface, colour-blind safe):
 * teal #05917e, orange #eb6834, violet #6250d6 — always used in this order.
 */
export const SERIES = ["#05917e", "#eb6834", "#6250d6"] as const;
export const STATUS = { good: "#0ca30c", warning: "#fab219", neutral: "#94a3b8" } as const;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useIsoLayoutEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    ro.observe(el);
    setWidth(Math.floor(el.getBoundingClientRect().width));
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** Round 1, 2, 5 × 10ⁿ step so the axis shows 3–4 clean ticks. */
function niceMax(max: number) {
  if (max <= 4) return 4;
  const raw = max / 4;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= raw) ?? raw;
  return step * 4;
}

/** Bar path with 4px rounded top corners, flat on the baseline. */
function barPath(x: number, y: number, w: number, h: number, r = 4) {
  if (h <= 0) return "";
  const rr = Math.min(r, w / 2, h);
  return `M${x},${y + h} V${y + rr} Q${x},${y} ${x + rr},${y} H${x + w - rr} Q${x + w},${y} ${x + w},${y + rr} V${y + h} Z`;
}

function Tooltip({ x, y, children, containerWidth }: { x: number; y: number; children: ReactNode; containerWidth: number }) {
  const flip = x > containerWidth - 150;
  return (
    <div
      className="pointer-events-none absolute z-10 min-w-[8rem] rounded-xl bg-ink px-3 py-2 text-xs text-white shadow-lift"
      style={{ left: flip ? undefined : x + 12, right: flip ? containerWidth - x + 12 : undefined, top: Math.max(0, y - 10) }}
    >
      {children}
    </div>
  );
}

/* ───────────────────────── Card wrapper with chart/table toggle ───────────────────────── */

export function ChartCard({
  title,
  subtitle,
  legend,
  table,
  children,
  className = "",
}: {
  title: string;
  subtitle?: string;
  legend?: { label: string; color: string }[];
  table: { columns: string[]; rows: (string | number)[][] };
  children: ReactNode;
  className?: string;
}) {
  const [showTable, setShowTable] = useState(false);
  return (
    <section className={`rounded-[1.75rem] bg-white p-6 ring-1 ring-slate-900/5 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{title}</h3>
          {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
        </div>
        <button
          onClick={() => setShowTable((s) => !s)}
          title={showTable ? "Show chart" : "Show as table"}
          aria-label={showTable ? "Show chart" : "Show as table"}
          className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-ink"
        >
          {showTable ? <BarChart3 size={16} /> : <Table2 size={16} />}
        </button>
      </div>

      {legend && legend.length > 1 && !showTable && (
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
          {legend.map((l) => (
            <li key={l.label} className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: l.color }} />
              {l.label}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4">
        {showTable ? (
          <div className="max-h-64 overflow-auto rounded-xl ring-1 ring-slate-100">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-slate-50 text-xs font-semibold text-slate-500">
                <tr>{table.columns.map((c) => <th key={c} className="px-3 py-2">{c}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {table.rows.map((r, i) => (
                  <tr key={i}>{r.map((v, j) => <td key={j} className={`px-3 py-2 ${j > 0 ? "tabular-nums" : ""}`}>{v}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          children
        )}
      </div>
    </section>
  );
}

export function EmptyChart({ height = 200, message }: { height?: number; message: string }) {
  return (
    <div className="flex items-center justify-center rounded-2xl border border-dashed border-slate-200 text-sm text-slate-400" style={{ height }}>
      {message}
    </div>
  );
}

/* ───────────────────────── Vertical bar chart (one series) ───────────────────────── */

export function BarChart({
  data,
  color = SERIES[0],
  height = 200,
  valueLabel = "Count",
  highlightIndex,
}: {
  data: { label: string; tooltip?: string; value: number }[];
  color?: string;
  height?: number;
  valueLabel?: string;
  highlightIndex?: number;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  const pad = { top: 8, right: 4, bottom: 24, left: 28 };
  const innerW = Math.max(0, width - pad.left - pad.right);
  const innerH = height - pad.top - pad.bottom;
  const max = niceMax(Math.max(0, ...data.map((d) => d.value)));
  const slot = data.length ? innerW / data.length : 0;
  const barW = Math.max(4, Math.min(28, slot - 2 - slot * 0.35));
  const ticks = [0, max / 2, max];
  const labelEvery = Math.ceil(data.length / Math.max(1, Math.floor(innerW / 44)));

  return (
    <div ref={ref} className="relative" style={{ height }}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={`${valueLabel} bar chart`}>
          {ticks.map((t) => {
            const y = pad.top + innerH - (t / max) * innerH;
            return (
              <g key={t}>
                <line x1={pad.left} x2={width - pad.right} y1={y} y2={y} stroke="#e2e8f0" strokeDasharray={t === 0 ? undefined : "3 4"} />
                <text x={pad.left - 8} y={y + 4} textAnchor="end" className="fill-slate-400 text-[10px] tabular-nums">{t}</text>
              </g>
            );
          })}
          {data.map((d, i) => {
            const h = (d.value / max) * innerH;
            const x = pad.left + i * slot + (slot - barW) / 2;
            const y = pad.top + innerH - h;
            const dim = hover !== null && hover !== i;
            return (
              <g key={d.label + i}>
                <path d={barPath(x, y, barW, h)} fill={color} opacity={dim ? 0.35 : i === highlightIndex || hover === i ? 1 : 0.85} />
                {i % labelEvery === 0 && (
                  <text x={x + barW / 2} y={height - 6} textAnchor="middle" className={`text-[10px] ${i === highlightIndex ? "fill-ink font-semibold" : "fill-slate-400"}`}>
                    {d.label}
                  </text>
                )}
                {/* Hit target: the whole column */}
                <rect
                  x={pad.left + i * slot}
                  y={pad.top}
                  width={slot}
                  height={innerH}
                  fill="transparent"
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                />
              </g>
            );
          })}
        </svg>
      )}
      {hover !== null && data[hover] && (
        <Tooltip x={pad.left + hover * slot + slot / 2} y={pad.top + innerH - (data[hover].value / max) * innerH} containerWidth={width}>
          <p className="text-white/60">{data[hover].tooltip ?? data[hover].label}</p>
          <p className="mt-0.5 flex items-center gap-1.5 font-semibold">
            <span className="h-2 w-2 rounded-full" style={{ background: color }} />
            {data[hover].value} {valueLabel.toLowerCase()}
          </p>
        </Tooltip>
      )}
    </div>
  );
}

/* ───────────────────────── Line chart (up to 3 series, one axis) ───────────────────────── */

export function LineChart({
  labels,
  series,
  height = 220,
}: {
  labels: { short: string; long: string }[];
  series: { name: string; values: number[] }[];
  height?: number;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  const pad = { top: 12, right: 12, bottom: 24, left: 28 };
  const innerW = Math.max(0, width - pad.left - pad.right);
  const innerH = height - pad.top - pad.bottom;
  const max = niceMax(Math.max(0, ...series.flatMap((s) => s.values)));
  const n = labels.length;
  const xAt = (i: number) => pad.left + (n <= 1 ? innerW / 2 : (i / (n - 1)) * innerW);
  const yAt = (v: number) => pad.top + innerH - (v / max) * innerH;
  const ticks = [0, max / 2, max];

  function onMove(e: React.MouseEvent<SVGRectElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const rel = (e.clientX - box.left) / box.width;
    setHover(Math.max(0, Math.min(n - 1, Math.round(rel * (n - 1)))));
  }

  return (
    <div ref={ref} className="relative" style={{ height }}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label="Line chart">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.left} x2={width - pad.right} y1={yAt(t)} y2={yAt(t)} stroke="#e2e8f0" strokeDasharray={t === 0 ? undefined : "3 4"} />
              <text x={pad.left - 8} y={yAt(t) + 4} textAnchor="end" className="fill-slate-400 text-[10px] tabular-nums">{t}</text>
            </g>
          ))}
          {labels.map((l, i) => (
            <text key={l.long} x={xAt(i)} y={height - 6} textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"} className="fill-slate-400 text-[10px]">{l.short}</text>
          ))}

          {series.map((s, si) => {
            const pts = s.values.map((v, i) => `${xAt(i)},${yAt(v)}`).join(" ");
            const area = `M${xAt(0)},${yAt(0)} L${s.values.map((v, i) => `${xAt(i)},${yAt(v)}`).join(" L")} L${xAt(n - 1)},${yAt(0)} Z`;
            return (
              <g key={s.name}>
                {si === 0 && <path d={area} fill={SERIES[si]} opacity={0.08} />}
                <polyline points={pts} fill="none" stroke={SERIES[si]} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
              </g>
            );
          })}

          {hover !== null && (
            <g>
              <line x1={xAt(hover)} x2={xAt(hover)} y1={pad.top} y2={pad.top + innerH} stroke="#94a3b8" strokeDasharray="3 3" />
              {series.map((s, si) => (
                <circle key={s.name} cx={xAt(hover)} cy={yAt(s.values[hover])} r={4.5} fill={SERIES[si]} stroke="white" strokeWidth={2} />
              ))}
            </g>
          )}
          <rect x={pad.left} y={pad.top} width={innerW} height={innerH} fill="transparent" onMouseMove={onMove} onMouseLeave={() => setHover(null)} />
        </svg>
      )}
      {hover !== null && (
        <Tooltip x={xAt(hover)} y={pad.top} containerWidth={width}>
          <p className="text-white/60">{labels[hover].long}</p>
          {series.map((s, si) => (
            <p key={s.name} className="mt-1 flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: SERIES[si] }} />{s.name}</span>
              <span className="font-semibold tabular-nums">{s.values[hover]}</span>
            </p>
          ))}
        </Tooltip>
      )}
    </div>
  );
}

/* ───────────────────────── Horizontal bars (ranked categories) ───────────────────────── */

export function HBarChart({ data, color = SERIES[0], valueLabel = "Count" }: { data: { label: string; value: number }[]; color?: string; valueLabel?: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className="space-y-3" aria-label={`${valueLabel} by category`}>
      {data.map((d) => (
        <li key={d.label} className="group" title={`${d.label}: ${d.value}`}>
          <div className="mb-1 flex items-baseline justify-between text-sm">
            <span className="truncate font-medium text-slate-600">{d.label}</span>
            <span className="tabular-nums font-semibold text-ink">{d.value}</span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-100">
            <div
              className="h-full rounded-full transition-all duration-500 group-hover:opacity-100"
              style={{ width: `${Math.max(2, (d.value / max) * 100)}%`, background: color, opacity: 0.85 }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ───────────────────────── Segmented bar (one whole split into parts) ───────────────────────── */

export function SegmentedBar({ parts }: { parts: { label: string; value: number; color: string }[] }) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  const [hover, setHover] = useState<string | null>(null);
  const visible = parts.filter((p) => p.value > 0);
  return (
    <div>
      <div className="flex h-4 gap-[2px] overflow-hidden rounded-full bg-slate-100">
        {visible.map((p) => (
          <div
            key={p.label}
            title={`${p.label}: ${p.value} (${Math.round((p.value / total) * 100)}%)`}
            onMouseEnter={() => setHover(p.label)}
            onMouseLeave={() => setHover(null)}
            className="h-full transition-opacity first:rounded-l-full last:rounded-r-full"
            style={{ width: `${(p.value / total) * 100}%`, background: p.color, opacity: hover && hover !== p.label ? 0.4 : 1 }}
          />
        ))}
      </div>
      <ul className="mt-4 space-y-2">
        {parts.map((p) => (
          <li
            key={p.label}
            onMouseEnter={() => setHover(p.label)}
            onMouseLeave={() => setHover(null)}
            className={`flex items-center gap-2 rounded-lg px-1 text-sm transition ${hover === p.label ? "bg-slate-50" : ""}`}
          >
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: p.color }} />
            <span className="flex-1 text-slate-600">{p.label}</span>
            <span className="tabular-nums font-semibold text-ink">{p.value}</span>
            <span className="w-10 text-right tabular-nums text-xs text-slate-400">{total ? Math.round((p.value / total) * 100) : 0}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
