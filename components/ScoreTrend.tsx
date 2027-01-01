"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { CatHead, COATS } from "@/components/LongCats";
import { scoreAt, scoreLine, type Solve } from "@/lib/scoreLine";

interface Player {
  name: string;
  totalScore: number;
  history?: Solve[];
}

const TOP = 24;
const BOTTOM = 34;
const LEFT = 48;
const DAY = 86400000;

const date = (t: number, options: Intl.DateTimeFormatOptions) => new Date(t).toLocaleDateString("en-GB", options);

/** Round steps for the scale, at most five of them. */
const niceStep = (max: number) => {
  const size = 10 ** Math.floor(Math.log10(max / 4));
  return [1, 2, 5, 10].map((k) => Math.max(1, k * size)).find((step) => max / step <= 5)!;
};

/** How the scores of the first five grew. `now` is when the scores were read. */
const ScoreTrend = ({ players, now }: { players: Player[]; now: number }) => {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [at, setAt] = useState<number | null>(null);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);

  const lines = useMemo(
    () =>
      players
        .slice(0, COATS.length)
        .map((p, i) => ({ name: p.name, total: p.totalScore, color: COATS[i], points: scoreLine(p.history ?? [], p.totalScore) }))
        .filter((l) => l.points.length > 0),
    [players]
  );
  const moments = useMemo(() => [...new Set(lines.flatMap((l) => l.points.map((p) => p.t)))].sort((a, b) => a - b), [lines]);
  if (lines.length === 0) return null;

  const wide = width >= 720;
  const height = wide ? 440 : 300;
  const right = wide ? 210 : 30;
  const start = moments[0];
  const max = Math.max(1, ...lines.map((l) => l.total));
  const step = niceStep(max);
  const x = (t: number) => LEFT + ((t - start) / Math.max(1, now - start)) * (width - LEFT - right);
  const y = (score: number) => TOP + (1 - score / max) * (height - TOP - BOTTOM);

  // Names stand beside the ends of their lines, pushed apart where scores are close
  const names = lines.map((l) => ({ ...l, y: y(l.total) })).sort((a, b) => a.y - b.y);
  names.forEach((n, i) => { if (i) n.y = Math.max(n.y, names[i - 1].y + 44); });

  const months: number[] = [];
  const every = Math.max(1, Math.ceil((now - start) / (30 * DAY) / (wide ? 7 : 3)));
  for (const d = new Date(start); ; ) {
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    d.setMonth(d.getMonth() + every);
    if (d.getTime() > now - (now - start) * 0.06) break;
    months.push(d.getTime());
  }

  const ends = Array.from({ length: 64 }, (_, i) => {
    const d = new Date(now);
    return Math.min(now, new Date(d.getFullYear(), d.getMonth() - i + 1, 1).getTime() - 1);
  }).filter((t) => t >= start);

  const point = (e: React.PointerEvent<SVGSVGElement>) => {
    const t = start + ((e.clientX - e.currentTarget.getBoundingClientRect().left - LEFT) / (width - LEFT - right)) * (now - start);
    setAt(moments.reduce((best, m) => (Math.abs(m - t) < Math.abs(best - t) ? m : best)));
  };
  const key = (e: React.KeyboardEvent) => {
    const move = { ArrowLeft: -1, ArrowRight: 1, PageUp: -10, PageDown: 10 }[e.key];
    if (e.key === "Escape") setAt(null);
    if (!move) return;
    e.preventDefault();
    const i = at === null ? moments.length : moments.indexOf(at);
    setAt(moments[Math.max(0, Math.min(moments.length - 1, i + move))]);
  };
  const shown = at !== null && moments.includes(at) ? at : null;

  return (
    <figure>
      <figcaption>
        <h2 className="heading">Score over time</h2>
        <p className="mt-3 max-w-prose text-lg text-gray-300">
          How the first {lines.length} grew. Each flag they took counts for its share of today&apos;s score.
        </p>
      </figcaption>
      <ul className={`mt-5 flex flex-wrap gap-x-6 gap-y-2 font-semibold ${wide ? "sr-only" : ""}`}>
        {lines.map((l) => (
          <li key={l.name} className="flex items-center gap-2">
            <CatHead color={l.color} className="h-5 w-5" />
            {l.name}
          </li>
        ))}
      </ul>
      <div ref={box} className="relative mt-6" style={{ height }}>
        {width > 0 && (
          <svg
            width={width}
            height={height}
            role="img"
            tabIndex={0}
            aria-label={`Line chart of the score over time. Today: ${lines.map((l) => `${l.name} ${l.total}`).join(", ")}. Left and right arrow keys read it flag by flag.`}
            className="block touch-pan-y"
            onPointerMove={point}
            onPointerDown={point}
            onPointerLeave={() => setAt(null)}
            onKeyDown={key}
            onBlur={() => setAt(null)}
          >
            {Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step).map((score) => (
              <g key={score}>
                <line x1={LEFT} x2={width - right} y1={y(score)} y2={y(score)} className="stroke-gray-700" />
                <text x={LEFT - 10} y={y(score)} dy="0.35em" textAnchor="end" className="fill-gray-300 text-sm tabular-nums">
                  {score.toLocaleString()}
                </text>
              </g>
            ))}
            {months.map((t) => (
              <text key={t} x={x(t)} y={height - 8} textAnchor="middle" className="fill-gray-300 text-sm">
                {date(t, { month: "short", year: "2-digit" })}
              </text>
            ))}
            <text x={x(now)} y={height - 8} textAnchor="end" className="fill-gray-300 text-sm">
              today
            </text>
            {/* The leader is drawn last, on top */}
            {[...lines].reverse().map((l) => (
              <path
                key={l.name}
                d={`M${x(start)} ${y(0)}${l.points.map((p) => `H${x(p.t).toFixed(1)}V${y(p.score).toFixed(1)}`).join("")}H${x(now)}`}
                fill="none"
                stroke={l.color}
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
            ))}
            {[...lines].reverse().map((l) => (
              <CatHead key={l.name} color={l.color} x={x(now) - 4} y={y(l.total) - 15} width={28} height={26} />
            ))}
            {wide &&
              names.map((n) => (
                <g key={n.name}>
                  <path d={`M${x(now) + 27} ${y(n.total)}L${x(now) + 38} ${n.y}`} stroke={n.color} fill="none" />
                  <text x={x(now) + 44} y={n.y - 3} className="fill-gray-50 text-base font-bold">
                    {n.name.length > 18 ? `${n.name.slice(0, 17)}…` : n.name}
                  </text>
                  <text x={x(now) + 44} y={n.y + 15} className="fill-gray-300 text-sm tabular-nums">
                    {n.total.toLocaleString()} points
                  </text>
                </g>
              ))}
            {shown !== null && (
              <g>
                <line x1={x(shown)} x2={x(shown)} y1={TOP} y2={height - BOTTOM} className="stroke-gray-400" />
                {lines.map((l) => (
                  <circle key={l.name} cx={x(shown)} cy={y(scoreAt(l.points, shown))} r={5} fill={l.color} className="stroke-gray-950" strokeWidth={2} />
                ))}
              </g>
            )}
          </svg>
        )}
        {shown !== null && (
          <div
            role="status"
            className="pointer-events-none absolute top-0 w-56 border border-gray-500 bg-gray-900 p-3"
            style={{ left: Math.max(0, x(shown) > width / 2 ? x(shown) - 240 : Math.min(width - 224, x(shown) + 16)) }}
          >
            <p className="text-sm text-gray-300">{date(shown, { day: "numeric", month: "long", year: "numeric" })}</p>
            <ul className="mt-1">
              {[...lines]
                .sort((a, b) => scoreAt(b.points, shown) - scoreAt(a.points, shown))
                .map((l) => (
                  <li key={l.name} className="flex items-center gap-2 text-sm">
                    <span className="h-0.5 w-4 shrink-0" style={{ background: l.color }} />
                    <span className="min-w-0 flex-1 truncate">{l.name}</span>
                    <b className="tabular-nums">{scoreAt(l.points, shown).toLocaleString()}</b>
                  </li>
                ))}
            </ul>
          </div>
        )}
      </div>
      <details className="mt-3">
        <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold underline decoration-amber-400 decoration-2 underline-offset-4">Show the numbers, month by month</summary>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Scores by month">
          <table className="mt-2 w-full min-w-[40rem] text-left tabular-nums">
            <thead>
              <tr className="border-b border-gray-500">
                <th className="py-2 pr-4 font-semibold">End of</th>
                {lines.map((l) => (
                  <th key={l.name} className="py-2 pr-4 font-semibold">
                    {l.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ends.map((t, i) => (
                <tr key={t} className="border-b border-gray-700">
                  <th className="py-2 pr-4 font-normal">{i ? date(t, { month: "long", year: "numeric" }) : "Today"}</th>
                  {lines.map((l) => (
                    <td key={l.name} className="py-2 pr-4">
                      {scoreAt(l.points, t).toLocaleString()}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
};

export default ScoreTrend;
