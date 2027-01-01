'use client';

import Masthead from "@/components/Masthead";
import React, { useState, useEffect } from 'react';
import Loading from '@/components/loading';
import Image from 'next/image';
import Link from 'next/link';

interface EventWinner {
  rank: number;
  teamName: string;
  totalScore: number;
  solvedChallenges: number;
}

interface EventScoreboard {
  _id: string;
  title: string;
  description: string;
  eventName: string;
  eventDate: string;
  scoreboardUrl: string;
  eventImage?: string;
  winners: EventWinner[];
  totalTeams: number;
  totalPlayers: number;
  isActive: boolean;
}

const EventScoreboardsPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [scoreboards, setScoreboards] = useState<EventScoreboard[]>([]);
  const [filteredScoreboards, setFilteredScoreboards] = useState<EventScoreboard[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedCard, setExpandedCard] = useState<string | null>(null);

  useEffect(() => {
    fetchScoreboards();
  }, []);

  useEffect(() => {
    filterScoreboards();
  }, [scoreboards, searchTerm]);

  const fetchScoreboards = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/event-scoreboards?limit=50', {
        cache: 'no-cache'
      });
      
      if (response.ok) {
        const data = await response.json();
        const scoreboardData = data.data || [];
        setScoreboards(scoreboardData);
      } else {
        console.error('Failed to fetch scoreboards:', response.status);
        setFailed(true);
      }
    } catch (error) {
      console.error('Error fetching event scoreboards:', error);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const filterScoreboards = () => {
    let filtered = scoreboards;

    if (searchTerm) {
      filtered = filtered.filter(
        (s) =>
          s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.eventName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredScoreboards(filtered);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const toggleExpanded = (scoreboardId: string) => {
    setExpandedCard(expandedCard === scoreboardId ? null : scoreboardId);
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <>
    <Masthead cat>
      <h1 className="title">Event results</h1>
      <p className="mt-3 text-lg text-gray-600 dark:text-gray-300">Final standings from CTFs held on FlagForge.</p>

      {scoreboards.length > 1 && (
        <input
          type="search"
          aria-label="Search events"
          placeholder="Search events"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="field mt-6 max-w-md"
        />
      )}
    </Masthead>
    <div className="wrap py-12 lg:py-16">
      {filteredScoreboards.length === 0 ? (
        <p className="mt-10">
          {failed
            ? "The results didn't load. Refresh the page to try again."
            : searchTerm
              ? "No event matches that search."
              : "No event results have been published yet."}
        </p>
      ) : (
        <div className="space-y-16">
          {filteredScoreboards.map((scoreboard) => {
            const expanded = expandedCard === scoreboard._id;
            const winners = expanded ? scoreboard.winners : scoreboard.winners.slice(0, 3);
            return (
              <article key={scoreboard._id} className="grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
                <div>
                  {scoreboard.eventImage && (
                    <Image
                      src={scoreboard.eventImage}
                      alt=""
                      width={640}
                      height={360}
                      className="mb-5 aspect-video w-full rounded-lg object-cover"
                    />
                  )}
                  <h2 className="text-2xl font-bold">{scoreboard.title}</h2>
                  <p className="mt-1 text-gray-600 dark:text-gray-300">
                    {formatDate(scoreboard.eventDate)}, {scoreboard.totalTeams} teams, {scoreboard.totalPlayers} players
                  </p>
                  <p className="mt-3">{scoreboard.description}</p>
                  <Link href={scoreboard.scoreboardUrl} target="_blank" rel="noopener noreferrer" className="btn-primary mt-5">
                    Open the full scoreboard
                  </Link>
                </div>
                {scoreboard.winners.length > 0 && (
                  <div>
                    <ol>
                      {winners.map((winner) => (
                        <li
                          key={`${winner.rank}-${winner.teamName}`}
                          className="flex items-center gap-4 px-4 py-4 border-b border-gray-700 first:text-red-700"
                        >
                          <span className="w-6 text-lg font-bold tabular-nums">{winner.rank}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-semibold">{winner.teamName}</span>
                            <span className="block text-sm">
                              {winner.solvedChallenges} challenges solved
                            </span>
                          </span>
                          <span className="font-semibold tabular-nums">{winner.totalScore} points</span>
                        </li>
                      ))}
                    </ol>
                    {scoreboard.winners.length > 3 && (
                      <button onClick={() => toggleExpanded(scoreboard._id)} aria-expanded={expanded} className="btn-quiet mt-3">
                        {expanded ? "Show the top 3" : `Show all ${scoreboard.winners.length} listed teams`}
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
    </>
  );
};

export default EventScoreboardsPage;
