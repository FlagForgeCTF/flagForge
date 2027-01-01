"use client";
import React, { useEffect, useMemo, useState } from "react";
import { AdminHead, Field, send, useList, useUnsaved } from "@/components/AdminParts";
import LabPreview from "@/components/LabPreview";
import { HOLES, MAX, newStep, playAnswer, problemsOf, VIEWS, type WrittenLab, type WrittenStep } from "@/lib/labs/written";

export interface OpenLab {
  /** Missing until it is saved for the first time */
  id?: string;
  slug?: string;
  lab: WrittenLab;
  published: boolean;
}

const KINDS: Record<WrittenStep["kind"], [name: string, about: string]> = {
  read: ["Read", "Explains one idea while the room shows it."],
  ask: ["Question", "People say what they think will happen. The right answer plays in the room."],
  do: ["Your turn", "People type it themselves."],
};
const replaced = <T,>(list: T[], at: number, item: T) => list.map((old, i) => (i === at ? item : old));

const Group = ({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) => (
  <fieldset className="min-w-0">
    <legend className="mb-1.5 font-semibold">{title}</legend>
    {children}
    {hint && <p className="mt-1.5 text-sm text-gray-300">{hint}</p>}
  </fieldset>
);

const Select = ({ options, onPick, ...props }: { options: [string | number, string][]; onPick: (value: string) => void } & React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select {...props} onChange={(e) => onPick(e.target.value)} className="field">
    {options.map(([id, name]) => (
      <option key={id} value={id}>
        {name}
      </option>
    ))}
  </select>
);

/** Writes one lab. Publishing waits until every step was played and works. */
const LabForm = ({ open, onClose }: { open: OpenLab; onClose: () => void }) => {
  const [lab, setLab] = useState(open.lab);
  const [saved, setSaved] = useState(open);
  const [at, setAt] = useState(0);
  const [showProblems, setShowProblems] = useState(false);
  const [message, setMessage] = useState({ text: "", bad: false });
  const [saving, setSaving] = useState(false);
  // A new object each time, so the same field can be asked for twice
  const [jump, setJump] = useState({ to: "" });
  const challenges = useList<{ _id: string; title: string }>("/api/admin/problems?limit=1000", "data");

  const hole = HOLES[lab.type], s = lab.steps[at], unsaved = lab !== saved.lab;
  const rules = useMemo(() => HOLES[lab.type].rules(lab.people), [lab.type, lab.people]);
  const problems = useMemo(() => problemsOf(lab), [lab]);
  const played = s.kind === "do" ? playAnswer(lab, s, rules) : null;
  useUnsaved(unsaved);

  useEffect(() => {
    const field = document.getElementById(jump.to);
    field?.focus({ preventScroll: true });
    field?.scrollIntoView({ block: "center" });
  }, [jump]);

  const change = (part: Partial<WrittenLab>) => {
    setLab({ ...lab, ...part });
    setMessage({ text: "", bad: false });
  };
  const setStep = (part: Partial<WrittenStep>) => change({ steps: replaced(lab.steps, at, { ...s, ...part }) });
  const setOption = (i: number, part: Partial<WrittenStep["options"][number]>) => setStep({ options: replaced(s.options, i, { ...s.options[i], ...part }) });

  const addStep = () => {
    change({ steps: [...lab.steps.slice(0, at + 1), newStep(lab.type, { fields: s.fields }), ...lab.steps.slice(at + 1)] });
    setAt(at + 1);
    setJump({ to: "step-title" });
  };
  const move = (by: number) => {
    change({ steps: replaced(replaced(lab.steps, at, lab.steps[at + by]), at + by, s) });
    setAt(at + by);
  };
  const removeStep = () => {
    if ((s.title || s.text) && !confirm(`Remove "${s.title || `step ${at + 1}`}" and everything in it?`)) return;
    change({ steps: lab.steps.filter((_, i) => i !== at) });
    setAt(Math.min(at, lab.steps.length - 2));
  };

  const close = () => {
    if (!unsaved || confirm("Close without saving? Your changes will be lost.")) onClose();
  };

  const save = async (published: boolean) => {
    if (!lab.title.trim()) {
      setJump({ to: "lab-title" });
      return setMessage({ text: "Give the lab a title first.", bad: true });
    }
    if (saved.published && !published && !confirm("Take this lab offline? Players can't open it until you publish it again.")) return;
    setSaving(true);
    setMessage({ text: "", bad: false });
    const { data, error } = await send(saved.id ? `/api/admin/labs/${saved.id}` : "/api/admin/labs", saved.id ? "PUT" : "POST", { ...lab, published });
    setSaving(false);
    if (error) return setMessage({ text: `${error} Your text is still here.`, bad: true });
    setSaved({ id: data.lab._id, slug: data.lab.slug, lab, published });
    setShowProblems(false);
    setMessage({ text: published ? "Published. Players see it now." : "Draft saved. Only admins can see it.", bad: false });
  };

  const typed = (name: "fields" | "answer", id: string, of: string) => (
    <div className={`grid gap-3 ${rules.fields.length > 1 ? "sm:grid-cols-2" : ""}`}>
      {rules.fields.map((label, i) => (
        <label key={label} className="block min-w-0">
          <span className="mb-1 block text-sm text-gray-300">
            {label}
            <span className="sr-only"> {of}</span>
          </span>
          <input id={`${id}-${i}`} value={s[name][i]} onChange={(e) => setStep({ [name]: replaced(s[name], i, e.target.value) })} maxLength={MAX.typed} autoComplete="off" autoCapitalize="none" spellCheck={false} className="field font-mono" />
        </label>
      ))}
    </div>
  );

  const names: [number, string][] = lab.people.map((p, i) => [i, p.name || `Record ${i + 1}`]);
  const real = challenges.list ?? [];
  const pickable: [string, string][] = [["", "No challenge"], ...real.map((c): [string, string] => [c._id, c.title])];
  if (lab.challenge && !real.some((c) => c._id === lab.challenge)) pickable.push([lab.challenge, challenges.list ? "A challenge that was deleted" : "Loading"]);

  return (
    <form onSubmit={(e) => e.preventDefault()} className="[font-variant-ligatures:none]">
      <AdminHead title={saved.lab.title || "New lab"} text={`${hole.name}. ${saved.published ? "Players see your changes when you publish them." : "Players see nothing until you publish it."}`}>
        <button type="button" onClick={close} className="link inline-flex min-h-11 items-center">
          All labs
        </button>
      </AdminHead>

      <div className="space-y-12 py-8">
        <section className="grid max-w-5xl gap-5 sm:grid-cols-2">
          <Field label="Title">
            <input id="lab-title" value={lab.title} onChange={(e) => change({ title: e.target.value })} maxLength={MAX.title} className="field" />
          </Field>
          <Field label="Real challenge at the end">
            <Select value={lab.challenge} options={pickable} onPick={(challenge) => change({ challenge })} />
          </Field>
          {saved.published && lab.title.trim().toLowerCase() !== saved.lab.title.trim().toLowerCase() && (
            <p role="status" className="font-semibold text-amber-400 sm:col-span-2">
              The page address follows the title. After you save, links to the old address stop working and players start this lab over.
            </p>
          )}
          <Field label="Description" hint="One or two sentences for the list of labs." className="sm:col-span-2">
            <textarea id="lab-about" value={lab.about} onChange={(e) => change({ about: e.target.value })} maxLength={MAX.about} rows={2} className="field py-2.5" />
          </Field>
        </section>

        <section>
          <h2 className="text-2xl font-extrabold">What the cat guards</h2>
          <p className="mt-1 text-gray-300">Four records, one for each drawer. Keep the secrets short, they have to fit on a drawer.</p>
          <table className="mt-5 w-full max-w-5xl text-left">
            <thead>
              <tr>
                {hole.columns.map(([key, label]) => (
                  <th key={key} className="pb-1.5 pr-3 align-bottom font-semibold">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lab.people.map((p, i) => (
                <tr key={i}>
                  {hole.columns.map(([key, label]) => (
                    <td key={key} className="pb-2 pr-3 max-sm:pr-1.5">
                      <input
                        id={`person-${i}-${key}`}
                        aria-label={`${label} of record ${i + 1}`}
                        value={p[key]}
                        onChange={(e) => change({ people: replaced(lab.people, i, { ...p, [key]: e.target.value }) })}
                        maxLength={MAX.person}
                        autoComplete="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        className="field font-mono max-sm:px-1.5 max-sm:text-sm"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {lab.type === "idor" && <p className="text-gray-300">Players are logged in as the owner of record 2.</p>}
        </section>

        <section>
          <h2 className="text-2xl font-extrabold">Steps</h2>
          <p className="mt-1 text-gray-300">Played in this order. Explain an idea, ask about it, then let people do it.</p>
          <div className="mt-5 grid gap-8 lg:grid-cols-2 xl:grid-cols-[15rem_minmax(0,1fr)_23rem]">
            <div className="min-w-0 lg:col-span-2 xl:col-span-1">
              <ol className="border-b border-gray-700">
                {lab.steps.map((step, i) => {
                  const bad = problems.some((p) => p.step === i);
                  return (
                    <li key={i}>
                      {step.chapter && <p className="break-words border-t border-gray-700 px-3 pb-1 pt-3 text-sm font-semibold text-gray-300">{step.chapter}</p>}
                      <div className={`border-t border-gray-700 ${i === at ? "bg-gray-900" : ""}`}>
                        <button
                          type="button"
                          onClick={() => setAt(i)}
                          aria-current={i === at ? "step" : undefined}
                          className="block min-h-12 w-full break-words px-3 py-2 text-left font-semibold leading-snug hover:text-amber-400 aria-[current]:text-amber-400"
                        >
                          {i + 1}. {step.title || "No title yet"}
                          <span className={`block text-sm ${bad ? "text-red-400" : "text-gray-300"}`}>
                            {KINDS[step.kind][0]}
                            {bad && ", needs fixing"}
                          </span>
                        </button>
                        {i === at && (
                          <div className="flex px-1 pb-1">
                            {(
                              [
                                ["Up", `Move step ${i + 1} up`, i === 0, () => move(-1)],
                                ["Down", `Move step ${i + 1} down`, i === lab.steps.length - 1, () => move(1)],
                                ["Remove", `Remove step ${i + 1}`, lab.steps.length === 1, removeStep],
                              ] as const
                            ).map(([name, label, off, act]) => (
                              <button key={name} type="button" aria-label={label} disabled={off} onClick={act} className={`min-h-11 rounded px-2 text-sm font-semibold hover:bg-gray-800 disabled:opacity-40 ${name === "Remove" ? "text-red-400" : ""}`}>
                                {name}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
              <button type="button" onClick={addStep} disabled={lab.steps.length >= MAX.steps} className="btn-quiet mt-4">
                Add a step
              </button>
            </div>

            <div className="min-w-0 space-y-5">
              <Group title={`Step ${at + 1} is`} hint={KINDS[s.kind][1]}>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(KINDS) as WrittenStep["kind"][]).map((kind) => (
                    <label
                      key={kind}
                      className={`inline-flex min-h-11 cursor-pointer items-center rounded border-2 px-4 font-bold has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-white ${s.kind === kind ? "border-amber-400 bg-amber-400 text-gray-950" : "border-gray-500 hover:border-amber-400"}`}
                    >
                      <input type="radio" name="kind" checked={s.kind === kind} onChange={() => setStep({ kind })} className="sr-only" />
                      {KINDS[kind][0]}
                    </label>
                  ))}
                </div>
              </Group>
              <Field label="Title">
                <input id="step-title" value={s.title} onChange={(e) => setStep({ title: e.target.value })} maxLength={MAX.title} className="field" />
              </Field>
              <Field label="New chapter starts here" hint="Leave empty to stay in the same chapter.">
                <input id="step-chapter" value={s.chapter} onChange={(e) => setStep({ chapter: e.target.value })} maxLength={MAX.chapter} className="field" />
              </Field>
              <Field label="Text" hint="Put code between backticks: `name = ?`. An empty line starts a new paragraph.">
                <textarea id="step-text" value={s.text} onChange={(e) => setStep({ text: e.target.value })} maxLength={MAX.text} rows={5} className="field py-2.5" />
              </Field>
              <Group title="What stands in the form" hint="The room shows the command this makes.">
                {typed("fields", "typed", "in the form")}
              </Group>
              {!(s.kind === "do" && s.goal === "refused") && (
                <Field label="The website's code">
                  <Select value={s.fix} options={hole.fixes} onPick={(fix) => setStep({ fix })} />
                </Field>
              )}
              {s.kind !== "do" && (
                <Field label="Show">
                  <Select value={s.view} options={VIEWS} onPick={(view) => setStep({ view: view as WrittenStep["view"] })} />
                </Field>
              )}

              {s.kind === "read" && (
                <details key={at} open={!!(s.source.name || s.source.href) || undefined}>
                  <summary className="link inline-flex min-h-11 cursor-pointer items-center">Is this a true story? Add its source</summary>
                  <div className="grid gap-3 pt-2 sm:grid-cols-2">
                    <Field label="Source">
                      <input id="step-source" value={s.source.name} onChange={(e) => setStep({ source: { ...s.source, name: e.target.value } })} maxLength={MAX.source} className="field" />
                    </Field>
                    <Field label="Link">
                      <input id="step-href" type="url" placeholder="https://" value={s.source.href} onChange={(e) => setStep({ source: { ...s.source, href: e.target.value } })} maxLength={MAX.href} className="field" />
                    </Field>
                  </div>
                </details>
              )}

              {s.kind === "ask" && (
                <Group title="Answers" hint="Mark the right one. Wrong answers need a reason too: that is where people learn.">
                  {s.options.map((o, i) => {
                    const kind = s.right === i ? "right" : "wrong";
                    return (
                      <div key={i} className="border-t border-gray-700 py-3">
                        <div className="flex items-center gap-3">
                          <input type="radio" name="right" checked={s.right === i} onChange={() => setStep({ right: i })} aria-label={`Answer ${i + 1} is right`} className="h-5 w-5 shrink-0 accent-amber-400" />
                          <input id={`option-${i}`} aria-label={`Answer ${i + 1}`} placeholder="Answer" value={o.text} onChange={(e) => setOption(i, { text: e.target.value })} maxLength={MAX.option} className="field" />
                          {s.options.length > 2 && (
                            <button
                              type="button"
                              aria-label={`Remove answer ${i + 1}`}
                              onClick={() => setStep({ options: s.options.filter((_, n) => n !== i), right: s.right > i ? s.right - 1 : Math.min(s.right, s.options.length - 2) })}
                              className="btn px-3 text-red-400 hover:bg-gray-800"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        <textarea
                          id={`option-${i}-why`}
                          aria-label={`Why answer ${i + 1} is ${kind}`}
                          placeholder={`Why it is ${kind}`}
                          value={o.why}
                          onChange={(e) => setOption(i, { why: e.target.value })}
                          maxLength={MAX.why}
                          rows={2}
                          className="field ml-8 mt-2 w-[calc(100%-2rem)] py-2"
                        />
                      </div>
                    );
                  })}
                  {s.options.length < MAX.options && (
                    <button type="button" onClick={() => setStep({ options: [...s.options, { text: "", why: "" }] })} className="btn-quiet mt-1">
                      Add an answer
                    </button>
                  )}
                </Group>
              )}

              {s.kind === "do" && played && (
                <>
                  <div className={`grid gap-5 ${s.goal === "open" ? "sm:grid-cols-2" : ""}`}>
                    <Field label="Solved when it">
                      <Select id="step-goal" value={s.goal} options={hole.goals} onPick={(goal) => setStep({ goal: goal as WrittenStep["goal"] })} />
                    </Field>
                    {s.goal === "open" && (
                      <Field label="Which record">
                        <Select value={s.who} options={names} onPick={(who) => setStep({ who: Number(who) })} />
                      </Field>
                    )}
                  </div>
                  <Group
                    title="An answer that solves it"
                    hint={s.goal === "refused" ? "The attack people send to test their fix. They choose between the three kinds of code." : '"Show me" types this for people who are stuck. Any other text that reaches the goal counts too.'}
                  >
                    {typed("answer", "answer", "in the answer")}
                    <p role="status" className={`mt-2 font-semibold ${played.ok ? "text-amber-400" : "text-red-400"}`}>
                      {played.text}
                    </p>
                  </Group>
                  <Group title="Hints" hint="Each one helps a little more.">
                    {s.hints.map((h, i) => (
                      <input key={i} id={`hint-${i}`} aria-label={`Hint ${i + 1}`} value={h} onChange={(e) => setStep({ hints: replaced(s.hints, i, e.target.value) })} maxLength={MAX.hint} className="field mb-2" />
                    ))}
                    {s.hints.length < MAX.hints && (
                      <button type="button" onClick={() => setStep({ hints: [...s.hints, ""] })} className="btn-quiet">
                        Add a hint
                      </button>
                    )}
                  </Group>
                  <Field label="Shown when it is solved" hint="Say why it worked.">
                    <textarea id="step-learned" value={s.learned} onChange={(e) => setStep({ learned: e.target.value })} maxLength={MAX.learned} rows={3} className="field py-2.5" />
                  </Field>
                </>
              )}
            </div>

            <LabPreview lab={lab} at={at} rules={rules} onNext={() => setAt(at + 1)} />
          </div>
        </section>

        <section className="max-w-3xl">
          <h2 className="text-2xl font-extrabold">What to remember</h2>
          <p className="mt-1 text-gray-300">Shown at the very end. Empty lines are left out.</p>
          <div className="mt-4 space-y-2">
            {lab.takeaways.map((line, i) => (
              <input key={i} aria-label={`Point ${i + 1}`} value={line} onChange={(e) => change({ takeaways: replaced(lab.takeaways, i, e.target.value) })} maxLength={MAX.takeaway} className="field" />
            ))}
          </div>
          {lab.takeaways.length < MAX.takeaways && (
            <button type="button" onClick={() => change({ takeaways: [...lab.takeaways, ""] })} className="btn-quiet mt-3">
              Add a point
            </button>
          )}
        </section>
      </div>

      <div className="sticky bottom-0 z-20 border-t border-gray-700 bg-gray-950 py-3">
        {showProblems && problems.length > 0 && (
          <ul className="mb-3 max-h-48 overflow-y-auto border-b border-gray-700 pb-2">
            {problems.map((p, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => {
                    if (p.step >= 0) setAt(p.step);
                    setJump({ to: p.field });
                  }}
                  className="min-h-11 py-1 text-left font-semibold text-red-400 hover:underline"
                >
                  {p.text}
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <button type="button" onClick={() => save(true)} disabled={saving || problems.length > 0 || (saved.published && !unsaved)} className="btn-primary">
            {saving ? "Saving" : saved.published ? "Publish changes" : "Publish"}
          </button>
          <button type="button" onClick={() => save(false)} disabled={saving} className="btn-quiet">
            {saved.published ? "Take offline" : "Save draft"}
          </button>
          {problems.length > 0 ? (
            <button type="button" aria-expanded={showProblems} onClick={() => setShowProblems(!showProblems)} className="link inline-flex min-h-11 items-center !text-red-400">
              {problems.length} thing{problems.length > 1 ? "s" : ""} to fix before you can publish
            </button>
          ) : (
            !message.text && <p className="font-semibold text-gray-300">Every step was played and works.</p>
          )}
          <p role="status" className={`font-semibold ${message.bad ? "text-red-400" : "text-amber-400"}`}>
            {message.text}
          </p>
          {saved.published && !unsaved && (
            <a href={`/paths/labs/${saved.slug}`} target="_blank" rel="noopener" className="link inline-flex min-h-11 items-center">
              See it on the site
            </a>
          )}
        </div>
      </div>
    </form>
  );
};

export default LabForm;
