import React from "react";
import Link from "next/link";
import Paw from "@/components/Paw";

interface Step {
  title: string;
  note?: string;
  href?: string;
  onClick?: () => void;
  current?: boolean;
}

/** Lessons as the cat's trail: one numbered paw print each. The amber one is where you are, or where to start. */
const Paws = ({ items, label }: { items: Step[]; label: string }) => {
  const here = Math.max(0, items.findIndex((item) => item.current));
  return (
    <nav aria-label={label} className="wrap pb-8 pt-2 lg:pb-20">
      <ol className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 lg:gap-y-14">
        {items.map((item, i) => {
          const look = { className: "group block w-full rounded text-center text-lg font-bold leading-tight" };
          const body = (
            <>
              <Paw
                className={`mx-auto mb-2 w-28 transition-colors group-hover:text-red-400 lg:w-40 ${i % 2 ? "rotate-[9deg]" : "-rotate-[9deg]"} ${
                  i === here ? "text-amber-400" : "text-gray-700"
                }`}
              >
                <text x="50" y="77" textAnchor="middle" fontSize="30" fontWeight="800" className={i === here ? "fill-gray-950" : "fill-gray-50 group-hover:fill-gray-950"}>
                  {i + 1}
                </text>
              </Paw>
              <span className="block break-words">{item.title}</span>
              {item.note && <span className="mt-1 block text-base font-medium text-gray-300">{item.note}</span>}
              {item.current && <span className="mt-1 block text-base font-medium text-amber-400">You are here</span>}
            </>
          );
          return (
            <li key={i} className="min-w-0 lg:even:translate-y-10">
              {item.href ? (
                <Link href={item.href} {...look}>
                  {body}
                </Link>
              ) : (
                <button type="button" onClick={item.onClick} aria-current={item.current ? "step" : undefined} {...look}>
                  {body}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Paws;
