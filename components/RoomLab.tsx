"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Paw from "@/components/Paw";
import labs from "@/lib/labs";
import { createStage, type Stage, type View } from "@/lib/labs/stage";

const STOPS: { view: View; name: string }[] = [
  { view: "you", name: "You send" },
  { view: "site", name: "Website writes" },
  { view: "cat", name: "Cat checks" },
  { view: "answer", name: "Answer" },
];
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A lab in the 3D room: missions and a login form on the left, and what really happens with your text on the right. Nothing leaves this page. */
const RoomLab = ({ id }: { id: string }) => {
  const lab = labs.find((l) => l.id === id)!, asIs = lab.fixes[0].id;
  const [at, setAt] = useState(0);
  const [fields, setFields] = useState(lab.missions[0].fields);
  const [fix, setFix] = useState(lab.missions[0].fix ?? asIs);
  const [view, setView] = useState<View>("room");
  const [sent, setSent] = useState<"no" | "going" | "done">("no");
  const [won, setWon] = useState<number[]>([]);
  const [hints, setHints] = useState(0);
  const [drawn, setDrawn] = useState(true);
  const room = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const verdict = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const pick = useRef<(view: View) => void>(() => {});
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const mission = lab.missions[at], last = at === lab.missions.length - 1;
  const result = lab.run(fields, fix);
  const solved = sent === "done" && mission.done(result, fields, fix);

  useEffect(() => {
    const made = createStage(room.current!, {
      records: lab.records,
      covered: () => (panel.current && getComputedStyle(panel.current).position === "absolute" ? panel.current.offsetWidth : 0),
      pick: (next) => pick.current(next),
    });
    stage.current = made;
    setDrawn(!!made);
    return () => {
      clearTimeout(timer.current);
      made?.destroy();
    };
  }, [lab]);

  useEffect(() => stage.current?.build(lab.run(fields, fix)), [lab, fields, fix]);
  useEffect(() => {
    if (sent === "done") verdict.current?.scrollIntoView({ block: "nearest" });
  }, [sent]);

  const look = (next: View, play = false) => {
    setView(next);
    stage.current?.view(next, play);
  };

  useEffect(() => {
    pick.current = (next) => sent !== "going" && look(next, sent === "done");
  });

  /** New text or new code: back to the wall of blocks. */
  const change = (nextFields: string[], nextFix = fix) => {
    clearTimeout(timer.current);
    setFields(nextFields);
    setFix(nextFix);
    setSent("no");
    if (view !== "site") look("site");
  };

  const arrive = (answer: ReturnType<typeof lab.run>, typed: string[], code: string) => {
    clearTimeout(timer.current);
    look("answer", true);
    setSent("done");
    if (mission.done(answer, typed, code)) setWon((w) => (w.includes(at) ? w : [...w, at]));
  };

  const send = (typed = fields, code = fix) => {
    clearTimeout(timer.current);
    const answer = lab.run(typed, code);
    if (!stage.current || still()) return arrive(answer, typed, code);
    setSent("going");
    look("you", true);
    timer.current = setTimeout(() => {
      look("site", true);
      timer.current = setTimeout(() => {
        look("cat", true);
        timer.current = setTimeout(() => arrive(answer, typed, code), answer.error ? 2600 : 1900 + lab.records.length * 750);
      }, 3000);
    }, 1600);
  };

  const go = (to: number) => {
    clearTimeout(timer.current);
    const next = lab.missions[to];
    setAt(to);
    setHints(0);
    setSent("no");
    setFields(next.fields);
    setFix(next.fix ?? asIs);
    look(to ? "site" : "room");
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "nearest" });
  };

  const showMe = () => {
    const code = mission.fixAnswer ?? fix;
    change(mission.answer, code);
    send(mission.answer, code);
  };

  const attack = result.attack || !!result.error;
  const caption: React.ReactNode =
    view === "room" ? "You write to a website. The website asks the cat. Drag to look around, or click one."
      : view === "you" ? (
        <>
          You send{" "}
          {fields.map((f, i) => (
            <React.Fragment key={lab.fields[i]}>
              {i > 0 && " and "}
              <code className="whitespace-pre-wrap text-amber-400">{f || "nothing"}</code>
            </React.Fragment>
          ))}
        </>
      )
        : view === "site" ? result.story.site
          : view === "cat" ? (result.error ? result.story.cat : sent === "going" ? "Does this record fit the command? The cat checks them one by one." : result.story.cat)
            : result.story.answer;
  const miss = sent === "done" && !solved ? mission.miss?.(result, fields, fix) || (mission.fixAnswer && fix !== mission.fixAnswer ? lab.fixes.find((f) => f.id === fix)?.verdict : "") || "Not there yet. Change your text and send it again." : "";

  return (
    <div className="relative overflow-clip [font-variant-ligatures:none] lg:h-[max(30rem,calc(100svh-5rem))]">
      <div
        ref={room}
        className={`relative overflow-hidden bg-gray-950 max-lg:sticky max-lg:top-20 max-lg:z-10 lg:absolute lg:inset-0 ${drawn ? "h-[44svh] min-h-64 lg:h-auto" : "max-lg:hidden"}`}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center px-4 pt-2 lg:left-[30rem] lg:pt-6">
          <p role="status" className={`max-w-[46rem] bg-gray-950/80 px-3 text-center text-base font-bold leading-snug lg:text-2xl ${attack && view !== "room" && view !== "you" ? "text-red-400" : "text-gray-50"}`}>
            {view === "cat" && <span className="text-gray-400">The cat: </span>}
            {caption}
          </p>
        </div>
        <div className="absolute inset-x-0 bottom-0 flex justify-center lg:bottom-5 lg:left-[30rem]">
          <ol className="flex bg-gray-950/85" aria-label="Follow the command">
            {STOPS.map((s, i) => (
              <li key={s.view}>
                <button
                  type="button"
                  disabled={sent === "going"}
                  onClick={() => look(s.view, sent === "done")}
                  aria-current={view === s.view ? "step" : undefined}
                  className="min-h-11 border-b-[3px] border-gray-700 px-2.5 whitespace-nowrap text-[0.8rem] font-bold text-gray-300 enabled:hover:text-white aria-[current]:border-amber-400 aria-[current]:text-amber-400 max-[374px]:px-1.5 max-[374px]:text-xs sm:px-5 sm:text-base lg:max-xl:px-3"
                >
                  <span className="max-sm:hidden">{i + 1}. </span>
                  {s.name}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div
        ref={panel}
        className="relative px-[clamp(1rem,3vw,3rem)] pb-16 pt-4 lg:absolute lg:inset-y-0 lg:left-0 lg:w-[30rem] lg:overflow-y-auto lg:pb-6 lg:pr-6 lg:pt-5"
      >
        <nav aria-label="Lab" className="flex flex-wrap items-center gap-x-4">
          <Link href="/paths/labs" className="link inline-flex min-h-11 items-center">
            All labs
          </Link>
          <h1 className="font-bold text-gray-300">{lab.title}</h1>
        </nav>
        <ol className="-ml-2.5 flex" aria-label="Missions">
          {lab.missions.map((m, i) => (
            <li key={m.tab}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === at ? "step" : undefined}
                aria-label={`Mission ${i + 1}: ${m.tab}${won.includes(i) ? " (done)" : ""}`}
                title={m.tab}
                className={`flex h-12 w-12 items-center justify-center rounded hover:bg-gray-800 ${won.includes(i) ? "text-amber-400" : i === at ? "text-gray-50" : "text-gray-600"}`}
              >
                <Paw className={i === at ? "h-9 w-9" : "h-6 w-6"}>
                  {i === at && (
                    <text x="50" y="79" textAnchor="middle" className="fill-gray-950 text-[2.4rem] font-extrabold">
                      {i + 1}
                    </text>
                  )}
                </Paw>
              </button>
            </li>
          ))}
        </ol>

        <h2 ref={heading} tabIndex={-1} className="mt-3 scroll-mt-[calc(44svh+6rem)] text-[clamp(2rem,3vw,2.75rem)] font-extrabold leading-[1.02] tracking-[-0.04em] outline-none lg:scroll-mt-24">
          {mission.title}
        </h2>

        {solved ? null : <p className="mt-3 text-lg leading-relaxed text-gray-200">{mission.text}</p>}

        {last && !solved && (
          <fieldset className="mt-4 border-t border-gray-700">
            <legend className="sr-only">The website&apos;s code</legend>
            {lab.fixes.map((f) => (
              <label key={f.id} className={`flex min-h-12 cursor-pointer items-start gap-3 border-b border-gray-700 py-2.5 ${fix === f.id ? "text-amber-400" : "text-gray-300 hover:text-white"}`}>
                <input type="radio" name="fix" checked={fix === f.id} onChange={() => change(fields, f.id)} className="mt-1 h-4 w-4 shrink-0 accent-amber-400" />
                <code className="min-w-0 break-words text-sm font-semibold leading-relaxed">{f.code}</code>
              </label>
            ))}
          </fieldset>
        )}

        <form
          className="mt-4"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          {lab.fields.map((label, i) => (
            <div key={label} className="prompt mb-1.5 font-mono text-lg font-semibold">
              <label htmlFor={`field-${i}`} className="w-28 shrink-0 text-amber-400">
                {label}:
              </label>
              <input
                id={`field-${i}`}
                value={fields[i]}
                onChange={(e) => change(fields.map((f, j) => (j === i ? e.target.value : f)))}
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                maxLength={60}
                className="h-12"
              />
            </div>
          ))}
          <div className="mt-4 flex flex-wrap gap-3">
            {sent === "going" ? (
              // Keys: reusing one button would turn Skip into Send mid-click and send again
              <button key="skip" type="button" onClick={() => arrive(result, fields, fix)} className="btn-quiet">
                Skip to the answer
              </button>
            ) : (
              <button key="send" className={solved ? "btn-quiet" : "btn-primary"}>{solved ? "Send again" : "Send"}</button>
            )}
            {!solved && sent !== "going" && (
              <button type="button" className="btn-quiet" onClick={() => (hints < mission.hints.length ? setHints(hints + 1) : showMe())}>
                {hints === 0 ? "Hint" : hints < mission.hints.length ? "Another hint" : "Show me"}
              </button>
            )}
            {solved && !last && (
              <button type="button" className="btn-primary" onClick={() => go(at + 1)}>
                Next mission
              </button>
            )}
          </div>
        </form>

        <div ref={verdict} className="mt-4 scroll-mb-6 scroll-mt-[calc(44svh+6rem)] lg:scroll-mt-6" aria-live="polite">
          {!solved && hints > 0 && (
            <ul className="space-y-1.5 border-l-4 border-gray-600 pl-4 text-gray-200">
              {mission.hints.slice(0, hints).map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          )}
          {miss && <p className="mt-3 text-lg font-bold text-red-400">{miss}</p>}
          {solved && (
            <>
              <p className="text-xl font-extrabold text-amber-400">{last ? "Hole closed." : "You did it. Here is why it worked."}</p>
              <p className="mt-1.5 text-lg leading-relaxed text-gray-200">{mission.learned}</p>
            </>
          )}
          {solved && last && (
            <>
              <h3 className="mt-5 text-xl font-extrabold">What to remember</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 leading-relaxed text-gray-200 marker:text-amber-400">
                {lab.takeaways.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <Link href={lab.challenge.href} className="btn-primary mt-5">
                Now a real one: {lab.challenge.title}
              </Link>
            </>
          )}
        </div>

        {/* The same command in words, for screen readers and where the room can't be drawn */}
        <div className={drawn ? "sr-only" : "mt-5 font-mono"}>
          <p>The command: {result.blocks.map((b) => b.text).join(" ")}</p>
          {sent === "done" && result.rows.length > 0 && (
            <ul>
              {lab.records.map(([who, secret], i) => (
                <li key={who}>
                  {who}: {result.rows[i].hit ? `opens, ${secret}` : "stays shut"} {result.rows[i].why && `(${result.rows[i].why})`}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoomLab;
