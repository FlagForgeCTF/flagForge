"use client";

import React, { useState } from "react";
import { AdminHead, Check, day, DELETE, Field, FILE_FIELD, ListState, SaveButtons, send, useList, useNotice } from "@/components/AdminParts";

const API = "/api/admin/event-scoreboards";

interface EventResult {
  _id: string;
  title: string;
  description: string;
  eventName: string;
  eventDate: string;
  scoreboardUrl: string;
  eventImage?: string;
  totalTeams: number;
  totalPlayers: number;
  isActive: boolean;
}

export default function EventResults() {
  const { list, error, reload } = useList<EventResult>(`${API}?limit=100`, "data");
  // "new", or the id of the one being edited
  const [editing, setEditing] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, say] = useNotice();

  const handleSave = async (e: React.FormEvent<HTMLFormElement>, id?: string) => {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    fields.set("isActive", String(fields.has("isActive")));
    if (!(fields.get("eventImage") as File).size) fields.delete("eventImage");
    setSaving(true);
    const answer = await send(id ? `${API}?id=${id}` : API, id ? "PUT" : "POST", fields);
    setSaving(false);
    if (answer.error) return say(`Not saved. ${answer.error}`, true);
    say(`Saved "${fields.get("title")}".`);
    setEditing(null);
    reload();
  };

  const handleDelete = async ({ _id, title }: EventResult) => {
    if (!confirm(`Delete the results of "${title}"? This can't be undone.`)) return;
    const answer = await send(`${API}?id=${_id}`, "DELETE");
    if (answer.error) return say(`"${title}" was not deleted. ${answer.error}`, true);
    say(`Deleted "${title}".`);
    reload();
  };

  const form = (event?: EventResult) => (
    <form onSubmit={(e) => handleSave(e, event?._id)} aria-label={event ? `Edit ${event.title}` : "New event"} className="grid gap-5 bg-gray-900 p-4 sm:grid-cols-2 sm:p-6">
      <Field label="Title">
        <input name="title" required autoFocus defaultValue={event?.title} className="field" />
      </Field>
      <Field label="Event name">
        <input name="eventName" required defaultValue={event?.eventName} className="field" />
      </Field>
      <Field label="Link to the scoreboard">
        <input name="scoreboardUrl" type="url" required placeholder="https://" defaultValue={event?.scoreboardUrl} className="field" />
      </Field>
      <Field label="Date">
        <input name="eventDate" type="date" required defaultValue={event?.eventDate.split("T")[0]} className="field" />
      </Field>
      <Field label="Teams">
        <input name="totalTeams" type="number" required min={0} defaultValue={event?.totalTeams ?? 0} className="field tabular-nums" />
      </Field>
      <Field label="Players">
        <input name="totalPlayers" type="number" required min={0} defaultValue={event?.totalPlayers ?? 0} className="field tabular-nums" />
      </Field>
      <Field label="Description" className="sm:col-span-2">
        <textarea name="description" required rows={4} defaultValue={event?.description} className="field py-2.5" />
      </Field>
      <Field label="Picture" hint={`Up to 10 MB.${event?.eventImage ? " Leave empty to keep the current one." : ""}`} className="sm:col-span-2">
        <input name="eventImage" type="file" accept="image/*" className={FILE_FIELD} />
      </Field>
      <div className="sm:col-span-2">
        <Check name="isActive" title="Show on the site" defaultChecked={event?.isActive ?? true} />
      </div>
      <SaveButtons saving={saving} label="Save event" onCancel={() => setEditing(null)} />
    </form>
  );

  return (
    <>
      <AdminHead title="Event results" text="Link the final scoreboard of each CTF you ran.">
        <button type="button" onClick={() => setEditing("new")} className="btn-primary">
          New event
        </button>
      </AdminHead>
      {editing === "new" && form()}
      <ListState list={list} error={error} reload={reload} empty="No events yet. Add the last CTF you ran." />
      <ul className="border-b border-gray-700 empty:hidden">
        {list?.map((event) => (
          <li key={event._id} className="border-t border-gray-700 first:border-t-0">
            {editing === event._id ? (
              form(event)
            ) : (
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 py-5">
                <div className="min-w-0 flex-1 basis-80">
                  <h2 className="text-xl font-bold">{event.title}</h2>
                  <p className="mt-1 text-gray-300">
                    {day(event.eventDate)}, {event.totalTeams} teams, {event.totalPlayers} players
                    {!event.isActive && <b className="text-red-400">, hidden</b>}
                  </p>
                  <p className="mt-2 line-clamp-2 max-w-3xl text-gray-300">{event.description}</p>
                </div>
                <div className="-ml-3 flex flex-wrap lg:ml-0">
                  <a href={event.scoreboardUrl} target="_blank" rel="noopener noreferrer" aria-label={`Scoreboard of ${event.title}`} className="btn px-3 hover:bg-gray-800">
                    Scoreboard
                  </a>
                  <button type="button" onClick={() => setEditing(event._id)} aria-label={`Edit ${event.title}`} className="btn px-3 hover:bg-gray-800">
                    Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(event)} aria-label={`Delete ${event.title}`} className={DELETE}>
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
