"use client";
import Masthead from "@/components/Masthead";
import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getModuleBySlug, getLessonById, getTopicById } from "@/lib/grc-data";
import PageMessage from "@/components/PageMessage";
import { X } from "lucide-react";

// ─── Simple content renderer ────────────────────────────────────
function renderContent(raw: string) {
  // Split into paragraphs by double newline
  const blocks = raw.split(/\n\n+/);
  return blocks.map((block, i) => {
    const trimmed = block.trim();
    if (!trimmed) return null;

    // Numbered list item: "1. **Title** — body" or "1. text"
    if (/^\d+\.\s/.test(trimmed)) {
      const items = trimmed.split(/\n(?=\d+\.\s)/);
      return (
        <ol key={i} className="my-5 list-decimal space-y-3 pl-6">
          {items.map((item, j) => (
            <li key={j} className="pl-1" dangerouslySetInnerHTML={{ __html: inlineFormat(item.replace(/^\d+\.\s+/, "")) }} />
          ))}
        </ol>
      );
    }

    // Bullet list: starts with "- "
    if (/^[-•]\s/.test(trimmed)) {
      const items = trimmed.split(/\n[-•]\s/);
      return (
        <ul key={i} className="my-5 list-disc space-y-2 pl-6">
          {items.map((item, j) => (
            <li key={j} className="pl-1" dangerouslySetInnerHTML={{ __html: inlineFormat(item.replace(/^[-•]\s/, "")) }} />
          ))}
        </ul>
      );
    }

    // Heading: starts with **text** alone on first line
    if (/^\*\*[^*]+\*\*$/.test(trimmed)) {
      return (
        <h2
          key={i}
          className="mb-2 mt-8 text-xl font-bold"
          dangerouslySetInnerHTML={{ __html: inlineFormat(trimmed) }}
        />
      );
    }

    // Normal paragraph
    return (
      <p
        key={i}
        className="my-5"
        dangerouslySetInnerHTML={{ __html: inlineFormat(trimmed) }}
      />
    );
  });
}

