"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AdminHead, DELETE, Field, Grep, ListState, SaveButtons, send, useList, useNotice } from "@/components/AdminParts";
import { CATEGORIES } from "@/lib/categories";

interface Challenge {
  _id: string;
  title: string;
  category: string;
  points: number;
  flag: string;
  description: string;
}

export default function ManageChallenges() {
  const { list, error, reload } = useList<Challenge>("/api/admin/problems?limit=1000", "data");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(useSearchParams()?.get("category") ?? "");
  const [editing, setEditing] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, say] = useNotice();

  const query = search.trim().toLowerCase();
  const visible = (list ?? []).filter((c) => (!category || c.category === category) && (!query || `${c.title} ${c.flag} ${c.description}`.toLowerCase().includes(query)));
  // Older challenges can carry a category that is no longer offered
  const categories = [...new Set([...CATEGORIES, ...(list ?? []).map((c) => c.category)])];

  const handleDelete = async ({ _id, title }: Challenge) => {
    if (!confirm(`Delete "${title}"? Players can't open or solve it any more. This can't be undone.`)) return;
    const answer = await send(`/api/problems/${_id}`, "DELETE");
    if (answer.error) return say(`"${title}" was not deleted. ${answer.error}`, true);
    say(`Deleted "${title}".`);
    reload();
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>, id: string) => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    setSaving(true);
    const answer = await send(`/api/problems/${id}`, "PUT", { ...fields, points: Number(fields.points) });
    setSaving(false);
    if (answer.error) return say(`Not saved. ${answer.error}`, true);
    say(`Saved "${fields.title}".`);
    setEditing(null);
    reload();
  };

  return (
    <>
      <AdminHead title={list ? `${list.length} challenges` : "Challenges"} text="Newest first. Changes show on the site right away.">
        <Link href="/roles/developers/admins/uploads" className="btn-primary">
          New challenge
        </Link>
      </AdminHead>

      <div className="flex flex-wrap items-end gap-4 py-6">
        <Grep label="title, flag or text" value={search} onChange={setSearch} />
        <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)} className="field sm:w-60">
          <option value="">All categories</option>
          {categories.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </div>

      <ListState list={list} error={error} reload={reload} empty="No challenges yet. Add the first one." />
      {list && list.length > 0 && visible.length === 0 && (
        <div className="py-6">
          <p className="text-lg font-semibold">No challenge matches that.</p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategory("");
            }}
            className="btn-quiet mt-4"
          >
            Show all challenges
          </button>
        </div>
      )}

      <ul className="border-b border-gray-700 empty:hidden">
        {visible.map((c) =>
          editing === c._id ? (
            <li key={c._id} className="border-t border-gray-700 bg-gray-900 p-4 sm:p-6">
              <form onSubmit={(e) => handleSave(e, c._id)} aria-label={`Edit ${c.title}`} className="grid gap-5 sm:grid-cols-2">
                <Field label="Title">
                  <input name="title" required autoFocus defaultValue={c.title} className="field" />
                </Field>
                <Field label="Flag">
                  <input name="flag" required defaultValue={c.flag} spellCheck={false} className="field font-mono" />
                </Field>
                <Field label="Category">
                  <select name="category" defaultValue={c.category} className="field">
                    {categories.map((name) => (
                      <option key={name}>{name}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Points">
                  <input name="points" type="number" required min={1} defaultValue={c.points} className="field tabular-nums" />
                </Field>
                <Field label="Description" className="sm:col-span-2">
                  <textarea name="description" required rows={6} defaultValue={c.description} className="field py-2.5" />
                </Field>
                <SaveButtons saving={saving} label="Save challenge" onCancel={() => setEditing(null)} />
              </form>
            </li>
          ) : (
            <li key={c._id} className="grid items-center gap-x-6 gap-y-1 border-t border-gray-700 py-3 first:border-t-0 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_6rem_minmax(0,1.3fr)_auto]">
              <h2 className="text-lg font-bold leading-snug tracking-normal">{c.title}</h2>
              <p className="text-gray-300">{c.category}</p>
              <p className="tabular-nums text-gray-300 xl:text-right">{c.points} points</p>
              <p title={c.flag} className="truncate font-mono text-gray-300">
                {c.flag}
              </p>
              <div className="-ml-3 flex xl:ml-0">
                <button type="button" onClick={() => setEditing(c._id)} aria-label={`Edit ${c.title}`} className="btn px-3 hover:bg-gray-800">
                  Edit
                </button>
                <button type="button" onClick={() => handleDelete(c)} aria-label={`Delete ${c.title}`} className={DELETE}>
                  Delete
                </button>
              </div>
            </li>
          )
        )}
      </ul>
      {notice}
    </>
  );
}
