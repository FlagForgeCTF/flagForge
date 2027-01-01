"use client";
import Masthead from "@/components/Masthead";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import FlagMark from "@/components/FlagMark";
import Paws from "@/components/Paws";
import PageMessage from "@/components/PageMessage";
import Loading from "@/components/loading";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import rehypeRaw from "rehype-raw";

interface Step {
  _id: string;
  title: string;
  category: string;
  points: number;
  solved: boolean;
  locked: boolean;
}

interface Section {
  title: string;
  body: string;
}

interface PathDetail {
  title: string;
  description: string;
  difficulty: string;
  steps: Step[];
  sections: Section[];
}

// Course text is written in the admin area; picture emojis don't belong in a lesson
const withoutEmoji = (text: string) => text.replace(/(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)\uFE0F? ?/gu, "");

const PathPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [path, setPath] = useState<PathDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeSection, setActiveSection] = useState(0);
  const articleRef = useRef<HTMLElement>(null);

  useEffect(() => {
    fetch(`/api/paths/${encodeURIComponent(slug)}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => (data.success ? setPath(data.path) : setError(data.message || "Failed to load path")))
      .catch(() => setError("Failed to load path"))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <Loading />;

  if (!path) {
    return (
      <PageMessage title="This path can't be shown" text={error}>
        <Link href="/paths" className="btn-primary">
          All learning paths
        </Link>
      </PageMessage>
    );
  }

  const header = (meta: string) => (
    <Masthead>
      <Link href="/paths" className="link inline-flex min-h-11 items-center">
        All courses
      </Link>
      <h1 className="mt-3 title">{path.title}</h1>
      <p className="mt-4 max-w-2xl whitespace-pre-line text-lg text-gray-700 dark:text-gray-200">{path.description}</p>
      <p className="mt-4 font-semibold">{meta}</p>
    </Masthead>
  );

  if (path.sections.length > 0) {
    const last = path.sections.length - 1;
    const goTo = (index: number) => {
      setActiveSection(index);
      articleRef.current?.scrollIntoView();
    };
    return (
      <>
        {header(`${path.difficulty}, ${path.sections.length} sections`)}
        <Paws label="Sections" items={path.sections.map((section, i) => ({ title: section.title, onClick: () => goTo(i), current: i === activeSection }))} />
        <div className="border-t border-gray-700">
        <div className="wrap py-12 lg:py-16">
          <article ref={articleRef} className="mx-auto min-w-0 max-w-prose scroll-mt-24">
            <h2 className="text-4xl font-extrabold">{path.sections[activeSection].title}</h2>
            <div className="lesson prose prose-lg prose-gray mt-6 max-w-none dark:prose-invert">
              <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]} rehypePlugins={[rehypeRaw]}>
                {withoutEmoji(path.sections[activeSection].body)}
              </ReactMarkdown>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              {activeSection > 0 && (
                <button onClick={() => goTo(activeSection - 1)} className="btn-quiet">
                  Previous
                </button>
              )}
              {activeSection < last && (
                <button onClick={() => goTo(activeSection + 1)} className="btn-primary">
                  Next: {path.sections[activeSection + 1].title}
                </button>
              )}
            </div>
          </article>
        </div>
        </div>
      </>
    );
  }

  const completed = path.steps.filter((s) => s.solved).length;

  return (
    <>
      {header(`${path.difficulty}, ${completed} of ${path.steps.length} challenges solved`)}
      <div className="wrap py-10 lg:py-14">
      <ol className="max-w-3xl">
        {path.steps.map((step, index) => {
          const isNext = !step.solved && !step.locked;
          const body = (
            <>
              <FlagMark raised={step.solved} className="h-7 w-7" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">
                  {index + 1}. {step.title}
                </span>
                <span className="block text-sm text-gray-600 dark:text-gray-300">
                  {step.category}, {step.points} points
                </span>
              </span>
              <span className="shrink-0 text-sm font-semibold">
                {step.solved ? "Solved" : step.locked ? "Solve the previous one first" : "Open"}
              </span>
            </>
          );
          return (
            <li key={step._id}>
              {step.locked ? (
                <div className="flex items-center gap-4 rounded-md px-4 py-4 text-gray-600 dark:text-gray-400">{body}</div>
              ) : (
                <Link
                  href={`/problems/${step._id}`}
                  className={`flex items-center gap-4 rounded-md px-4 py-4 transition-colors hover:bg-gray-200 dark:hover:bg-gray-800 ${
                    isNext ? "bg-gray-100 dark:bg-gray-900" : ""
                  }`}
                >
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
      </div>
    </>
  );
};

export default PathPage;
