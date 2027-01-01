"use client";
import React, { useState } from "react";
import { Plus } from "lucide-react";
import { AdminHead, DELETE, ListState, send, useList, useNotice } from "@/components/AdminParts";
import LabForm, { type OpenLab } from "@/components/LabForm";
import labs from "@/lib/labs";
import { copyOf, HOLES, newLab, type Hole } from "@/lib/labs/written";

interface LabRow {
  _id: string;
  type: Hole;
  title: string;
  published: boolean;
  steps: number;
}

const Row = ({ title, text, children }: { title: string; text: string; children: React.ReactNode }) => (
  <li className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-gray-700 py-4 first:border-t-0">
    <div className="min-w-0 flex-1 basis-64">
      <h2 className="break-words text-xl font-bold">{title}</h2>
      <p className="mt-1 text-gray-300">{text}</p>
    </div>
    {children}
  </li>
);

export default function ManageLabs() {
  const written = useList<LabRow>("/api/admin/labs", "labs");
  const [page, setPage] = useState<"list" | "new" | OpenLab>("list");
  const [notice, say] = useNotice();

  const go = (to: typeof page) => {
    say("");
    setPage(to);
    window.scrollTo(0, 0);
  };

  const openEdit = async ({ _id }: LabRow) => {
    const { data, error } = await send(`/api/admin/labs/${_id}`);
    if (error) return say(error, true);
    go({ id: _id, lab: data.lab, slug: data.slug, published: data.published });
  };

  const handleDelete = async ({ _id, title }: LabRow) => {
    if (!confirm(`Delete "${title}"? All its steps are gone for good.`)) return;
    const { error } = await send(`/api/admin/labs/${_id}`, "DELETE");
    say(error ?? `Deleted "${title}".`, !!error);
    written.reload();
  };

  if (typeof page === "object")
    return (
      <LabForm
        open={page}
        onClose={() => {
          go("list");
          written.reload();
        }}
      />
    );

  if (page === "new")
    return (
      <>
        <AdminHead title="New lab" text="First pick the attack. It decides how the website behaves in the room.">
          <button type="button" onClick={() => go("list")} className="link inline-flex min-h-11 items-center">
            All labs
          </button>
        </AdminHead>
        <div className="grid max-w-4xl gap-4 py-8 sm:grid-cols-2">
          {(Object.keys(HOLES) as Hole[]).map((type) => (
            <button key={type} type="button" onClick={() => go({ lab: newLab(type), published: false })} className="rounded border-2 border-gray-500 p-5 text-left hover:border-amber-400">
              <span className="block text-2xl font-extrabold">{HOLES[type].name}</span>
              <span className="mt-2 block text-gray-300">{HOLES[type].about}</span>
              <span className="mt-4 block font-bold text-amber-400">Start with 3 empty steps</span>
            </button>
          ))}
        </div>
        <p className="max-w-2xl text-gray-300">A new kind of attack needs its rules written in code first. After that it shows up here.</p>
      </>
    );

  const live = written.list?.filter((l) => l.published) ?? [], drafts = written.list?.filter((l) => !l.published) ?? [];
  const row = (l: LabRow, name: string, state: string) => (
    <Row key={l._id} title={name} text={`${HOLES[l.type].name}, ${l.steps} step${l.steps === 1 ? "" : "s"}. ${state}`}>
      <button type="button" onClick={() => openEdit(l)} aria-label={`Edit ${l.title}`} className="btn px-3 hover:bg-gray-800">
        Edit
      </button>
      <button type="button" onClick={() => handleDelete(l)} aria-label={`Delete ${l.title}`} className={DELETE}>
        Delete
      </button>
    </Row>
  );

  return (
    <>
      <AdminHead title="Labs" text="Step-by-step lessons in the 3D room, in the order players see them.">
        <button type="button" onClick={() => go("new")} className="btn-primary">
          <Plus className="h-4 w-4" aria-hidden="true" /> New lab
        </button>
      </AdminHead>
      <ul className="border-b border-gray-700">
        {labs.map((l, i) => (
          <Row key={l.id} title={`${i + 1}. ${l.title}`} text={`${l.steps.length} steps. Live. Built into the site, so it can't be edited or deleted here.`}>
            <button type="button" onClick={() => go({ lab: copyOf(l), published: false })} aria-label={`Copy ${l.title}`} className="btn px-3 hover:bg-gray-800">
              Copy
            </button>
          </Row>
        ))}
        {live.map((l, i) => row(l, `${labs.length + i + 1}. ${l.title}`, "Live."))}
        {drafts.map((l) => row(l, l.title, "Draft: only admins can see it."))}
      </ul>
      {(!written.list || written.error) && <ListState {...written} empty="" />}
      {notice}
    </>
  );
}
