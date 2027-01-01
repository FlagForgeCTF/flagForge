"use client";

import React, { useState } from "react";
import { useSession } from "next-auth/react";
import { AdminHead, BadgeIcon, Check, DELETE, Field, FILE_FIELD, ListState, SaveButtons, send, useList, useNotice } from "@/components/AdminParts";

const API = "/api/admin/badge-templates";

interface BadgeDesign {
  _id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  isActive: boolean;
  createdBy: string;
}

type Say = (text: string, bad?: boolean) => void;

/** Pick an uploaded picture, or add one. */
const PicturePicker = ({ picked, onPick, uploader, say }: { picked: string; onPick: (path: string) => void; uploader: string; say: Say }) => {
  const { list, error, reload } = useList<{ _id: string; name: string; path: string }>("/api/admin/badge-images", "images");
  const [uploading, setUploading] = useState(false);

  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      input.value = "";
      return say("That picture is larger than 5 MB.", true);
    }
    const fields = new FormData();
    fields.set("badge-image", file);
    fields.set("category", "badge-template");
    fields.set("name", file.name.split(".")[0]);
    fields.set("uploadedBy", uploader);
    setUploading(true);
    const answer = await send("/api/admin/badge-images", "POST", fields);
    setUploading(false);
    input.value = "";
    if (answer.error) return say(`The picture was not added. ${answer.error}`, true);
    onPick(answer.data.imagePath);
    reload();
  };

  const current = list?.find((image) => image.path === picked);
  const remove = async () => {
    if (!current || !confirm(`Delete the picture "${current.name}"? Badges that use it lose it too. This can't be undone.`)) return;
    const answer = await send(`/api/admin/badge-images?id=${current._id}`, "DELETE");
    if (answer.error) return say(`The picture was not deleted. ${answer.error}`, true);
    onPick("");
    reload();
  };

  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 font-semibold">Picture</legend>
      <ListState list={list} error={error} reload={reload} empty="No pictures yet. Add one below." />
      <div className="flex max-h-60 flex-wrap gap-2 overflow-y-auto p-1 empty:hidden">
        {list?.map((image) => (
          <button
            key={image._id}
            type="button"
            title={image.name}
            aria-label={image.name}
            aria-pressed={image.path === picked}
            onClick={() => onPick(image.path)}
            className="rounded border-2 border-transparent p-1 hover:border-gray-500 aria-pressed:border-amber-400"
          >
            <BadgeIcon src={image.path} size={56} />
          </button>
        ))}
      </div>
      {current && (
        <button type="button" onClick={remove} className={`${DELETE} -ml-3`}>
          Delete this picture
        </button>
      )}
      <Field label={uploading ? "Adding your picture" : "Add a picture"} hint="PNG, JPG, GIF, SVG or WebP, up to 5 MB." className="mt-3">
        <input type="file" accept="image/png,image/jpeg,image/gif,image/svg+xml,image/webp" disabled={uploading} onChange={upload} className={FILE_FIELD} />
      </Field>
    </fieldset>
  );
};

const DesignForm = ({ design, say, onDone, onCancel }: { design?: BadgeDesign; say: Say; onDone: () => void; onCancel: () => void }) => {
  const { data: session } = useSession();
  const me = session?.user?.name || session?.user?.email?.split("@")[0] || "unknown";
  const [icon, setIcon] = useState(design?.icon ?? "");
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!icon) return say("Pick a picture first.", true);
    const fields = new FormData(e.currentTarget);
    const body = { name: fields.get("name"), description: fields.get("description"), color: fields.get("color"), isActive: fields.has("isActive"), icon };
    setSaving(true);
    const answer = design ? await send(`${API}/update`, "PUT", { ...body, templateId: design._id }) : await send(API, "POST", { ...body, createdBy: me });
    setSaving(false);
    if (answer.error) return say(`Not saved. ${answer.error}`, true);
    say(`Saved "${body.name}".`);
    onDone();
  };

  return (
    <form onSubmit={handleSave} aria-label={design ? `Edit ${design.name}` : "New badge"} className="grid gap-x-8 gap-y-5 bg-gray-900 p-4 sm:p-6 xl:grid-cols-2">
      <div className="space-y-5">
        <Field label="Name">
          <input name="name" required autoFocus defaultValue={design?.name} className="field" />
        </Field>
        <Field label="What it is for">
          <textarea name="description" required rows={3} defaultValue={design?.description} className="field py-2.5" />
        </Field>
        <Field label="Color">
          <input name="color" type="color" defaultValue={design?.color || "#feb201"} className="h-12 w-20 cursor-pointer rounded border-2 border-gray-500 bg-gray-950 p-1" />
        </Field>
        <Check name="isActive" title="Can be given to players" defaultChecked={design?.isActive ?? true} />
      </div>
      <PicturePicker picked={icon} onPick={(path) => { setIcon(path); say(""); }} uploader={me} say={say} />
      <SaveButtons saving={saving} label="Save badge" onCancel={onCancel} />
    </form>
  );
};

export default function BadgeDesigns() {
  const { list, error, reload } = useList<BadgeDesign>(API, "templates");
  // "new", or the id of the one being edited
  const [editing, setEditing] = useState<string | null>(null);
  const [notice, say] = useNotice();

  const done = () => {
    setEditing(null);
    reload();
  };

  const act = async (request: ReturnType<typeof send>, text: string) => {
    const answer = await request;
    say(answer.error ?? text, Boolean(answer.error));
    if (!answer.error) reload();
  };

  const handleDelete = ({ _id, name }: BadgeDesign) => {
    if (confirm(`Delete the badge "${name}"? This can't be undone.`)) act(send(`${API}/delete`, "DELETE", { templateId: _id }), `Deleted "${name}".`);
  };

  return (
    <>
      <AdminHead title="Badge designs" text="The badges you can give to players.">
        <button type="button" onClick={() => setEditing("new")} className="btn-primary">
          New badge
        </button>
      </AdminHead>
      {editing === "new" && <DesignForm say={say} onDone={done} onCancel={() => setEditing(null)} />}
      <ListState list={list} error={error} reload={reload} empty="No badges yet. Make the first one." />
      <ul className="border-b border-gray-700 empty:hidden">
        {list?.map((d) => (
          <li key={d._id} className="border-t border-gray-700 first:border-t-0">
            {editing === d._id ? (
              <DesignForm design={d} say={say} onDone={done} onCancel={() => setEditing(null)} />
            ) : (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4">
                <BadgeIcon src={d.icon} size={64} />
                <div className="min-w-0 flex-1 basis-56">
                  <h2 className="text-xl font-bold">{d.name}</h2>
                  <p className="mt-1 text-gray-300">{d.description}</p>
                  {!d.isActive && <p className="font-semibold text-red-400">Paused, can&apos;t be given</p>}
                </div>
                <div className="-ml-3 flex flex-wrap lg:ml-0">
                  <button
                    type="button"
                    onClick={() => act(send(`${API}/toggle-status`, "PATCH", { templateId: d._id, isActive: !d.isActive }), d.isActive ? `Paused "${d.name}".` : `"${d.name}" can be given again.`)}
                    aria-label={`${d.isActive ? "Pause" : "Resume"} ${d.name}`}
                    className="btn px-3 hover:bg-gray-800"
                  >
                    {d.isActive ? "Pause" : "Resume"}
                  </button>
                  <button type="button" onClick={() => setEditing(d._id)} aria-label={`Edit ${d.name}`} className="btn px-3 hover:bg-gray-800">
                    Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(d)} aria-label={`Delete ${d.name}`} className={DELETE}>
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
