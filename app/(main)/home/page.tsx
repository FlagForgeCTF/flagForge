"use client";
import Masthead from "@/components/Masthead";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Loading from "@/components/loading";
import OnboardingGuide from "@/components/OnboardingGuide";
import Link from "next/link";
import FlagMark from "@/components/FlagMark";
import ArchivesSection from "@/components/ArchivesSection";
import ScoreboardSection from "@/components/ScoreboardSection";
import InstagramFeed from "@/components/InstagramFeed";


interface UserStats {
  totalScore: number;
  rank: number;
  level: string;
  completedQuestions: number;
  badges: number;
  streak: number;
}

interface LatestRoom {
  _id: string;
  title: string;
  category: string;
  points: number;
  description: string;
  createdAt: string;
  difficulty?: string;
}

interface SolvedRoom {
  _id: string;
  title: string;
  category: string;
  points: number;
  solvedAt: string;
}

const Home = () => {
  const { status: sessionStatus, data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [latestRoom, setLatestRoom] = useState<LatestRoom | null>(null);
  const [lastSolved, setLastSolved] = useState<SolvedRoom | null>(null);

  // Redirect unauthenticated users to landing page
  useEffect(() => {
    if (sessionStatus === "unauthenticated") {
      router.replace("/");
    }
  }, [sessionStatus, router]);

  useEffect(() => {
    if (sessionStatus === "authenticated") {
      fetchUserStats();
      fetchLatestRoom();
      fetchLastSolved();
    }
  }, [sessionStatus]);

  const fetchUserStats = async () => {
    try {
      const response = await fetch("/api/profile");
      if (response.ok) {
        const data = await response.json();
        setUserStats(data);
      }
    } catch (error) {
      console.error("Failed to fetch user stats:", error);
    }
  };

  const fetchLatestRoom = async () => {
    try {
      const response = await fetch("/api/problems?limit=400");

      if (response.ok) {
        const data = await response.json();

        let rooms = [];

        if (Array.isArray(data)) {
          rooms = data;
        } else if (data.data && Array.isArray(data.data)) {
          rooms = data.data;
        } else if (data.problems && Array.isArray(data.problems)) {
          rooms = data.problems;
        } else if (data.questions && Array.isArray(data.questions)) {
          rooms = data.questions;
        }


        if (rooms.length > 0) {
          setLatestRoom(rooms[0]);
        } else {
          console.log("No rooms found in response");
        }
      } else {
        console.error(
          "API response not ok:",
          response.status,
          response.statusText
        );
        const errorText = await response.text();
        console.error("Error response:", errorText);
      }
    } catch (error) {
      console.error("Failed to fetch latest room:", error);
    }
  };

  const fetchLastSolved = async () => {
    try {
      const response = await fetch("/api/user/recent-solved");

      if (response.ok) {
        const data = await response.json();

        if (Array.isArray(data) && data.length > 0) {
          setLastSolved(data[0]);
        } else if (
          data.data &&
          Array.isArray(data.data) &&
          data.data.length > 0
        ) {
          setLastSolved(data.data[0]);
        } else {
          console.log("No solved problems found or empty response");
        }
      } else {
        console.error(
          "Recent solved API response not ok:",
          response.status,
          response.statusText
        );
        const errorText = await response.text();
        console.error("Error response:", errorText);
      }
    } catch (error) {
      console.error("Failed to fetch last solved:", error);
    } finally {
      setLoading(false);
    }
  };

  // Redirect unauthenticated users to landing page
  if (sessionStatus === "loading" || loading) {
    return <Loading />;
  }

  // This will be handled by the useEffect redirect above
  if (sessionStatus === "unauthenticated") {
    return <Loading />;
  }

  // Show onboarding guide for new users with no completed challenges
  if (userStats && userStats.completedQuestions === 0) {
    return <OnboardingGuide />;
  }

  return (
    <>
    <Masthead cat>
      <h1 className="title">
        {session?.user?.name ? `${session.user.name}'s board` : "Your board"}
      </h1>

      {userStats && (
        <dl className="mt-6 flex flex-wrap items-end gap-x-10 gap-y-5">
          <div>
            <dt>Points</dt>
            <dd className="text-6xl font-extrabold leading-none tabular-nums tracking-tight sm:text-7xl">{userStats.totalScore.toLocaleString()}</dd>
          </div>
          {[
            ["Rank", `#${userStats.rank}`],
            ["Solved", userStats.completedQuestions],
            ["Day streak", userStats.streak],
            ["Badges", userStats.badges],
            ["Level", userStats.level],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-gray-600 dark:text-gray-300">{label}</dt>
              <dd className="text-xl font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </Masthead>
    <div className="wrap py-12 lg:py-16">
      <div className="grid gap-3 lg:grid-cols-[1.6fr_1fr]">
        <section className="flex min-h-80 flex-col items-start justify-end rounded bg-amber-400 p-6 text-gray-950 sm:p-10">
          <h2 className="font-semibold">Newest challenge</h2>
          {latestRoom ? (
            <>
              <p className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">{latestRoom.title}</p>
              <p className="mt-3 text-lg">
                {latestRoom.category}, {latestRoom.points} points
              </p>
              <p className="mt-3 line-clamp-3 max-w-prose">{latestRoom.description}</p>
              <Link href={`/problems/${latestRoom._id}`} className="btn-dark mt-6">
                Open this challenge
              </Link>
            </>
          ) : (
            <p className="mt-2">
              The newest challenge didn&apos;t load.{" "}
              <Link href="/problems" className="underline underline-offset-4">
                See all challenges
              </Link>
            </p>
          )}
        </section>

        <div className="flex flex-col gap-3">
          <section className="panel flex-1 p-6">
            <h2 className="font-semibold">Your last flag</h2>
            {lastSolved ? (
              <div className="mt-3 flex items-start gap-3">
                <FlagMark raised className="mt-0.5 h-6 w-6" />
                <div>
                  <p className="font-semibold">{lastSolved.title}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {lastSolved.category}, {lastSolved.points} points
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Solved {new Date(lastSolved.solvedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-gray-600 dark:text-gray-300">Your latest solve will show here.</p>
            )}
          </section>
          <nav aria-label="Shortcuts" className="grid grid-cols-2 gap-2">
            {[
              ["/problems", "All challenges"],
              ["/leaderboard", "Leaderboard"],
              ["/event-scoreboards", "Event results"],
              ["/profile", "Your profile"],
            ].map(([href, label]) => (
              <Link key={href} href={href} className="btn-quiet">
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <ArchivesSection />
      <ScoreboardSection />
      <InstagramFeed />
    </div>
    </>
  );
};

export default Home;
