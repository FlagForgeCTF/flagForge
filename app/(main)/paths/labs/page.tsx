import type { Metadata } from "next";
import CourseRow from "@/components/CourseRow";
import Masthead from "@/components/Masthead";
import labs from "@/lib/labs";

export const metadata: Metadata = {
  title: "Labs",
  description: "Small hacks to play in your browser: break a website, see why it broke, then fix it.",
  alternates: { canonical: "/paths/labs" },
};

export default function LabsPage() {
  return (
    <>
      <Masthead cat>
        <h1 className="title">Break it yourself</h1>
        <p className="mt-4 max-w-xl text-lg font-medium">
          Small hacks to play. Break a website, see why it broke, then fix it. Nothing here is real, so nothing gets hurt.
        </p>
      </Masthead>
      <ul className="mb-16 mt-8 border-b border-gray-700 lg:mb-20">
        {labs.map((lab) => (
          <li key={lab.id}>
            <CourseRow
              href={`/paths/labs/${lab.id}`}
              title={lab.title}
              text={lab.about}
              meta={`${lab.missions.length} missions, then a real challenge: ${lab.challenge.title}`}
            />
          </li>
        ))}
      </ul>
    </>
  );
}
