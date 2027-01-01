"use client";
import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";

/** Title and main action of an admin page. */
export const AdminHead = ({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) => (
  <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5 border-b-[3px] border-amber-400 pb-6 pt-6 lg:pt-10">
    <div className="min-w-0">
      <h1 className="heading">{title}</h1>
      <p className="mt-2 text-lg text-gray-300">{text}</p>
    </div>
    {children}
  </header>
);

export const Field = ({ label, hint, className = "", children }: { label: string; hint?: string; className?: string; children: React.ReactNode }) => (
  <label className={`block min-w-0 ${className}`}>
    <span className="mb-1.5 block font-semibold">{label}</span>
    {children}
    {hint && <span className="mt-1.5 block text-sm text-gray-300">{hint}</span>}
  </label>
);

export const Check = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <label className="flex min-h-11 items-center gap-3 font-semibold">
    <input {...props} type="checkbox" className="h-5 w-5 shrink-0 accent-amber-400" />
    {props.title}
  </label>
);

export const FILE_FIELD = "field py-2 file:mr-4 file:rounded file:border-0 file:bg-gray-700 file:px-3 file:py-1.5 file:font-semibold file:text-white";

/** Search written as a command line. */
export const Grep = ({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) => (
  <label className="prompt min-w-0 flex-1 basis-72 font-mono text-lg font-semibold">
    <span aria-hidden="true" className="pr-3 text-amber-400">
      $ grep
    </span>
    <input type="search" aria-label={label} placeholder={label} value={value} onChange={(e) => onChange(e.target.value)} autoComplete="off" spellCheck={false} className="h-12 placeholder:text-gray-400" />
  </label>
);

export const DELETE = "btn px-3 text-red-400 hover:bg-gray-800";

export const SaveButtons = ({ saving, label, onCancel }: { saving: boolean; label: string; onCancel: () => void }) => (
  <div className="flex flex-wrap gap-3">
    <button type="submit" disabled={saving} className="btn-primary">
      {saving ? "Saving" : label}
    </button>
    <button type="button" onClick={onCancel} className="btn-quiet">
      Cancel
    </button>
  </div>
);

/** Uploaded pictures go missing now and then; the logo stands in. */
export const BadgeIcon = ({ src, size }: { src?: string; size: number }) => (
  <Image
    src={src || "/flagforge-logo.png"}
    alt=""
    width={size}
    height={size}
    unoptimized
    className="shrink-0 rounded object-cover"
    style={{ width: size, height: size }}
    onError={(e) => {
      e.currentTarget.onerror = null;
      e.currentTarget.src = "/flagforge-logo.png";
    }}
  />
);

export const day = (date: string) => new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** One request to the admin API. Returns the answer, or `error` with something to tell the person. */
export const send = async (url: string, method = "GET", body?: unknown): Promise<{ data?: any; error?: string }> => {
  try {
    const plain = body === undefined || body instanceof FormData;
    const res = await fetch(url, { method, cache: "no-store", body: plain ? (body as FormData | undefined) : JSON.stringify(body), headers: plain ? undefined : { "Content-Type": "application/json" } });
    // The middleware answers a signed-out request with a redirect to the sign-in page
    if (res.status === 401 || res.redirected) return { error: "You were signed out. Sign in again in another tab, then try once more." };
    const data = await res.json().catch(() => ({}));
    return res.ok ? { data } : { error: data.message || data.error || "That didn't work. Try again." };
  } catch {
    return { error: "No answer from the server. Check your connection and try again." };
  }
};

/** Asks before the page is left while something isn't saved. */
export const useUnsaved = (unsaved: boolean) => {
  useEffect(() => {
    if (!unsaved) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    // Links inside the site and "Sign out" don't trigger beforeunload
    const ask = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.("a[href], [data-leave]");
      if (!link || link.getAttribute("target") === "_blank" || e.ctrlKey || e.metaKey || confirm("Leave without saving? Your changes will be lost.")) return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", ask, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", ask, true);
    };
  }, [unsaved]);
};

/** A list from the admin API: null while loading. */
export const useList = <T,>(url: string, key: string) => {
  const [list, setList] = useState<T[] | null>(null);
  const [error, setError] = useState("");
  const reload = useCallback(async () => {
    const answer = await send(url);
    setError(answer.error ?? "");
    if (answer.data) setList(answer.data[key] ?? []);
  }, [url, key]);
  useEffect(() => {
    reload();
  }, [reload]);
  return { list, error, reload };
};

/** What stands in for a list that is loading, broken or empty. */
export const ListState = ({ list, error, reload, empty }: { list: unknown[] | null; error: string; reload: () => void; empty: string }) => {
  if (error)
    return (
      <div role="alert" className="py-8">
        <p className="text-lg font-semibold text-red-400">{error}</p>
        <button type="button" onClick={reload} className="btn-quiet mt-4">
          Load again
        </button>
      </div>
    );
  if (!list) return <p role="status" className="py-8 text-gray-300">Loading</p>;
  return list.length ? null : <p className="py-8 text-lg text-gray-300">{empty}</p>;
};

/** A message at the bottom of the screen, where it is seen from any row of a long list. */
export const useNotice = () => {
  const [message, setMessage] = useState({ text: "", bad: false });
  const say = useCallback((text: string, bad = false) => setMessage({ text, bad }), []);
  const notice = (
    <div role="status" className="fixed inset-x-4 bottom-4 z-40 flex justify-center">
      {message.text && (
        <p className={`flex max-w-2xl items-center gap-2 rounded border-2 bg-gray-950 py-1 pl-4 pr-1 font-semibold ${message.bad ? "border-red-400 text-red-300" : "border-amber-400 text-amber-400"}`}>
          {message.text}
          <button type="button" onClick={() => say("")} aria-label="Dismiss" className="flex h-11 w-11 shrink-0 items-center justify-center rounded hover:bg-gray-800">
            <X className="h-4 w-4" />
          </button>
        </p>
      )}
    </div>
  );
  return [notice, say] as const;
};
