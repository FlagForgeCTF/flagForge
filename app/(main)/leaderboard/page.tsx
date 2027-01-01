"use client";
import React, { useEffect, useState, useCallback } from "react";
import Loading from "@/components/loading";
import Image, { StaticImageData } from "next/image";
import Newbie from "../../../public/badges/0x1.png";
import Scout from "../../../public/badges/0x2.png";
import Codebreaker from "../../../public/badges/0x3.png";
import Hacker from "../../../public/badges/0x4.png";
import Cipher from "../../../public/badges/0x5.png";
import Forger from "../../../public/badges/0x6.png";
import Conqueror from "../../../public/badges/0x7.png";
import Flagforge from "../../../public/flagforge.gif";
import Link from "next/link";
import LongCats from "@/components/LongCats";
import ScoreTrend from "@/components/ScoreTrend";
import type { Solve } from "@/lib/scoreLine";

interface LeaderboardUser {
  name: string;
  totalScore: number;
  rank: number;
  image: string;
  roomsCompleted: number;
  slug: string;
  /** Only the first five have one */
  history?: Solve[];
}

interface Level {
  max: number;
  code: string;
  name: string;
  badge: StaticImageData;
}

const LEVELS: Level[] = [
  { max: 200, code: "0x1", name: "Newbie", badge: Newbie },
  { max: 500, code: "0x2", name: "Scout", badge: Scout },
  { max: 1000, code: "0x3", name: "Codebreaker", badge: Codebreaker },
  { max: 1500, code: "0x4", name: "Hacker", badge: Hacker },
  { max: 2000, code: "0x5", name: "Cipher Hunter", badge: Cipher },
  { max: 3000, code: "0x6", name: "Forger", badge: Forger },
  { max: Infinity, code: "0x7", name: "Flag Conqueror", badge: Conqueror },
];

const getLevel = (score: number) => LEVELS.find((level) => score < level.max)!;

const formatAgo = (date: Date, now: number) => {
  const seconds = Math.max(0, Math.round((now - date.getTime()) / 1000));
  if (seconds < 5) return "just now";
  if (seconds < 60) return `${seconds}s ago`;
  return `${Math.floor(seconds / 60)}m ago`;
};

const LeaderboardPage = () => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [now, setNow] = useState(() => Date.now());
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());

  // Handle image loading errors
  const handleImageError = useCallback((userName: string) => {
    setImageErrors((prev) => new Set([...prev, userName]));
  }, []);

  const fetchLeaderboard = useCallback(async () => {
    try {
      setError("");
      const res = await fetch("/api/leaderboard", {
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error("Failed to fetch leaderboard");
      }
      const data = await res.json();

      const sortedData = data
        .sort(
          (a: { totalScore: number }, b: { totalScore: number }) =>
            b.totalScore - a.totalScore
        )
        .slice(0, 50) // Limit to top 50 users
        .map((user: any, index: number) => ({
          ...user,
          rank: index + 1,
        }));

      setLeaderboard(sortedData);
      setError("");
      setLastUpdated(new Date());
      // Clear image errors when data refreshes
      setImageErrors(new Set());
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Fetch leaderboard for all users (authenticated and unauthenticated)
    fetchLeaderboard();
    // Skip refreshes while the tab is in the background
    const intervalId = setInterval(() => {
      if (!document.hidden) fetchLeaderboard();
    }, 10000);

    return () => clearInterval(intervalId);
  }, [fetchLeaderboard]);

  // Keep the "updated ... ago" label ticking
  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, []);

  // Fall back to the FlagForge logo when a user has no image or it fails to load
  const getImageSource = (user: LeaderboardUser) => {
    const hasValidImage =
      user.image && user.image.trim() !== "" && !imageErrors.has(user.name);
    return hasValidImage ? user.image : Flagforge.src;
  };

  const renderAvatar = (user: LeaderboardUser, sizeClass: string) => (
    <img
      src={getImageSource(user)}
      alt=""
      className={`${sizeClass} shrink-0 rounded-full object-cover bg-gray-800`}
      onError={() => handleImageError(user.name)}
      loading="lazy"
      crossOrigin="anonymous"
      referrerPolicy="no-referrer"
    />
  );

  const renderBadge = (score: number, size: number) => {
    const level = getLevel(score);
    return (
      <Image
        src={level.badge}
        alt=""
        width={size}
        height={size}
      />
    );
  };

  const profileHref = (user: LeaderboardUser) =>
    `/user/${encodeURIComponent(user.slug)}`;

  // Show loading only when data is being fetched, not when session is loading
  if (loading) {
    return <Loading />;
  }

  // Only replace the page with an error if there's nothing to show; a failed
  // background refresh keeps the last good data on screen
  if (error && leaderboard.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-32 text-center">
        <p className="text-xl font-bold">
          The leaderboard didn&apos;t load
        </p>
        <p className="mt-1">Try again in a moment.</p>
        <button
          onClick={fetchLeaderboard}
          className="btn-primary mt-6"
        >
          Try again
        </button>
      </div>
    );
  }

  const details = (user: LeaderboardUser) => (
    <span className="flex items-center gap-1.5 text-sm text-gray-300 sm:text-base">
      {renderBadge(user.totalScore, 18)}
      {getLevel(user.totalScore).name}, {user.roomsCompleted || 0} solved
    </span>
  );

  return (
    <div className="wrap pb-16">
      <header className="flex flex-wrap items-end justify-between gap-x-12 gap-y-3 pb-8 pt-8 lg:pt-10">
        <h1 className="title">Our longest cats</h1>
        <div className="max-w-sm text-lg text-gray-300">
          <p>
            The leaderboard: the longer the cat, the higher the score. Updated {formatAgo(lastUpdated, now)}
            {error && ". The last refresh failed"}.
          </p>
          <Link href="/event-scoreboards" className="link inline-flex min-h-11 items-center text-gray-50">
            Past event results
          </Link>
        </div>
      </header>
      {leaderboard.length === 0 ? (
        <p className="py-20">No one has scored yet.</p>
      ) : (
        <>
          <LongCats players={leaderboard.slice(0, 10)} note={details} />
          <div className="py-16 lg:py-24">
            <ScoreTrend players={leaderboard} now={lastUpdated.getTime()} />
          </div>
          {leaderboard.length > 10 && (
            <>
              <h2 className="heading">Still growing</h2>
              <ol start={11} className="mt-6 gap-x-16 lg:columns-2">
                {leaderboard.slice(10).map((user) => (
                  <li key={`${user.name}-${user.rank}`} className="flex min-h-[4.25rem] break-inside-avoid items-center gap-3 border-t border-gray-700 sm:gap-4">
                    <span className="w-8 shrink-0 text-xl font-extrabold tabular-nums text-gray-300">{user.rank}</span>
                    {renderAvatar(user, "h-10 w-10")}
                    <span className="min-w-0 flex-1">
                      <Link href={profileHref(user)} className="block truncate text-lg font-bold underline-offset-4 hover:underline">
                        {user.name}
                      </Link>
                      {details(user)}
                    </span>
                    <span className="text-lg font-extrabold tabular-nums text-amber-400">{user.totalScore.toLocaleString()}</span>
                  </li>
                ))}
              </ol>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default LeaderboardPage;
