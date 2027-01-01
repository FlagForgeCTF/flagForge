"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import CatBox from "@/components/CatBox";
import { send, useList } from "@/components/AdminParts";
import { CATEGORIES } from "@/lib/categories";

const ADMIN = "/roles/developers/admins";

interface DashboardStats {
  totalChallenges: number;
  activeChallenges: number;
  totalUsers: number;
  recentActivity: number;
  newUsersThisWeek: number;
  totalArchivedChallenges: number;
}

export default function AdminOverview() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState("");
  const { list: challenges } = useList<{ category: string }>("/api/admin/problems?limit=1000", "data");

  const fetchStats = async () => {
    const answer = await send("/api/admin/dashboard-stats");
    setError(answer.error ?? "");
    if (answer.data) setStats(answer.data.stats);
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const figures = stats && [
    { name: "Players", value: stats.totalUsers, note: `${stats.newUsersThisWeek} new this week` },
    { name: "Open challenges", value: stats.activeChallenges, note: `${stats.totalChallenges - stats.activeChallenges} closed` },
    { name: "Solves", value: stats.recentActivity, note: "in the last 24 hours" },
    { name: "Past challenges", value: stats.totalArchivedChallenges, note: "from earlier events" },
  ];

  // Every known category, so the empty ones show too
  const counts = new Map(CATEGORIES.map((name) => [name, 0]));
  challenges?.forEach((c) => counts.set(c.category, (counts.get(c.category) ?? 0) + 1));
  const categories = [...counts].sort((a, b) => b[1] - a[1]);
  const most = Math.max(1, categories[0][1]);

  return (
    <>
      <CatBox className="cat-peek border-b-[3px] border-amber-400 max-lg:[&>canvas]:hidden" mood="happy">
        <div className="flex pb-7 pt-6 lg:min-h-72 lg:items-end lg:pt-10">
          <div className="cat-words relative min-w-0 lg:max-w-[58%]">
            <h1 className="title">The cat obeys you.</h1>
            <p className="mt-3 text-lg text-gray-300">You&apos;re an admin. What you change here is live right away.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href={`${ADMIN}/uploads`} className="btn-primary">
                New challenge
              </Link>
              <Link href={`${ADMIN}/paths`} className="btn-quiet">
                Write a course
              </Link>
              <Link href={`${ADMIN}/labs`} className="btn-quiet">
                Write a lab
              </Link>
            </div>
          </div>
        </div>
      </CatBox>

      {error && (
        <div role="alert" className="mt-8">
          <p className="font-semibold text-red-400">{error}</p>
          <button type="button" onClick={fetchStats} className="btn-quiet mt-3">
            Load the numbers again
          </button>
        </div>
      )}

      {figures && (
        <dl className="grid grid-cols-2 gap-x-6 gap-y-8 py-10 xl:grid-cols-4">
          {figures.map(({ name, value, note }) => (
            <div key={name} className="flex flex-col">
              <dt className="order-2 mt-2 font-bold">{name}</dt>
              <dd className="text-[clamp(2.75rem,5vw,4.5rem)] font-extrabold leading-none tracking-[-0.05em]">{value.toLocaleString()}</dd>
              <dd className="order-3 text-gray-300">{note}</dd>
            </div>
          ))}
        </dl>
      )}

      {challenges && (
        <section className="mt-4">
          <h2 className="text-2xl font-extrabold">Challenges in each category</h2>
          <p className="mt-1 text-gray-300">The short ones need your next idea.</p>
          <ul className="mt-4">
            {categories.map(([name, count]) => (
              <li key={name}>
                <Link
                  href={`${ADMIN}/manage-challenges?category=${encodeURIComponent(name)}`}
                  className="group grid min-h-11 grid-cols-[9.5rem_minmax(0,1fr)] items-center gap-4 rounded hover:text-amber-400 sm:grid-cols-[13rem_minmax(0,1fr)]"
                >
                  <span className="font-semibold">{name}</span>
                  <span className="flex items-center gap-3">
                    <span aria-hidden="true" className="h-4 rounded-r bg-amber-400 group-hover:bg-white" style={{ width: `${(count / most) * 88}%` }} />
                    <span className={`shrink-0 font-bold tabular-nums ${count ? "" : "text-red-400"}`}>{count || "None yet"}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
