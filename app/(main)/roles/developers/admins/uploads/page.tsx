"use client";

import React, { useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { AdminHead, Check, Field, FILE_FIELD, send, useNotice } from "@/components/AdminParts";
import { CATEGORIES } from "@/lib/categories";

const FACTORS = [
  { name: "Mixed skills", weight: 0.2, help: "Needs more than one field, such as web and crypto." },
  { name: "Hard code", weight: 0.25, help: "Long code to read, a custom payload or a tricky bypass." },
  { name: "Steps", weight: 0.2, help: "Several separate steps before the flag." },
  { name: "Moving parts", weight: 0.2, help: "Things change, such as a rotating flag or a timer." },
  { name: "Hidden way in", weight: 0.15, help: "The weak spot is hard to find." },
];
const START = FACTORS.map(() => 2);
const HOUR = 60 * 60 * 1000;
const UNITS: Record<string, number> = { hours: HOUR, days: 24 * HOUR, weeks: 7 * 24 * HOUR };

const rate = (levels: number[]) => {
  const score = levels.reduce((sum, level, i) => sum + level * FACTORS[i].weight, 0);
  const difficulty = score >= 4.2 ? "Expert" : score >= 3.5 ? "Hard" : score >= 2.5 ? "Medium" : score >= 1.5 ? "Easy-Medium" : "Easy";
  return { points: Math.round(30 + (score / 5) * 120), difficulty };
};

export default function NewChallenge() {
  const { data: session } = useSession();
  const [levels, setLevels] = useState(START);
  const [type, setType] = useState("link");
  const [limited, setLimited] = useState(false);
  const [hints, setHints] = useState<number[]>([]);
  const nextHint = useRef(1);
  const [saving, setSaving] = useState(false);
  const [notice, say] = useNotice();
  const { points, difficulty } = rate(levels);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fields = new FormData(form);
    const title = String(fields.get("title"));
    if (!confirm(`Publish "${title}" for ${points} points? Players see it right away, and it is announced on Discord.`)) return;

    const hintTexts = fields.getAll("hintText").map(String);
    const costs = fields.getAll("hintCost").map(String);
    const timeLimit = limited ? String(fields.get("timeLimit")) : "";
    const timeLimitUnit = limited ? String(fields.get("timeLimitUnit")) : "days";
    const expiryDate = limited ? new Date(Date.now() + Number(timeLimit) * UNITS[timeLimitUnit]).toISOString() : null;
    const body = {
      title,
      flag: String(fields.get("flag")),
      description: String(fields.get("description")),
      category: String(fields.get("category")),
      link: type === "link" ? String(fields.get("link")) : "",
      points: String(points),
      challengeType: type,
      isTimeLimited: limited,
      timeLimit,
      timeLimitUnit,
      uploadedBy: session?.user?.name || session?.user?.email?.split("@")[0] || "admin",
      hints: hintTexts.map((text, i) => ({ id: i + 1, text, pointsDeduction: costs[i] })),
      expiryDate,
    };

    let payload: unknown = body;
    if (type === "file") {
      // The API takes files as form data, with the hints as one JSON field
      const data = new FormData();
      for (const [key, value] of Object.entries(body)) if (value !== null) data.set(key, key === "hints" ? JSON.stringify(value) : String(value));
      data.set("addilinks", "");
      data.set("challengeFile", fields.get("challengeFile") as File);
      payload = data;
    }

    setSaving(true);
    const answer = await send("/api/problems", "POST", payload);
    setSaving(false);
    if (answer.error) return say(`Not published. ${answer.error}`, true);
    form.reset();
    setLevels(START);
    setType("link");
    setLimited(false);
    setHints([]);
    window.scrollTo(0, 0);
    say(`"${title}" is live.`);
  };

  return (
    <form onSubmit={handleSubmit}>
      <AdminHead title="New challenge" text="Give the cat something new to sit on." />

      <div className="grid gap-x-12 gap-y-10 py-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-10">
          <section className="grid gap-5 sm:grid-cols-2">
            <Field label="Title">
              <input name="title" required className="field" />
            </Field>
            <Field label="Category">
              <select name="category" required defaultValue="" className="field">
                <option value="" disabled>
                  Pick one
                </option>
                {CATEGORIES.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </Field>
            <Field label="Flag" className="sm:col-span-2">
              <input name="flag" required placeholder="flag{...}" autoComplete="off" spellCheck={false} className="field font-mono" />
            </Field>
            <Field label="Description" className="sm:col-span-2">
              <textarea name="description" required rows={6} className="field py-2.5" />
            </Field>
            <Field label="Players get">
              <select value={type} onChange={(e) => setType(e.target.value)} className="field">
                <option value="link">A link, or only the description</option>
                <option value="file">A file</option>
              </select>
            </Field>
            {type === "link" ? (
              <Field label="Link (optional)">
                <input name="link" type="url" placeholder="https://" className="field" />
              </Field>
            ) : (
              <Field label="File" hint="ZIP, PDF, TXT, PNG or JPG, up to 50 MB.">
                <input name="challengeFile" type="file" required accept=".zip,.pdf,.txt,.png,.jpg,.jpeg" className={FILE_FIELD} />
              </Field>
            )}
          </section>

          <section>
            <h2 className="text-2xl font-extrabold">Hints</h2>
            <p className="mt-1 text-gray-300">A player pays points to read one.</p>
            <ul className="mt-4 space-y-4 empty:hidden">
              {hints.map((id, i) => (
                <li key={id} className="grid items-end gap-x-4 gap-y-3 border-t border-gray-700 pt-4 sm:grid-cols-[minmax(0,1fr)_8rem_auto]">
                  <Field label={`Hint ${i + 1}`}>
                    <input name="hintText" required pattern=".*\S.*" className="field" />
                  </Field>
                  <Field label="Costs">
                    <input name="hintCost" type="number" required min={0} defaultValue={10} className="field tabular-nums" />
                  </Field>
                  <button type="button" onClick={() => setHints(hints.filter((h) => h !== id))} aria-label={`Remove hint ${i + 1}`} className="btn px-3 text-red-400 hover:bg-gray-800">
                    Remove
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => setHints([...hints, nextHint.current++])} className="btn-quiet mt-4">
              Add a hint
            </button>
          </section>

          <section>
            <h2 className="text-2xl font-extrabold">Time limit</h2>
            <div className="mt-2">
              <Check title="Close it after a while" checked={limited} onChange={(e) => setLimited(e.target.checked)} />
            </div>
            {limited && (
              <div className="mt-3 grid max-w-md grid-cols-2 gap-4">
                <Field label="Closes after">
                  <input name="timeLimit" type="number" required min={1} defaultValue={1} className="field tabular-nums" />
                </Field>
                <Field label="Unit">
                  <select name="timeLimitUnit" defaultValue="days" className="field">
                    {Object.keys(UNITS).map((unit) => (
                      <option key={unit}>{unit}</option>
                    ))}
                  </select>
                </Field>
              </div>
            )}
          </section>
        </div>

        <section className="xl:sticky xl:top-24 xl:self-start">
          <h2 className="text-2xl font-extrabold">How hard is it?</h2>
          <p role="status" className="mt-3 flex items-baseline gap-3">
            <span className="text-6xl font-extrabold tabular-nums tracking-[-0.05em] text-amber-400">{points}</span>
            <span className="font-bold">points, {difficulty}</span>
          </p>
          <div className="mt-5 space-y-4">
            {FACTORS.map(({ name, help }, i) => (
              <label key={name} className="block">
                <span className="flex justify-between font-semibold">
                  {name}
                  <span className="tabular-nums text-amber-400">{levels[i]} of 5</span>
                </span>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={levels[i]}
                  onChange={(e) => setLevels(levels.map((level, at) => (at === i ? Number(e.target.value) : level)))}
                  className="h-9 w-full cursor-pointer accent-amber-400"
                />
                <span className="block text-sm text-gray-300">{help}</span>
              </label>
            ))}
          </div>
        </section>
      </div>

      <button type="submit" disabled={saving} className="btn-primary">
        {saving ? "Publishing" : "Publish challenge"}
      </button>
      {notice}
    </form>
  );
}
