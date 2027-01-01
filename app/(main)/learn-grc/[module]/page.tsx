"use client";
import Masthead from "@/components/Masthead";
import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getModuleBySlug } from "@/lib/grc-data";
import PageMessage from "@/components/PageMessage";

export default function GRCModulePage() {
  const params = useParams();
  const mod = getModuleBySlug(params.module as string);

  if (!mod) {
    return (
      <PageMessage title="There is no module here" text="The link may be old, or the address has a typo.">
        <Link href="/learn-grc" className="btn-primary">
          All GRC modules
        </Link>
      </PageMessage>
    );
  }

  const totalLessons = mod.topics.reduce((t, topic) => t + topic.lessons.length, 0);

  return (
    <>
    <Masthead>
      <Link href="/learn-grc" className="link inline-flex min-h-11 items-center">
        All GRC modules
      </Link>
      <h1 className="mt-3 title">{mod.title}</h1>
      <p className="mt-4 max-w-2xl text-lg text-gray-700 dark:text-gray-200">{mod.description}</p>
      <p className="mt-3 text-gray-600 dark:text-gray-300">
        {mod.difficulty}, {totalLessons} lessons, {mod.estimatedTime}
      </p>
    </Masthead>
    <div className="wrap py-12 lg:py-16">
      <div className="space-y-14">
        {mod.topics.map((topic, topicIdx) => (
          <section key={topic.id} className="grid gap-x-12 gap-y-4 lg:grid-cols-[1fr_1.6fr]">
            <div>
              <h2 className="text-2xl font-bold">
                {topicIdx + 1}. {topic.title}
              </h2>
              <p className="mt-2 text-gray-600 dark:text-gray-300">{topic.description}</p>
            </div>
            <ol className="panel self-start p-2">
              {topic.lessons.map((lesson, lessonIdx) => (
                <li key={lesson.id}>
                  <Link
                    href={`/learn-grc/${mod.slug}/${topic.id}/${lesson.id}`}
                    className="flex min-h-11 items-center gap-4 rounded-md px-4 py-3 transition-colors hover:bg-gray-200 dark:hover:bg-gray-800"
                  >
                    <span className="w-8 shrink-0 tabular-nums text-gray-600 dark:text-gray-300">
                      {topicIdx + 1}.{lessonIdx + 1}
                    </span>
                    <span className="flex-1 font-semibold">{lesson.title}</span>
                    <span className="shrink-0 text-sm text-gray-600 dark:text-gray-300">{lesson.duration}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
    </>
  );
}
