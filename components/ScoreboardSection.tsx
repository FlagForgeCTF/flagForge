"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

interface ScoreboardItem {
  _id: string;
  title: string;
  description: string;
  eventName: string;
  eventDate: string;
  totalTeams: number;
  totalPlayers: number;
  winners?: {
    rank: number;
    teamName: string;
    totalScore: number;
  }[];
  isActive: boolean;
}

export default function ScoreboardSection() {
  const [scoreboards, setScoreboards] = useState<ScoreboardItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchScoreboards = async () => {
      try {
        const response = await fetch("/api/scoreboards");
        if (response.ok) {
          const data = await response.json();
          setScoreboards(data.slice(0, 3)); // Show only 3 latest
        }
      } catch (error) {
        console.error("Failed to fetch scoreboards:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchScoreboards();
  }, []);

  // Nothing to show until there is something: no placeholder boxes that later vanish
  if (loading || scoreboards.length === 0) return null;

  return (
    <section className="mt-14">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="text-2xl font-bold tracking-tight">Event results</h2>
        <Link href="/event-scoreboards" className="link py-2">
          All event scoreboards
        </Link>
      </div>
      <ul className="mt-4 grid gap-4 md:grid-cols-3">
        {scoreboards.map((scoreboard) => (
          <li key={scoreboard._id} className="panel p-5">
            <h3 className="line-clamp-2 text-lg font-semibold">{scoreboard.title}</h3>
            <p className="mt-0.5 text-sm text-gray-600 dark:text-gray-300">
              {new Date(scoreboard.eventDate).toLocaleDateString()}, {scoreboard.totalTeams} teams
            </p>
            {scoreboard.winners?.[0] ? (
              <p className="mt-3">
                Won by <span className="font-semibold">{scoreboard.winners[0].teamName}</span> with{" "}
                {scoreboard.winners[0].totalScore} points
              </p>
            ) : (
              <p className="mt-3 line-clamp-3 text-sm">{scoreboard.description}</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
