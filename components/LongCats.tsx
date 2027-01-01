"use client";
import React, { useEffect, useRef } from "react";
import Link from "next/link";

// First to fifth keep their colour in the chart below. Every pair stays apart for colour-blind readers.
export const COATS = ["#feb201", "#4f8fd0", "#ee4b36", "#f6efe1", "#7fcfa6"];
const INK = "#0a0d10";

export const CatHead = ({ color, className = "", ...rest }: { color: string } & React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="-44 -48 88 82" className={`overflow-visible ${className}`} aria-hidden="true" {...rest}>
    <path fill={color} stroke={INK} strokeWidth="5" paintOrder="stroke" d="M-34-14L-31-46L-10-29Q0-32 10-29L31-46L34-14Q36 24 0 24T-34-14z" />
    <g fill={INK}>
      <circle cx="-14" cy="-6" r="8" />
      <circle cx="14" cy="-6" r="8" />
      <path d="M-4 5h8l-4 5z" />
    </g>
    <g className="pupil" fill="#fff">
      <circle cx="-14" cy="-6" r="3" />
      <circle cx="14" cy="-6" r="3" />
    </g>
  </svg>
);

interface Player {
  name: string;
  slug: string;
  totalScore: number;
}

/** The best players as cats. The longer the cat, the higher the score; `note` goes under each. */
function LongCats<T extends Player>({ players, note }: { players: T[]; note?: (player: T) => React.ReactNode }) {
  const list = useRef<HTMLOListElement>(null);

  // Their eyes follow the pointer
  useEffect(() => {
    const follow = (e: PointerEvent) =>
      list.current?.querySelectorAll<SVGGElement>(".pupil").forEach((pupil) => {
        const r = pupil.ownerSVGElement!.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, l = Math.hypot(x, y) || 1;
        pupil.setAttribute("transform", `translate(${(x / l) * 4} ${(y / l) * 4})`);
      });
    window.addEventListener("pointermove", follow, { passive: true });
    return () => window.removeEventListener("pointermove", follow);
  }, []);

  const best = Math.max(1, players[0]?.totalScore ?? 1);
  return (
    <ol ref={list} className="space-y-3">
      {players.map((p, i) => {
        const color = COATS[i % COATS.length];
        const leg = "absolute bottom-0 h-[18px] w-[11px] rounded-b-lg lg:h-[26px] lg:w-[15px]";
        return (
          <li key={`${p.slug}-${i}`}>
            <div
              className="relative h-[66px] w-[calc(222px+(100%-222px)*var(--length))] text-gray-950 lg:h-[92px]"
              style={{ "--length": Math.max(0, p.totalScore / best) } as React.CSSProperties}
            >
              <svg viewBox="0 0 60 60" className="absolute left-0 top-0 h-11 w-11 overflow-visible lg:h-[60px] lg:w-[60px]" aria-hidden="true">
                <path d="M48 42C24 48 8 38 14 8" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" />
              </svg>
              {["left-[34px] lg:left-[52px]", "left-[50px] lg:left-[74px]", "right-[58px] lg:right-[76px]", "right-[42px] lg:right-[54px]"].map((at) => (
                <i key={at} className={`${leg} ${at}`} style={{ background: color }} />
              ))}
              <div
                className="absolute bottom-[13px] left-[22px] right-[34px] top-[14px] flex items-center gap-2 rounded-l-[34px] pl-[18px] pr-8 text-[15px] font-extrabold tracking-tight lg:bottom-[18px] lg:left-[30px] lg:right-[46px] lg:top-5 lg:gap-3 lg:pl-7 lg:pr-12 lg:text-[clamp(1.1rem,1.9vw,1.75rem)]"
                style={{ background: color }}
              >
                <Link href={`/user/${encodeURIComponent(p.slug)}`} className="min-w-0 truncate py-2 underline-offset-4 outline-gray-950 hover:underline">
                  <span className="sr-only">{i + 1}. </span>
                  {p.name}
                </Link>
                <span className="tabular-nums">{p.totalScore.toLocaleString()}</span>
              </div>
              <CatHead color={color} className="absolute right-0 top-0 h-[60px] w-16 lg:h-[82px] lg:w-[88px]" />
            </div>
            {note && <div className="pl-[22px] pt-1 text-gray-300 lg:pl-[30px]">{note(p)}</div>}
          </li>
        );
      })}
    </ol>
  );
}

export default LongCats;
