import React from "react";
import Image from "next/image";
import FlagMark from "@/components/FlagMark";
import Newbie from "@/public/badges/0x1.png";
import Scout from "@/public/badges/0x2.png";
import Codebreaker from "@/public/badges/0x3.png";
import Hacker from "@/public/badges/0x4.png";
import Cipher from "@/public/badges/0x5.png";
import Forger from "@/public/badges/0x6.png";
import Conqueror from "@/public/badges/0x7.png";

export const RANK_BADGES = [
  { name: "Newbie", threshold: 0, image: Newbie },
  { name: "Scout", threshold: 200, image: Scout },
  { name: "Codebreaker", threshold: 500, image: Codebreaker },
  { name: "Hacker", threshold: 1000, image: Hacker },
  { name: "Cipher Hunter", threshold: 1500, image: Cipher },
  { name: "Forger", threshold: 2000, image: Forger },
  { name: "Flag Conqueror", threshold: 3000, image: Conqueror },
];

export const currentBadge = (score: number) =>
  RANK_BADGES.findLast((badge) => score >= badge.threshold) ?? RANK_BADGES[0];

export interface SpecialBadge {
  name: string;
  description: string;
  icon: string;
  assignedAt: Date | string;
}

export interface SolvedProblem {
  title: string;
  category: string;
  points: number;
  difficulty?: string;
  completedAt?: string;
}

const formatDay = (date: Date | string) =>
  new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

export const ProfileStats = ({ items }: { items: [label: string, value: React.ReactNode][] }) => (
  <dl className="flex flex-wrap gap-x-10 gap-y-5">
    {items.map(([label, value]) => (
      <div key={label}>
        <dt className="text-sm text-gray-600 dark:text-gray-300">{label}</dt>
        <dd className="text-2xl font-bold tabular-nums">{value}</dd>
      </div>
    ))}
  </dl>
);

export const ProfileTabs = ({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: string; label: string }[];
  active: string;
  onChange: (id: string) => void;
}) => (
  <div className="tab-row">
    {tabs.map((tab) => (
      <button
        key={tab.id}
        onClick={() => onChange(tab.id)}
        aria-pressed={active === tab.id}
        className={`btn shrink-0 px-4 ${
          active === tab.id ? "bg-amber-400 text-gray-950" : "hover:bg-gray-800"
        }`}
      >
        {tab.label}
      </button>
    ))}
  </div>
);

export const BadgeCollection = ({
  score,
  special = [],
  emptyText,
}: {
  score: number;
  special?: SpecialBadge[];
  emptyText: string;
}) => {
  const current = currentBadge(score).name;
  return (
    <div className="space-y-12">
      <section>
        <h2 className="text-2xl font-bold">Rank badges</h2>
        <p className="mt-1 text-gray-600 dark:text-gray-300">Each one unlocks at a points total.</p>
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 lg:grid-cols-7">
          {RANK_BADGES.map((badge) => {
            const earned = score >= badge.threshold;
            return (
              <li key={badge.name}>
                <Image src={badge.image} alt="" width={72} height={72} className={earned ? "" : "opacity-40 grayscale"} />
                <p className="mt-2 font-semibold">{badge.name}</p>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  {badge.name === current ? "Current rank" : earned ? "Earned" : `${badge.threshold.toLocaleString()} points`}
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h2 className="text-2xl font-bold">Special badges</h2>
        {special.length === 0 ? (
          <p className="mt-1 text-gray-600 dark:text-gray-300">{emptyText}</p>
        ) : (
          <ul className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {special.map((badge, index) => (
              <li key={index} className="flex gap-4">
                <Image
                  src={badge.icon}
                  alt=""
                  width={72}
                  height={72}
                  className="h-[72px] w-[72px] shrink-0 rounded-md object-cover"
                  unoptimized
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "/flagforge-logo.png";
                  }}
                />
                <div>
                  <p className="font-semibold">{badge.name}</p>
                  <p className="text-gray-600 dark:text-gray-300">{badge.description}</p>
                  <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">Awarded {formatDay(badge.assignedAt)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export const SolvedList = ({ problems }: { problems: SolvedProblem[] }) => (
  <ul>
    {problems.map((problem, index) => (
      <li
        key={index}
        className="flex items-center gap-4 rounded-md px-2 py-3 odd:bg-white dark:odd:bg-gray-900 sm:px-4"
      >
        <FlagMark raised />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{problem.title}</p>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            {[problem.category, problem.difficulty, problem.completedAt && `solved ${formatDay(problem.completedAt)}`]
              .filter(Boolean)
              .join(", ")}
          </p>
        </div>
        <p className="shrink-0 font-semibold tabular-nums">{problem.points || 0} points</p>
      </li>
    ))}
  </ul>
);
