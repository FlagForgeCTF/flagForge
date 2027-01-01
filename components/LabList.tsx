"use client";
import React, { useEffect, useState } from "react";
import CourseRow from "@/components/CourseRow";
import labs from "@/lib/labs";
import { readProgress } from "@/lib/labs/progress";

/** The labs in order, with how far you got in each. */
const LabList = () => {
  const [done, setDone] = useState<Record<string, number>>({});
  useEffect(() => {
    setDone(Object.fromEntries(labs.map((l) => [l.id, l.steps.filter((s) => readProgress(l.id).done.includes(s.tab)).length])));
  }, []);

  return (
    <ol className="mb-16 mt-8 border-b border-gray-700 lg:mb-20">
      {labs.map((lab, i) => {
        const n = done[lab.id] ?? 0, all = lab.steps.length;
        return (
          <li key={lab.id}>
            <CourseRow
              href={`/paths/labs/${lab.id}`}
              title={`${i + 1}. ${lab.title}`}
              text={lab.about}
              meta={n === all ? "Finished. Play it again" : n ? `${n} of ${all} steps done. Continue` : `${all} steps, no account needed`}
            />
          </li>
        );
      })}
    </ol>
  );
};

export default LabList;
