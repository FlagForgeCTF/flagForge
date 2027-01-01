"use client";
import React, { useState, useEffect, useMemo, useRef } from "react";
import CatBox from "@/components/CatBox";
import Loading from "@/components/loading";
import type { Cat } from "@/lib/cat";
import { useSession } from "next-auth/react";
import Link from "next/link";

interface Problem {
  _id: string;
  title: string;
  description: string;
  category: string;
  points: number;
  expired?: boolean;
  expiryDate?: string;
  solveCount?: number;
}

interface ApiResponse {
  data: Problem[];
  totalScore: number;
  questionDone: { questionId?: string }[];
}

const UPDATE_INTERVAL = 60000; // 1 minute

const timeLeft = (expiryDate: string, now: number): string => {
  const minutes = Math.floor((new Date(expiryDate).getTime() - now) / 60000);
  if (minutes <= 0) return "closed";
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  if (days > 0) return `${days}d ${hours}h left`;
  return hours > 0 ? `${hours}h ${minutes % 60}m left` : `${minutes}m left`;
};

const Page: React.FC = () => {
  const { status: sessionStatus } = useSession();
  const [answer, setAnswer] = useState<ApiResponse | null>(null);
  const [failed, setFailed] = useState(false);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const cat = useRef<Cat>(null);

  // Everyone may browse; an account is only needed to submit a flag.
  // shortcut: all challenges come in one request (the API allows 1000), page through it beyond that
  useEffect(() => {
    setCategory(new URLSearchParams(location.search).get("category") ?? "All");
    fetch("/api/problems?limit=1000")
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((answer: ApiResponse) => setAnswer({ ...answer, data: answer.data.sort((a, b) => Number(a.expired ?? false) - Number(b.expired ?? false) || (b.solveCount ?? 0) - (a.solveCount ?? 0)) }))
      .catch((error) => {
        console.error("Failed to fetch challenges:", error);
        setFailed(true);
      });
    const timer = setInterval(() => setNow(Date.now()), UPDATE_INTERVAL);
    return () => clearInterval(timer);
  }, []);

  const problems = useMemo(() => answer?.data ?? [], [answer]);
  const done = useMemo(() => new Set((answer?.questionDone ?? []).map((d) => d.questionId)), [answer]);
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    problems.forEach((p) => counts.set(p.category, (counts.get(p.category) ?? 0) + 1));
    return [...counts].sort((a, b) => b[1] - a[1]);
  }, [problems]);

  const query = search.trim().toLowerCase();
  const visible = problems.filter(
    (p) => (category === "All" || p.category === category) && (!query || `${p.title} ${p.description} ${p.category}`.toLowerCase().includes(query))
  );
  const groups = categories.map(([name]) => ({ name, list: visible.filter((p) => p.category === name) })).filter((g) => g.list.length > 0);
  const nothing = problems.length > 0 && visible.length === 0;

  useEffect(() => {
    cat.current?.mood(nothing ? "angry" : "calm");
  }, [nothing]);

  if ((!answer && !failed) || sessionStatus === "loading") return <Loading />;

  const showAll = () => {
    setSearch("");
    setCategory("All");
  };

  const note = (p: Problem) => {
    if (p.expired) return "Closed";
    if (done.has(p._id)) return "You took it";
    return p.solveCount ? `${p.solveCount} ${p.solveCount === 1 ? "solve" : "solves"}` : "Nobody yet";
  };

  return (
    <>
      <header>
        <CatBox ref={cat} className="cat-peek border-b-[3px] border-amber-400">
          <div className="wrap flex pb-5 pt-[15.6rem] lg:min-h-[clamp(20rem,46vh,26rem)] lg:items-end lg:pb-7 lg:pt-8">
            <div className="cat-words relative w-full lg:max-w-[60%]">
              <h1 className="title">{problems.length ? `${problems.length} flags to steal` : "Challenges"}</h1>
              <p className="mt-3 flex flex-wrap items-center gap-x-6">
                {/* Score is only known for signed-in players */}
                {answer && sessionStatus === "authenticated" && (
                  <span className="tabular-nums">
                    You have <b className="text-amber-400">{answer.totalScore.toLocaleString()} points</b> from {done.size} solved
                  </span>
                )}
                <Link href="/archives" className="link py-2">
                  Challenges from past events
                </Link>
              </p>
              {!failed && (
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:max-w-2xl">
                  <label className="font-semibold">
                    Search
                    <input
                      type="search"
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        cat.current?.read(e.target);
                      }}
                      autoComplete="off"
                      className="field mt-1 font-normal"
                    />
                  </label>
                  <label className="font-semibold">
                    Category
                    <select value={category} onChange={(e) => setCategory(e.target.value)} className="field mt-1 font-normal">
                      <option value="All">All categories</option>
                      {categories.map(([name, count]) => (
                        <option key={name} value={name}>
                          {name} ({count})
                        </option>
                      ))}
                    </select>
                  </label>
                  <p role="status" className={visible.length === problems.length ? "sr-only" : "font-semibold text-gray-300 sm:col-span-2"}>
                    {visible.length} of {problems.length} shown
                  </p>
                </div>
              )}
            </div>
          </div>
        </CatBox>
      </header>

      {failed ? (
        <div className="wrap py-10">
          <p role="alert" className="text-xl font-bold">
            The challenges didn&apos;t load
          </p>
          <button onClick={() => location.reload()} className="btn-primary mt-5">
            Try again
          </button>
        </div>
      ) : groups.length === 0 ? (
        <div className="wrap py-10">
          <p className="text-xl font-bold">{nothing ? "No challenge matches that" : "No challenges are published right now"}</p>
          {nothing && (
            <button onClick={showAll} className="btn-primary mt-5">
              Show all challenges
            </button>
          )}
        </div>
      ) : (
        <div className="pb-14">
          {groups.map((group) => (
            <section key={group.name} aria-label={group.name}>
              <h2 className="wrap pb-3.5 pt-10 text-[clamp(1.6rem,2.6vw,2.5rem)] font-extrabold tracking-[-0.04em]">{group.name}</h2>
              <ul className="grid lg:grid-cols-2">
                {group.list.map((p) => {
                  const hard = !p.expired && !done.has(p._id) && (p.solveCount ?? 0) <= 5;
                  const over = "group-hover:text-gray-950 group-focus-visible:text-gray-950";
                  return (
                    <li key={p._id}>
                      <Link
                        href={`/problems/${p._id}`}
                        prefetch={false}
                        className="row-link group grid h-full min-h-[3.75rem] grid-cols-[minmax(0,1fr)_auto_2.6em] items-center gap-3 px-[clamp(1rem,3vw,3rem)] py-2 text-[1.06rem] font-bold leading-tight lg:gap-5 lg:text-[1.2rem]"
                      >
                        <span className="break-words">
                          {p.title}
                          {p.expiryDate && !p.expired && <span className={`block text-sm font-semibold text-amber-400 ${over}`}>{timeLeft(p.expiryDate, now)}</span>}
                        </span>
                        <span className={`text-[0.95rem] font-medium ${over} ${done.has(p._id) ? "font-bold text-amber-400" : hard ? "text-red-400" : "text-gray-300"}`}>{note(p)}</span>
                        <span className={`text-right text-2xl tabular-nums text-amber-400 ${over}`}>
                          {p.points}
                          <span className="sr-only"> points</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
};

export default Page;
