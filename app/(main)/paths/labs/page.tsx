import type { Metadata } from "next";
import LabList from "@/components/LabList";
import Masthead from "@/components/Masthead";

export const metadata: Metadata = {
  title: "Labs",
  description: "Learn web hacking step by step in your browser: see how a website works, break it yourself, then fix it.",
  alternates: { canonical: "/paths/labs" },
};

export default function LabsPage() {
  return (
    <>
      <Masthead cat>
        <h1 className="title">Break it yourself</h1>
        <p className="mt-4 max-w-xl text-lg font-medium">
          Learn web hacking from zero, one step at a time. See how a website works, break it with your own hands, then fix it. Start with the first lab.
        </p>
      </Masthead>
      <LabList />
    </>
  );
}
