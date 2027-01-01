"use client";
import Masthead from "@/components/Masthead";
import React, { useEffect, useState } from "react";
import CourseRow from "@/components/CourseRow";
import { grcModules, countTotalLessons } from "@/lib/grc-data";
import Loading from "@/components/loading";

interface PathSummary {
  _id: string;
  title: string;
  slug: string;
  description: string;
  difficulty: string;
  total: number;
  completed: number;
  sectionCount: number;
}

const PathsPage = () => {
  const [paths, setPaths] = useState<PathSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/paths", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => (data.success ? setPaths(data.paths) : setError(data.message || "Failed to load paths")))
      .catch(() => setError("Failed to load paths"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;

  return (
    <>
    <Masthead cat>
      <h1 className="title">Follow the cat</h1>
      <p className="mt-4 max-w-xl text-lg font-medium">Courses to read and challenges to solve, one paw print at a time.</p>
    </Masthead>
    <div className="pb-16 pt-8 lg:pb-20">
      {error && (
        <p role="alert" className="wrap mb-6 font-semibold">
          The learning paths didn&apos;t load. Refresh the page to try again.
        </p>
      )}
      <ul className="border-b border-gray-700">
        <li>
          <CourseRow
            href="/paths/labs"
            title="Break it yourself"
            text="Web hacking from zero, in a 3D room. Learn how a login works, break it, see why it broke, then fix it. No account needed."
            meta="Play in your browser"
          />
        </li>
        {paths.map((path) => (
          <li key={path._id}>
            <CourseRow
              href={`/paths/${path.slug}`}
              title={path.title}
              text={path.description}
              meta={[
                path.difficulty,
                ...(path.sectionCount > 0 ? [`${path.sectionCount} lesson${path.sectionCount === 1 ? "" : "s"} to read`] : []),
                ...(path.total > 0 || !path.sectionCount ? [`${path.completed} of ${path.total} challenge${path.total === 1 ? "" : "s"} solved`] : []),
              ].join(", ")}
            />
          </li>
        ))}
        <li>
          <CourseRow
            href="/learn-grc"
            title="Governance, risk and compliance"
            text="The side of security that decides what to protect, measures the risk and proves the rules are followed. Free to read without an account."
            meta={`${grcModules.length} modules, ${countTotalLessons()} lessons`}
          />
        </li>
      </ul>
    </div>
    </>
  );
};

export default PathsPage;
