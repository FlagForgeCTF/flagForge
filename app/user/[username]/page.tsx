"use client";

import Masthead from "@/components/Masthead";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Loading from "@/components/loading";
import PageMessage from "@/components/PageMessage";
import Flagforge from "../../../public/flagforge.gif";
import ProfileAnalytics, { SolveStats } from "@/components/ProfileAnalytics";
import {
  BadgeCollection,
  ProfileStats,
  ProfileTabs,
  SolvedList,
  SolvedProblem,
  SpecialBadge,
  currentBadge,
} from "@/components/ProfileParts";

interface PublicProfileData {
  name: string;
  image: string;
  totalScore: number;
  rank: number;
  completedQuestions: number;
  badges: number;
  customBadges: SpecialBadge[];
  memberSince: number;
  completedProblems?: SolvedProblem[];
  stats?: SolveStats;
}

const PublicUserPage = () => {
  const params = useParams();
  const username = params.username as string;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profileData, setProfileData] = useState<PublicProfileData | null>(null);
  const [activeTab, setActiveTab] = useState("completed");

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const res = await fetch(`/api/user/${encodeURIComponent(username)}`);
        if (!res.ok) {
          if (res.status === 404) {
            setError("No player with that name");
          } else {
            setError("This profile didn't load");
          }
          return;
        }
        const data = await res.json();
        setProfileData(data.user);
      } catch (error) {
        setError("This profile didn't load");
        console.error('Error fetching user profile:', error);
      } finally {
        setLoading(false);
      }
    };

    if (username) {
      fetchUserProfile();
    }
  }, [username]);

  if (loading) return <Loading />;

  if (error || !profileData) {
    return (
      <PageMessage title={error ?? "This profile didn't load"} text="Check the link, or find the player on the leaderboard.">
        <Link href="/leaderboard" className="btn-primary">
          Open the leaderboard
        </Link>
      </PageMessage>
    );
  }

  const badge = currentBadge(profileData.totalScore);
  const solved = profileData.completedProblems ?? [];

  return (
    <>
    <Masthead>
      <div className="flex flex-wrap items-center gap-6">
        <Image
          src={profileData.image || Flagforge}
          alt=""
          width={128}
          height={128}
          className="h-24 w-24 shrink-0 rounded-lg object-cover sm:h-32 sm:w-32"
          unoptimized
          priority
        />
        <div className="min-w-0 flex-1 basis-64">
          <h1 className="break-words title">{profileData.name}</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-300">Member since {profileData.memberSince}</p>
        </div>
      </div>

      <section className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-6">
        <Image src={badge.image} alt="" width={72} height={72} />
        <div>
          <p className="text-6xl font-extrabold leading-none tabular-nums tracking-tight">{profileData.totalScore.toLocaleString()} points</p>
          <p className="font-semibold">{badge.name}</p>
        </div>
        <ProfileStats
          items={[
            ["Rank", `#${profileData.rank}`],
            ["Solved", profileData.completedQuestions],
            ["Rank badges", profileData.badges],
            ["Special badges", profileData.customBadges?.length || 0],
          ]}
        />
      </section>
    </Masthead>
    <div className="wrap py-12 lg:py-16">
      <div>
        <ProfileAnalytics stats={profileData.stats} />
      </div>

      <section className="mt-12">
        <ProfileTabs
          tabs={[
            { id: "completed", label: `Solved (${profileData.completedQuestions})` },
            { id: "badges", label: "Badges" },
          ]}
          active={activeTab}
          onChange={setActiveTab}
        />
        <div className="mt-6">
          {activeTab === "completed" &&
            (solved.length > 0 ? (
              <SolvedList problems={solved} />
            ) : (
              <p className="text-gray-600 dark:text-gray-300">
                {profileData.completedQuestions > 0
                  ? `${profileData.completedQuestions} challenges solved. The list isn't public.`
                  : "No challenges solved yet."}
              </p>
            ))}
          {activeTab === "badges" && (
            <BadgeCollection score={profileData.totalScore} special={profileData.customBadges} emptyText="None yet." />
          )}
        </div>
      </section>
    </div>
    </>
  );
};

export default PublicUserPage;
