import React from "react";
import Link from "next/link";

/** One course as one big line. */
const CourseRow = ({ href, title, text, meta }: { href: string; title: string; text: string; meta: string }) => (
  <Link href={href} className="row-link group block">
    <span className="wrap grid gap-x-16 gap-y-3 py-7 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center lg:py-10">
      <span className="text-[clamp(2rem,4.4vw,4.5rem)] font-extrabold leading-none tracking-[-0.045em]">{title}</span>
      <span className="max-w-prose text-lg">
        {text}
        <span className="mt-2 block font-bold text-amber-400 group-hover:text-gray-950 group-focus-visible:text-gray-950">{meta}</span>
      </span>
    </span>
  </Link>
);

export default CourseRow;
