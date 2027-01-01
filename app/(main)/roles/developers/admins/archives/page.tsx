"use client";

import React, { useState } from "react";
import { AdminHead, day, DELETE, Field, FILE_FIELD, Grep, ListState, SaveButtons, send, useList, useNotice } from "@/components/AdminParts";

const API = "/api/admin/archives";

interface PastChallenge {
  _id: string;
  title: string;
  description: string;
  challengeLink?: string;
  challengeFile?: string;
  challengeType: "link" | "file";
  eventName: string;
  eventDate: string;
  category?: string;
  difficulty?: string;
  solveCount?: number;
}

const PastChallengeForm = ({ challenge, eventName, saving, onSave, onCancel }: { challenge?: PastChallenge; eventName?: string; saving: boolean; onSave: (e: React.FormEvent<HTMLFormElement>) => void; onCancel: () => void }) => {
  const [type, setType] = useState(challenge?.challengeType ?? "link");
  return (
    <form onSubmit={onSave} aria-label={challenge ? `Edit ${challenge.title}` : "New past challenge"} className="grid gap-5 bg-gray-900 p-4 sm:grid-cols-2 sm:p-6">
      <Field label="Title">
        <input name="title" required autoFocus defaultValue={challenge?.title} className="field" />
      </Field>
      <Field label="Category">
        <input name="category" placeholder="Web, Crypto, Forensics" defaultValue={challenge?.category} className="field" />
      </Field>
      <Field label="Event">
        <input name="eventName" defaultValue={challenge?.eventName ?? eventName} className="field" />
      </Field>
      <Field label="Event date">
        <input name="eventDate" type="date" required defaultValue={challenge?.eventDate.split("T")[0]} className="field" />
      </Field>
      <Field label="Difficulty">
        <select name="difficulty" defaultValue={challenge?.difficulty || "Medium"} className="field">
          {["Easy", "Medium", "Hard", "Expert"].map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
      </Field>
      <Field label="Solves during the event">
        <input name="solveCount" type="number" required min={0} defaultValue={challenge?.solveCount ?? 0} className="field tabular-nums" />
      </Field>
      <Field label="Players get">
        <select name="challengeType" value={type} onChange={(e) => setType(e.target.value as "link" | "file")} className="field">
          <option value="link">A link</option>
          <option value="file">A file</option>
        </select>
      </Field>
      {type === "link" ? (
        <Field label="Link">
          <input name="challengeLink" type="url" required placeholder="https://" defaultValue={challenge?.challengeLink} className="field" />
        </Field>
      ) : (
        <Field label="File" hint={`ZIP, PDF, TXT, PNG or JPG, up to 50 MB.${challenge?.challengeFile ? ` Leave empty to keep ${challenge.challengeFile.split("/").pop()}.` : ""}`}>
          <input name="challengeFile" type="file" required={!challenge?.challengeFile} accept=".zip,.pdf,.txt,.png,.jpg,.jpeg" className={FILE_FIELD} />
        </Field>
      )}
      <Field label="Description" className="sm:col-span-2">
        <textarea name="description" required rows={6} defaultValue={challenge?.description} className="field py-2.5" />
      </Field>
      <SaveButtons saving={saving} label="Save challenge" onCancel={onCancel} />
    </form>
  );
};

export default function PastChallenges() {
  const { list, error, reload } = useList<PastChallenge>(`${API}?limit=100`, "data");
  const [search, setSearch] = useState("");
  // "new", or the id of the one being edited
  const [editing, setEditing] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, say] = useNotice();

  const query = search.trim().toLowerCase();
  const visible = (list ?? []).filter((c) => !query || `${c.title} ${c.category} ${c.eventName} ${c.description}`.toLowerCase().includes(query));

  const handleSave = async (e: React.FormEvent<HTMLFormElement>, id?: string) => {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    const isFile = fields.get("challengeType") === "file";
    if (isFile && !(fields.get("challengeFile") as File).size) fields.delete("challengeFile");
    setSaving(true);
    // The API takes files as form data and links as JSON
    const answer = await send(id ? `${API}?id=${id}` : API, id ? "PUT" : "POST", isFile ? fields : { ...Object.fromEntries(fields), solveCount: Number(fields.get("solveCount")) });
    setSaving(false);
    if (answer.error) return say(`Not saved. ${answer.error}`, true);
    say(`Saved "${fields.get("title")}".`);
    setEditing(null);
    reload();
  };

  const handleDelete = async ({ _id, title }: PastChallenge) => {
    if (!confirm(`Delete "${title}" from the archive? This can't be undone.`)) return;
    const answer = await send(`${API}?id=${_id}`, "DELETE");
    if (answer.error) return say(`"${title}" was not deleted. ${answer.error}`, true);
    say(`Deleted "${title}".`);
    reload();
  };

  return (
    <>
      <AdminHead title="Past challenges" text="Challenges from CTFs that are over, kept for practice.">
        <button type="button" onClick={() => setEditing("new")} className="btn-primary">
          Add a past challenge
        </button>
      </AdminHead>
      {editing === "new" && <PastChallengeForm eventName={list?.[0]?.eventName} saving={saving} onSave={(e) => handleSave(e)} onCancel={() => setEditing(null)} />}
      {list && list.length > 0 && (
        <div className="flex py-6">
          <Grep label="title, event or category" value={search} onChange={setSearch} />
        </div>
      )}
      <ListState list={list} error={error} reload={reload} empty="The archive is empty. Add a challenge from your last CTF." />
      {query && visible.length === 0 && <p className="py-6 text-lg font-semibold">Nothing in the archive matches &quot;{search.trim()}&quot;.</p>}
      <ul className="border-b border-gray-700 empty:hidden">
        {visible.map((c) => (
          <li key={c._id} className="border-t border-gray-700 first:border-t-0">
            {editing === c._id ? (
              <PastChallengeForm challenge={c} saving={saving} onSave={(e) => handleSave(e, c._id)} onCancel={() => setEditing(null)} />
            ) : (
              <div className="grid items-center gap-x-6 gap-y-1 py-3 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1.5fr)_6rem_12rem]">
                <h2 className="text-lg font-bold leading-snug tracking-normal">{c.title}</h2>
                <p className="text-gray-300">
                  {c.eventName}, {day(c.eventDate)}
                  <span className="block">{[c.category, c.difficulty].filter(Boolean).join(", ")}</span>
                </p>
                <p className="tabular-nums text-gray-300 xl:text-right">{c.solveCount ?? 0} solves</p>
                <div className="-ml-3 flex flex-wrap xl:ml-0 xl:justify-end">
                  <a href={c.challengeType === "link" ? c.challengeLink : c.challengeFile} target="_blank" rel="noopener noreferrer" aria-label={`Open the ${c.challengeType} of ${c.title}`} className="btn px-3 hover:bg-gray-800">
                    {c.challengeType === "link" ? "Link" : "File"}
                  </a>
                  <button type="button" onClick={() => setEditing(c._id)} aria-label={`Edit ${c.title}`} className="btn px-3 hover:bg-gray-800">
                    Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(c)} aria-label={`Delete ${c.title}`} className={DELETE}>
                    Delete
                  </button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
      {notice}
    </>
  );
}
