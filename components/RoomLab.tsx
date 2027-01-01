"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Paw from "@/components/Paw";
import labs from "@/lib/labs";
import { readProgress, saveProgress } from "@/lib/labs/progress";
import { createStage, type Stage } from "@/lib/labs/stage";
import type { RoomLab as Lab, View } from "@/lib/labs/types";
import { useLabs } from "@/lib/labs/useLabs";
import { toLab, type WrittenLab } from "@/lib/labs/written";

const STOPS: { view: View; name: string }[] = [
  { view: "you", name: "You send" },
  { view: "site", name: "Website writes" },
  { view: "cat", name: "Cat checks" },
  { view: "answer", name: "Answer" },
];
/** Text with `code` in it. */
export const Words = ({ children }: { children: string }) => <>{children.split("`").map((part, i) => (i % 2 ? <code key={i} className="break-words text-amber-400">{part}</code> : part))}</>;
export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A lab in the 3D room: the lesson on the left, and what really happens with your text on the right. Nothing leaves this page. */
const RoomLab = ({ id, saved }: { id: string; saved?: { written: WrittenLab; challenge?: Lab["challenge"] } | null }) => {
  const lab = useMemo(() => (saved ? toLab(id, saved.written, saved.challenge) : labs.find((l) => l.id === id)!), [id, saved]);
  const all = useLabs(), here = all.findIndex((l) => l.id === id), next = here < 0 ? undefined : all[here + 1], asIs = lab.fixes[0].id;
  const [at, setAt] = useState(0);
  const [fields, setFields] = useState(lab.steps[0].fields);
  const [fix, setFix] = useState(lab.steps[0].fix ?? asIs);
  const [view, setView] = useState<View>("room");
  const [sent, setSent] = useState<"no" | "going" | "done">("no");
  const [won, setWon] = useState<string[]>([]);
  const [picked, setPicked] = useState(-1);
  const [hints, setHints] = useState(0);
  const [drawn, setDrawn] = useState(true);
  const room = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const verdict = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const steps = useRef<HTMLDetailsElement>(null);
  const pick = useRef<(view: View) => void>(() => {});
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const step = lab.steps[at], mission = step.kind === "do" ? step : null, last = at === lab.steps.length - 1;
  const chapter = lab.steps.slice(0, at + 1).filter((s) => s.chapter).pop()?.chapter;
  const result = lab.run(fields, fix);
  const solved = sent === "done" && !!mission?.done(result, fields, fix);
  const understood = step.kind === "ask" && !!step.options[picked]?.right;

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
    pick.current = (next) => sent !== "going" && look(next, !mission || sent === "done");
  });

  /** New text or new code: back to the wall of blocks. */
  const change = (nextFields: string[], nextFix = fix) => {
    clearTimeout(timer.current);
    setFields(nextFields);
    setFix(nextFix);
    setSent("no");
    if (view !== "site") look("site");
  };

  const finish = () => {
    const done = won.includes(step.tab) ? won : [...won, step.tab];
    setWon(done);
    saveProgress(id, { done, at: step.tab });
  };

  const arrive = (answer: ReturnType<typeof lab.run>, typed: string[], code: string) => {
    clearTimeout(timer.current);
    look("answer", true);
    setSent("done");
    if (mission?.done(answer, typed, code)) finish();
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

  const open = (to: number) => {
    clearTimeout(timer.current);
    const next = lab.steps[to];
    if (steps.current) steps.current.open = false;
    setPicked(-1);
    setAt(to);
    setHints(0);
    setSent("no");
    setFields(next.fields);
    setFix(next.fix ?? asIs);
    look(next.kind === "do" ? "site" : next.view, true);
  };

  const go = (to: number) => {
    const done = step.kind === "read" && to === at + 1 && !won.includes(step.tab) ? [...won, step.tab] : won;
    setWon(done);
    saveProgress(id, { done, at: lab.steps[to].tab });
    open(to);
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "nearest" });
  };

  // Carry on where they stopped
  useEffect(() => {
    const saved = readProgress(id);
    setWon(saved.done);
    const to = lab.steps.findIndex((s) => s.tab === saved.at);
    if (to > 0) open(to);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const answer = (i: number) => {
    setPicked(i);
    if (step.kind !== "ask" || !step.options[i].right) return;
    finish();
    look(step.show ?? "cat", true);
  };

  const showMe = () => {
    if (!mission) return;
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
  const miss = mission && sent === "done" && !solved ? mission.miss?.(result, fields, fix) || (mission.fixAnswer && fix !== mission.fixAnswer ? lab.fixes.find((f) => f.id === fix)?.verdict : "") || "Not there yet. Change your text and send it again." : "";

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
                  onClick={() => look(s.view, !mission || sent === "done")}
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
        <div className="mt-1 flex gap-1" aria-hidden="true">
          {lab.steps.map((s, i) => (
            <span key={s.tab} className={`h-1.5 flex-1 ${i === at ? "bg-gray-50" : won.includes(s.tab) ? "bg-amber-400" : "bg-gray-700"}`} />
          ))}
        </div>
        <details ref={steps} className="group">
          <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-4 font-bold text-gray-300 hover:text-white">
            <span>
              Step {at + 1} of {lab.steps.length}: {chapter}
            </span>
            <span className="link shrink-0 group-open:hidden">All steps</span>
            <span className="link hidden shrink-0 group-open:inline">Close</span>
          </summary>
          <ol className="mb-4 border-b border-gray-700 pb-3">
            {lab.steps.map((s, i) => (
              <li key={s.tab}>
                {s.chapter && <p className="pb-1 pt-3 font-extrabold text-gray-50">{s.chapter}</p>}
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === at ? "step" : undefined}
                  className={`flex min-h-11 w-full items-center gap-3 px-2 text-left font-semibold hover:bg-gray-800 hover:text-white lg:min-h-9 ${i === at ? "bg-gray-800 text-white" : "text-gray-300"}`}
                >
                  <Paw className={`h-5 w-5 shrink-0 ${won.includes(s.tab) ? "text-amber-400" : "text-gray-600"}`} />
                  {s.title}
                  {won.includes(s.tab) && <span className="sr-only"> (done)</span>}
                </button>
              </li>
            ))}
          </ol>
        </details>

        <h2 ref={heading} tabIndex={-1} className="mt-3 scroll-mt-[calc(44svh+6rem)] text-[clamp(1.9rem,2.7vw,2.5rem)] font-extrabold leading-[1.04] tracking-[-0.04em] outline-none lg:scroll-mt-24">
          {step.title}
        </h2>

        {!solved &&
          [step.text].flat().map((line, i) => (
            <p key={i} className="mt-3 text-lg leading-relaxed text-gray-200">
              <Words>{line}</Words>
            </p>
          ))}

        {step.kind === "read" && step.source && (
          <p className="mt-3 text-gray-300">
            Source:{" "}
            <a href={step.source.href} target="_blank" rel="noopener noreferrer" className="link">
              {step.source.name}
            </a>
          </p>
        )}

        {step.kind === "ask" && (
          <div className="mt-5 space-y-2.5">
            {step.options.map((o, i) => (
              <button
                key={i}
                type="button"
                onClick={() => answer(i)}
                disabled={understood}
                aria-pressed={picked === i}
                className={`block min-h-12 w-full rounded border-2 px-4 py-2.5 text-left text-lg font-bold ${picked !== i ? "border-gray-600 text-gray-50 enabled:hover:border-white disabled:text-gray-400" : o.right ? "border-amber-400 bg-amber-400 text-gray-950" : "border-red-400 text-red-400"}`}
              >
                {o.text}
              </button>
            ))}
            <p aria-live="polite" className="pt-1.5 text-lg leading-relaxed text-gray-200">
              {step.options[picked]?.why}
            </p>
          </div>
        )}

        {step.kind !== "do" && (
          <div className="mt-5 flex flex-wrap gap-3">
            {at > 0 && (
              <button type="button" className="btn-quiet" onClick={() => go(at - 1)}>
                Back
              </button>
            )}
            {(step.kind === "read" || understood) && (
              <button type="button" className="btn-primary" onClick={() => go(at + 1)}>
                Next: {lab.steps[at + 1].tab}
              </button>
            )}
          </div>
        )}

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

        {mission && (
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
                  Next: {lab.steps[at + 1].tab}
                </button>
              )}
            </div>
          </form>
        )}

        <div ref={verdict} className="mt-4 scroll-mb-6 scroll-mt-[calc(44svh+6rem)] lg:scroll-mt-6" aria-live="polite">
          {mission && !solved && hints > 0 && (
            <ul className="space-y-1.5 border-l-4 border-gray-600 pl-4 text-gray-200">
              {mission.hints.slice(0, hints).map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          )}
          {miss && <p className="mt-3 text-lg font-bold text-red-400">{miss}</p>}
          {mission && solved && (
            <>
              <p className="text-xl font-extrabold text-amber-400">{last ? "Hole closed." : "You did it. Here is why it worked."}</p>
              <p className="mt-1.5 text-lg leading-relaxed text-gray-200">{mission.learned}</p>
            </>
          )}
          {solved && last && (
            <>
              {lab.takeaways.length > 0 && (
                <>
                  <h3 className="mt-5 text-xl font-extrabold">What to remember</h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 leading-relaxed text-gray-200 marker:text-amber-400">
                    {lab.takeaways.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </>
              )}
              <div className="mt-5 flex flex-wrap gap-3">
                {lab.challenge && (
                  <Link href={lab.challenge.href} className="btn-primary">
                    Now a real one: {lab.challenge.title}
                  </Link>
                )}
                {next && (
                  <Link href={`/paths/labs/${next.id}`} className="btn-quiet">
                    Next lab: {next.title}
                  </Link>
                )}
              </div>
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
