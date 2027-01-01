"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { AdminHead, Field, send, useNotice } from "@/components/AdminParts";

const CATEGORIES = [
  "Tools & Frameworks",
  "CTF Resources & Writeups",
  "CyberSecurity Essentials",
  "Web Essentials",
  "Linux Essentials",
  "Blue Team",
  "Red Team",
  "Cryptography",
  "Forensics",
];

export default function AddResource() {
  const { data: session } = useSession();
  const [saving, setSaving] = useState(false);
  const [notice, say] = useNotice();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    setSaving(true);
    const answer = await send("/api/resources", "POST", {
      ...fields,
      uploadedBy: session?.user?.name || session?.user?.email?.split("@")[0] || "admin",
      createdAt: new Date().toISOString(),
    });
    setSaving(false);
    if (answer.error) return say(`Not added. ${answer.error}`, true);
    form.reset();
    say(`"${fields.title}" is on the resources page.`);
  };

  return (
    <>
      <AdminHead title="Add a resource" text="A tool, writeup or article worth a player's time.">
        <Link href="/resources" className="btn-quiet">
          See all resources
        </Link>
      </AdminHead>
      <form onSubmit={handleSubmit} className="grid max-w-4xl gap-5 py-8 sm:grid-cols-2">
        <Field label="Title">
          <input name="title" required pattern=".*\S.*" className="field" />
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
        <Field label="Link" className="sm:col-span-2">
          <input name="resourceLink" type="url" required placeholder="https://" className="field" />
        </Field>
        <Field label="Description" className="sm:col-span-2">
          <textarea name="description" required rows={5} className="field py-2.5" />
        </Field>
        <div>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? "Adding" : "Add resource"}
          </button>
        </div>
      </form>
      {notice}
    </>
  );
}