function inlineFormat(text: string): string {
  return text
    // Bold **text**
    .replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold">$1</strong>')
    // Italic *text*
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    // Inline code `text`
    .replace(/`([^`]+)`/g, '<code class="rounded bg-gray-200 px-1.5 py-0.5 font-mono text-sm dark:bg-gray-800">$1</code>');
}

// ─── Lesson list ────────────────────────────────────────────────
function LessonList({
  mod,
  currentTopicId,
  currentLessonId,
  onNavigate,
}: {
  mod: NonNullable<ReturnType<typeof getModuleBySlug>>;
  currentTopicId: string;
  currentLessonId: string;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Lessons" className="space-y-5">
      {mod.topics.map((topic, ti) => (
        <div key={topic.id}>
          <p className="px-3 text-sm font-semibold">
            {ti + 1}. {topic.title}
          </p>
          {topic.lessons.map((lesson) => {
            const isActive = topic.id === currentTopicId && lesson.id === currentLessonId;
            return (
              <Link
                key={lesson.id}
                href={`/learn-grc/${mod.slug}/${topic.id}/${lesson.id}`}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={`mt-1 block rounded-md px-3 py-2 text-sm transition-colors ${
                  isActive
                    ? "bg-gray-900 font-semibold text-white dark:bg-gray-100 dark:text-gray-900"
                    : "text-gray-700 hover:bg-gray-200 dark:text-gray-200 dark:hover:bg-gray-800"
                }`}
              >
                {lesson.title}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

// ─── Main page ──────────────────────────────────────────────────
export default function GRCLessonPage() {
  const params = useParams();
  const moduleSlug = params.module as string;
  const topicId = params.topic as string;
  const lessonId = params.lesson as string;

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const mod = getModuleBySlug(moduleSlug);
  const topic = getTopicById(moduleSlug, topicId);
  const lesson = getLessonById(moduleSlug, topicId, lessonId);

  // Build flat lesson list for prev/next navigation
  const flatLessons: { moduleSlug: string; topicId: string; lessonId: string; lessonTitle: string }[] = [];
  if (mod) {
    for (const t of mod.topics) {
      for (const l of t.lessons) {
        flatLessons.push({ moduleSlug: mod.slug, topicId: t.id, lessonId: l.id, lessonTitle: l.title });
      }
    }
  }
  const currentIdx = flatLessons.findIndex((x) => x.topicId === topicId && x.lessonId === lessonId);
  const prevLesson = currentIdx > 0 ? flatLessons[currentIdx - 1] : null;
  const nextLesson = currentIdx < flatLessons.length - 1 ? flatLessons[currentIdx + 1] : null;

  if (!mod || !topic || !lesson) {
    return (
      <PageMessage title="There is no lesson here" text="The link may be old, or the address has a typo.">
        <Link href="/learn-grc" className="btn-primary">
          All GRC modules
        </Link>
      </PageMessage>
    );
  }

  return (
    <>
      <Masthead>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p>
            <Link href={`/learn-grc/${mod.slug}`} className="link inline-flex min-h-11 items-center">
              {mod.title}
            </Link>
            <span>, {topic.title}</span>
          </p>
          <button onClick={() => setSidebarOpen(true)} className="btn-quiet lg:hidden">
            All lessons
          </button>
        </div>
        <h1 className="mt-3 max-w-4xl text-3xl font-extrabold sm:text-5xl">{lesson.title}</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-300">{lesson.duration} read</p>
      </Masthead>
    <div className="wrap py-10 lg:grid lg:grid-cols-[16rem_1fr] lg:gap-14 lg:py-14">
      <aside className="hidden lg:block">
        <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto pr-2">
          <LessonList mod={mod} currentTopicId={topicId} currentLessonId={lessonId} />
        </div>
      </aside>

      {sidebarOpen && (
        <div className="lg:hidden">
          <div className="fixed inset-0 z-50 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <div className="fixed inset-y-0 right-0 z-50 w-80 max-w-[85vw] overflow-y-auto bg-white p-4 dark:bg-gray-950">
            <div className="mb-3 flex items-center justify-between pl-3">
              <p className="font-semibold">Lessons in this module</p>
              <button
                onClick={() => setSidebarOpen(false)}
                aria-label="Close lesson list"
                className="flex h-11 w-11 items-center justify-center rounded-md hover:bg-gray-200 dark:hover:bg-gray-800"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <LessonList mod={mod} currentTopicId={topicId} currentLessonId={lessonId} onNavigate={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      <article className="min-w-0 max-w-prose">
        <div className="text-lg leading-relaxed">{renderContent(lesson.content)}</div>

        <section className="panel mt-10 p-6">
          <h2 className="text-xl font-bold">What to remember</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            {lesson.keyTakeaways.map((point, i) => (
              <li key={i}>{point}</li>
            ))}
          </ul>
        </section>

        <nav aria-label="Previous and next lesson" className="mt-8 grid gap-3 sm:grid-cols-2">
          {prevLesson && (
            <Link
              href={`/learn-grc/${prevLesson.moduleSlug}/${prevLesson.topicId}/${prevLesson.lessonId}`}
              className="panel p-4"
            >
              <span className="text-sm text-gray-600 dark:text-gray-300">Previous</span>
              <span className="block font-semibold">{prevLesson.lessonTitle}</span>
            </Link>
          )}
          {nextLesson ? (
            <Link
              href={`/learn-grc/${nextLesson.moduleSlug}/${nextLesson.topicId}/${nextLesson.lessonId}`}
              className="rounded bg-amber-400 p-4 text-gray-950 transition-colors hover:bg-amber-300 sm:col-start-2"
            >
              <span className="text-sm">Next</span>
              <span className="block font-semibold">{nextLesson.lessonTitle}</span>
            </Link>
          ) : (
            <Link
              href="/learn-grc"
              className="rounded bg-amber-400 p-4 text-gray-950 transition-colors hover:bg-amber-300 sm:col-start-2"
            >
              <span className="text-sm">That was the last lesson</span>
              <span className="block font-semibold">Pick another module</span>
            </Link>
          )}
        </nav>
      </article>
    </div>
    </>
  );
}
