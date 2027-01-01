"use client";

import { AdminHead, DELETE } from "@/components/AdminParts";
import LessonText from "@/components/LessonText";
import React, { useDeferredValue, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import Loading from "@/components/loading";

const DIFFICULTIES = ["Easy", "Medium", "Hard", "Insane"];

interface Lesson {
  title: string;
  body: string;
}

const EMPTY_FORM = { title: "", description: "", difficulty: "Easy", challenges: [] as string[], sections: [] as Lesson[] };

interface PathSummary {
  _id: string;
  title: string;
  slug: string;
  difficulty: string;
  total: number;
  sectionCount: number;
}

const swap = <T,>(list: T[], index: number, delta: number) => {
  const next = [...list];
  [next[index], next[index + delta]] = [next[index + delta], next[index]];
  return next;
};

/** Up, down and remove for one line of an ordered list. */
const RowButtons = ({ name, index, count, onMove, onRemove }: { name: string; index: number; count: number; onMove: (delta: number) => void; onRemove: () => void }) => {
  const button = "flex h-11 w-11 shrink-0 items-center justify-center rounded text-gray-300 hover:bg-gray-800 hover:text-white disabled:opacity-30";
  return (
    <>
      <button type="button" disabled={index === 0} onClick={() => onMove(-1)} aria-label={`Move ${name} up`} className={button}>
        <ArrowUp className="h-4 w-4" />
      </button>
      <button type="button" disabled={index === count - 1} onClick={() => onMove(1)} aria-label={`Move ${name} down`} className={button}>
        <ArrowDown className="h-4 w-4" />
      </button>
      <button type="button" onClick={onRemove} aria-label={`Remove ${name}`} className={`${button} text-red-400`}>
        <X className="h-4 w-4" />
      </button>
    </>
  );
};

export default function ManageCourses() {
  const router = useRouter();
  const { status } = useSession();
  const [paths, setPaths] = useState<PathSummary[]>([]);
  const [challenges, setChallenges] = useState<{ _id: string; title: string; category: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saved, setSaved] = useState(EMPTY_FORM);
  // Slug of the course being edited; null while creating
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [lessonAt, setLessonAt] = useState(0);
  const [message, setMessage] = useState({ text: "", bad: false });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const unsaved = formOpen && form !== saved;
  const lesson = form.sections[lessonAt];
  const previewText = useDeferredValue(lesson?.body ?? "");

  const fetchPaths = async () => {
    const res = await fetch("/api/paths", { cache: "no-store" });
    const data = await res.json();
    if (data.success) setPaths(data.paths);
  };

  useEffect(() => {
    if (status !== "authenticated") return;
    Promise.all([
      fetchPaths(),
      fetch("/api/admin/problems?limit=1000")
        .then((res) => res.json())
        .then((data) => data.success && setChallenges(data.data)),
    ])
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [status]);

  // Signed out while writing: stay, or the unsaved text is gone
  useEffect(() => {
    if (status === "unauthenticated" && !unsaved) router.push("/authentication");
  }, [status, unsaved, router]);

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

  const openForm = (next: typeof EMPTY_FORM, slug: string | null) => {
    setForm(next);
    setSaved(next);
    setEditingSlug(slug);
    setLessonAt(0);
    setMessage({ text: "", bad: false });
    setFormOpen(true);
    window.scrollTo(0, 0);
  };

  const openEdit = async (slug: string) => {
    const data = await fetch(`/api/paths/${encodeURIComponent(slug)}`, { cache: "no-store" })
      .then((res) => res.json())
      .catch(() => ({}));
    if (!data.success) return setMessage({ text: data.message || "That course didn't load. Try again.", bad: true });
    const { title, description, difficulty, challenges: ids, sections } = data.path;
    // Drop ids of challenges that were deleted since the course was saved
    const existing = new Set(challenges.map((c) => c._id));
    openForm({ title, description, difficulty, challenges: ids.map(String).filter((id: string) => existing.has(id)), sections }, slug);
  };

  const closeForm = () => {
    if (unsaved && !confirm("Close without saving? Your changes will be lost.")) return;
    setMessage({ text: "", bad: false });
    setFormOpen(false);
  };

  const handleDelete = async ({ slug, title }: PathSummary) => {
    if (!confirm(`Delete "${title}"? Its lessons are gone for good. Challenges and solves are not affected.`)) return;
    const res = await fetch(`/api/paths/${encodeURIComponent(slug)}`, { method: "DELETE" }).catch(() => null);
    if (res?.ok) setPaths((prev) => prev.filter((p) => p.slug !== slug));
    setMessage(res?.ok ? { text: `Deleted "${title}".`, bad: false } : { text: "The course was not deleted. Try again.", bad: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const empty = form.sections.findIndex((s) => !s.title.trim() || !s.body.trim());
    if (empty >= 0) {
      setLessonAt(empty);
      return setMessage({ text: `Lesson ${empty + 1} still needs a title and some text.`, bad: true });
    }
    setIsSubmitting(true);
    setMessage({ text: "", bad: false });
    try {
      const res = await fetch(editingSlug ? `/api/paths/${encodeURIComponent(editingSlug)}` : "/api/paths", {
        method: editingSlug ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.status === 401) return setMessage({ text: "You were signed out. Sign in again in another tab, then press Save here. Your text is still here.", bad: true });
      if (!res.ok) return setMessage({ text: data.message || data.error || "The course was not saved. Try again.", bad: true });
      // Stay in the form, so a long course can be saved as it grows
      setSaved(form);
      setEditingSlug(data.path.slug);
      setMessage({ text: "Saved. Readers see it now.", bad: false });
      fetchPaths().catch(console.error);
    } catch (err) {
      console.error(err);
      setMessage({ text: "The course was not saved. Check your connection and try again.", bad: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  const setLesson = (change: Partial<Lesson>) => setForm({ ...form, sections: form.sections.map((s, i) => (i === lessonAt ? { ...s, ...change } : s)) });

  const addLesson = () => {
    setForm({ ...form, sections: [...form.sections, { title: "", body: "" }] });
    setLessonAt(form.sections.length);
  };

  const moveLesson = (index: number, delta: number) => {
    setForm({ ...form, sections: swap(form.sections, index, delta) });
    // The open lesson stays open, wherever it moved
    if (lessonAt === index) setLessonAt(index + delta);
    else if (lessonAt === index + delta) setLessonAt(index);
  };

  const removeLesson = (index: number) => {
    const { title, body } = form.sections[index];
    if ((title || body) && !confirm(`Remove "${title || `lesson ${index + 1}`}" and its text?`)) return;
    setForm({ ...form, sections: form.sections.filter((_, i) => i !== index) });
    if (lessonAt > 0 && index <= lessonAt) setLessonAt(lessonAt - 1);
  };

  const titleOf = (id: string) => challenges.find((c) => c._id === id)?.title ?? id;
  const available = challenges.filter((c) => !form.challenges.includes(c._id));
  const notice = (
    <p role="status" className={`min-h-6 font-semibold ${message.bad ? "text-red-400" : "text-amber-400"}`}>
      {(message.bad || !unsaved) && message.text}
    </p>
  );

  if (loading) return <Loading />;

  if (!formOpen) {
    return (
      <>
        <AdminHead title="Courses" text="Write lessons, pick challenges to solve, or both.">
          <button type="button" onClick={() => openForm(EMPTY_FORM, null)} className="btn-primary">
            <Plus className="h-4 w-4" aria-hidden="true" /> New course
          </button>
        </AdminHead>
        <div>
          {notice}
          {paths.length === 0 && <p className="border-t border-gray-700 py-8 text-gray-300">No courses yet.</p>}
          <ul className="border-b border-gray-700 empty:hidden">
            {paths.map((p) => (
              <li key={p._id} className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-gray-700 py-4 first:border-t-0">
                <div className="min-w-0 flex-1 basis-64">
                  <h2 className="text-xl font-bold">{p.title}</h2>
                  <p className="mt-1 text-gray-300">
                    {`${p.difficulty}, ${p.sectionCount} lesson${p.sectionCount === 1 ? "" : "s"}, ${p.total} challenge${p.total === 1 ? "" : "s"}`}
                  </p>
                </div>
                <button type="button" onClick={() => openEdit(p.slug)} aria-label={`Edit ${p.title}`} className="btn px-3 hover:bg-gray-800">
                  Edit
                </button>
                <button type="button" onClick={() => handleDelete(p)} aria-label={`Delete ${p.title}`} className={DELETE}>
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </div>
      </>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <AdminHead title={editingSlug ? "Edit course" : "New course"} text="Readers see it as soon as you save.">
        <button type="button" onClick={closeForm} className="link inline-flex min-h-11 items-center">
          All courses
        </button>
      </AdminHead>

      <div className="space-y-12 py-8">
        <section className="grid max-w-5xl gap-5 sm:grid-cols-[minmax(0,1fr)_12rem]">
          <label className="block">
            <span className="mb-1.5 block font-semibold">Title</span>
            <input required maxLength={100} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="field" />
          </label>
          <label className="block">
            <span className="mb-1.5 block font-semibold">Difficulty</span>
            <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })} className="field">
              {DIFFICULTIES.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
          {editingSlug && form.title.trim().toLowerCase() !== saved.title.trim().toLowerCase() && (
            <p role="status" className="font-semibold text-amber-400 sm:col-span-2">
              The page address follows the title. After you save, links to the old address stop working.
            </p>
          )}
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block font-semibold">Description</span>
            <textarea required maxLength={2000} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="field py-2.5" />
          </label>
        </section>

        <section>
          <h2 className="text-2xl font-extrabold">Lessons</h2>
          <p className="mt-1 text-gray-300">Read in this order. A course can also have no lessons, only challenges.</p>
          <div className="mt-5 grid gap-8 xl:grid-cols-[18rem_minmax(0,1fr)] 2xl:grid-cols-[22rem_minmax(0,1fr)]">
            <div>
              <ol className="border-b border-gray-700 empty:hidden">
                {form.sections.map((s, i) => (
                  <li key={i} className={`flex items-center border-t border-gray-700 ${i === lessonAt ? "bg-gray-900" : ""}`}>
                    <button
                      type="button"
                      onClick={() => setLessonAt(i)}
                      aria-current={i === lessonAt || undefined}
                      className="min-h-12 min-w-0 flex-1 break-words px-3 py-2 text-left font-semibold leading-snug hover:text-amber-400 aria-[current]:text-amber-400"
                    >
                      {i + 1}. {s.title || "No title yet"}
                    </button>
                    <RowButtons name={s.title || `lesson ${i + 1}`} index={i} count={form.sections.length} onMove={(d) => moveLesson(i, d)} onRemove={() => removeLesson(i)} />
                  </li>
                ))}
              </ol>
              <button type="button" onClick={addLesson} disabled={form.sections.length >= 100} className="btn-quiet mt-4">
                <Plus className="h-4 w-4" aria-hidden="true" /> Add a lesson
              </button>
            </div>

            {lesson && (
              <div className="min-w-0">
                <label className="block">
                  <span className="mb-1.5 block font-semibold">Lesson {lessonAt + 1} title</span>
                  <input maxLength={150} value={lesson.title} onChange={(e) => setLesson({ title: e.target.value })} className="field" />
                </label>
                <div className="mt-5 grid gap-6 lg:grid-cols-2">
                  <div className="flex flex-col">
                    <label htmlFor="lesson-body" className="mb-1.5 font-semibold">
                      Text
                    </label>
                    <textarea
                      id="lesson-body"
                      aria-describedby="lesson-help"
                      maxLength={100000}
                      value={lesson.body}
                      onChange={(e) => setLesson({ body: e.target.value })}
                      className="field h-[36rem] max-h-[75svh] resize-y py-3 font-mono leading-relaxed"
                    />
                    <p id="lesson-help" className="mt-2 text-sm leading-relaxed text-gray-300">
                      <code>### Heading</code>, <code>**bold**</code>, <code>`code`</code>, <code>- list</code>, <code>1. steps</code>, <code>[link](https://…)</code>,{" "}
                      <code>&gt; note</code>, and <code>```</code> on a line before and after a block of code.
                    </p>
                  </div>
                  <div className="flex min-w-0 flex-col">
                    <p className="mb-1.5 font-semibold">What readers see</p>
                    <div tabIndex={0} role="region" aria-label="Preview" className="h-[36rem] max-h-[75svh] overflow-y-auto rounded border border-gray-700 px-5 py-4">
                      <h3 className="mb-4 text-3xl font-extrabold">{lesson.title}</h3>
                      <LessonText>{previewText}</LessonText>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="max-w-3xl">
          <h2 className="text-2xl font-extrabold">Challenges</h2>
          <p className="mt-1 text-gray-300">Solved in this order, each one opens the next. They come after the lessons.</p>
          <ol className="mt-5 border-b border-gray-700 empty:hidden">
            {form.challenges.map((id, i) => (
              <li key={id} className="flex items-center border-t border-gray-700">
                <span className="min-w-0 flex-1 break-words px-3 py-2 font-semibold">
                  {i + 1}. {titleOf(id)}
                </span>
                <RowButtons
                  name={titleOf(id)}
                  index={i}
                  count={form.challenges.length}
                  onMove={(d) => setForm({ ...form, challenges: swap(form.challenges, i, d) })}
                  onRemove={() => setForm({ ...form, challenges: form.challenges.filter((c) => c !== id) })}
                />
              </li>
            ))}
          </ol>
          <select value="" onChange={(e) => e.target.value && setForm({ ...form, challenges: [...form.challenges, e.target.value] })} className="field mt-4" aria-label="Add a challenge">
            <option value="">Add a challenge</option>
            {available.map((c) => (
              <option key={c._id} value={c._id}>
                {c.title} ({c.category})
              </option>
            ))}
          </select>
        </section>
      </div>

      <div className="sticky bottom-0 z-10 border-t border-gray-700 bg-gray-950">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
          <button type="submit" disabled={isSubmitting || !unsaved || (!form.sections.length && !form.challenges.length)} className="btn-primary">
            {isSubmitting ? "Saving" : "Save course"}
          </button>
          <button type="button" onClick={closeForm} className="btn-quiet">
            {unsaved ? "Cancel" : "Close"}
          </button>
          {notice}
        </div>
      </div>
    </form>
  );
}
