"use client";
import React, { useEffect, useRef, useState } from "react";
import { createStage, type Stage } from "@/lib/labs/stage";
import type { Rules, View } from "@/lib/labs/types";
import { fixOf, playAnswer, type WrittenLab } from "@/lib/labs/written";
import { still, Words } from "@/components/RoomLab";

/** What players get to see of one step while it is being written, with the real 3D room. */
const LabPreview = ({ lab, at, rules, onNext }: { lab: WrittenLab; at: number; rules: Rules; onNext: () => void }) => {
  const s = lab.steps[at], next = lab.steps[at + 1];
  const [sent, setSent] = useState<"no" | "going" | "done">("no");
  const [picked, setPicked] = useState(-1);
  const [view, setView] = useState<View>("room");
  const [drawn, setDrawn] = useState(true);
  const room = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pick = useRef<(view: View) => void>(() => {});
  // The room keeps reading this list, so a new name shows up on its drawer
  const records = useRef(rules.records.map((r): [string, string] => [...r]));

  const answering = sent !== "no", fields = answering ? s.answer : s.fields, fix = answering ? fixOf(lab, s) : s.fix;
  const result = rules.run(fields, fix);
  const solved = sent === "done" && playAnswer(lab, s, rules).ok;

  const look = (to: View, play = true) => {
    setView(to);
    stage.current?.view(to, play);
  };

  useEffect(() => {
    const made = createStage(room.current!, { records: records.current, covered: () => 0, pick: (to) => pick.current(to) });
    stage.current = made;
    setDrawn(!!made);
    return () => {
      clearTimeout(timer.current);
      made?.destroy();
    };
  }, []);
  useEffect(() => {
    pick.current = (to) => sent !== "going" && look(to);
  });

  const again = () => {
    clearTimeout(timer.current);
    setSent("no");
    setPicked(-1);
    stage.current?.build(rules.run(s.fields, s.fix));
    look(s.kind === "do" ? "site" : s.view);
  };
  // Anything that changes what happens in the room starts the step over; new words don't
  useEffect(() => {
    rules.records.forEach((r, i) => Object.assign(records.current[i], r));
    again();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, rules, s.kind, s.fields, s.fix, s.view, s.answer, s.goal, s.who, s.right, s.options.length]);

  const play = () => {
    clearTimeout(timer.current);
    const answer = rules.run(s.answer, fixOf(lab, s));
    stage.current?.build(answer);
    const arrive = () => {
      look("answer");
      setSent("done");
    };
    setSent("going");
    if (!stage.current || still()) return arrive();
    look("you");
    timer.current = setTimeout(() => {
      look("site");
      timer.current = setTimeout(() => {
        look("cat");
        timer.current = setTimeout(arrive, answer.error ? 2600 : 4900);
      }, 2200);
    }, 1500);
  };

  const caption = view === "room" ? "You write to a website. The website asks the cat." : view === "you" ? `You send ${fields.map((f) => f || "nothing").join(" and ")}` : result.story[view];
  const small = "!min-h-11 px-3 text-sm";
  return (
    <div className="min-w-0">
      <div className="xl:sticky xl:top-24">
        <div className="mb-1.5 flex items-center justify-between">
          <p className="font-semibold">What players see</p>
          <button type="button" onClick={again} className="link inline-flex min-h-11 items-center text-sm">
            Start over
          </button>
        </div>
        <div className="overflow-hidden rounded border border-gray-700">
          <div ref={room} className={`relative h-80 overflow-hidden bg-gray-950 ${drawn ? "" : "hidden"}`}>
            <p className={`pointer-events-none absolute inset-x-0 top-0 z-10 break-words bg-gray-950/80 px-3 py-2 text-center text-sm font-bold ${(result.attack || result.error) && view !== "room" && view !== "you" ? "text-red-400" : ""}`}>{caption}</p>
          </div>
          <div className="break-words border-t border-gray-700 p-4">
            <p className="text-sm font-semibold text-gray-300">
              Step {at + 1} of {lab.steps.length}: {lab.steps.slice(0, at + 1).filter((x) => x.chapter).pop()?.chapter ?? "no chapter yet"}
            </p>
            <h3 className="mt-1 text-2xl font-extrabold leading-tight">{s.title || <span className="text-gray-400">No title yet</span>}</h3>
            {solved ? (
              <>
                <p className="mt-2 font-extrabold text-amber-400">{s.goal === "refused" ? "Hole closed." : "You did it. Here is why it worked."}</p>
                <p className="mt-1">{s.learned}</p>
              </>
            ) : (
              <p className="mt-2 whitespace-pre-line text-gray-200">
                <Words>{s.text}</Words>
              </p>
            )}
            {s.kind === "ask" && (
              <div className="mt-3 space-y-2">
                {s.options.map((o, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={picked === i}
                    onClick={() => {
                      setPicked(i);
                      if (i === s.right) look("cat");
                    }}
                    className={`block min-h-11 w-full rounded border-2 px-3 py-1.5 text-left font-bold ${picked !== i ? "border-gray-600" : i === s.right ? "border-amber-400 bg-amber-400 text-gray-950" : "border-red-400 text-red-400"}`}
                  >
                    {o.text || "Empty answer"}
                  </button>
                ))}
                {picked >= 0 && <p>{s.options[picked]?.why}</p>}
              </div>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              {s.kind === "do" && !solved && (
                <button type="button" onClick={play} disabled={sent === "going"} className={`btn-primary ${small}`}>
                  Play the answer
                </button>
              )}
              {next && (s.kind === "read" || solved || (s.kind === "ask" && picked === s.right)) && (
                <button type="button" onClick={onNext} className={`btn-primary ${small}`}>
                  Next: {next.title || "no title yet"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LabPreview;
