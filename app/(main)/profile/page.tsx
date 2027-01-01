"use client";
import Masthead from "@/components/Masthead";
import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import Loading from "@/components/loading";
import AuthError from "@/components/authError";
import PageMessage from "@/components/PageMessage";
import { useSession } from "next-auth/react";
import Flagforge from "../../../public/flagforge.gif";
import ProfileAnalytics, { SolveStats } from "@/components/ProfileAnalytics";
import {
  BadgeCollection,
  ProfileStats,
  ProfileTabs,
  RANK_BADGES,
  SolvedList,
  SolvedProblem,
  SpecialBadge,
  currentBadge,
} from "@/components/ProfileParts";

interface ProfileData {
  name: string;
  email: string;
  image: string;
  totalScore: number;
  rank: number;
  level: string;
  completedQuestions: number;
  roomsCompleted: number;
  badges: number;
  streak: number;
  createdAt: string;
  customBadges?: SpecialBadge[];
  stats?: SolveStats;
}

// Defined at module level (not inside ProfilePage) so its error state isn't
// reset by a remount on every parent render
const ProfileImage = ({ imageSrc }: { imageSrc: string | null }) => {
  const [hasError, setHasError] = useState(false);

  return (
    <Image
      src={!hasError && imageSrc ? imageSrc : Flagforge}
      alt=""
      width={128}
      height={128}
      className="h-24 w-24 shrink-0 rounded-lg object-cover sm:h-32 sm:w-32"
      unoptimized
      priority
      onError={() => setHasError(true)}
    />
  );
};

const nextBadgeInfo = (score: number) => {
  const next = RANK_BADGES.find((badge) => score < badge.threshold);
  if (!next) return null;
  const from = currentBadge(score).threshold;
  return {
    name: next.name,
    pointsNeeded: next.threshold - score,
    progress: ((score - from) / (next.threshold - from)) * 100,
  };
};

const ProfilePage = () => {
  const { data: session, status: sessionStatus } = useSession();

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [completedProblems, setCompletedProblems] = useState<SolvedProblem[]>([]);
  const [activeTab, setActiveTab] = useState<string>("completed");
  const [showShareModal, setShowShareModal] = useState<boolean>(false);
  const [copiedText, setCopiedText] = useState<string>("");

  const [problemsCurrentPage, setProblemsCurrentPage] = useState<number>(1);
  const [problemsLoading, setProblemsLoading] = useState<boolean>(false);
  const [problemsHasNextPage, setProblemsHasNextPage] = useState<boolean>(true);
  const [totalCompletedProblems, setTotalCompletedProblems] = useState<number>(0);

  const imageSrc =
    [profileData?.image, session?.user?.image].find(
      (src) => src && src.trim() !== "" && !["undefined", "null"].includes(src.toLowerCase())
    ) ?? null;

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(type);
      setTimeout(() => setCopiedText(""), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  // API Functions
  const fetchProfileData = useCallback(async () => {
    if (!session?.user?.email) return;
    try {
      const res = await fetch(`/api/profile`, {
        method: "GET",
        headers: { "Cache-Control": "no-cache, no-store, must-revalidate" },
      });
      if (!res.ok)
        throw new Error(`Failed to fetch profile data: ${res.status}`);
      const data = await res.json();
      setProfileData(data);
      setError(null);
    } catch (error) {
      setError("Failed to load profile data");
      console.error("Profile fetch error:", error);
    }
  }, [session?.user?.email]);

  const fetchCompletedProblems = useCallback(async () => {
    if (!session?.user?.email) return;
    setProblemsLoading(true);
    try {
      const res = await fetch(
        `/api/problems/completed?page=${problemsCurrentPage}`,
        {
          method: "GET",
          headers: { "Cache-Control": "no-cache, no-store, must-revalidate" },
        }
      );
      if (!res.ok)
        throw new Error(`Failed to fetch completed problems: ${res.status}`);
      const data = await res.json();
      if (data.success) {
        const {
          completedProblems: problemsData = [],
          totalProblems,
          hasMore,
          totalPages,
        } = data;
        setCompletedProblems(problemsData);
        setTotalCompletedProblems(totalProblems || problemsData.length);
        if (hasMore !== undefined) {
          setProblemsHasNextPage(hasMore);
        } else if (totalPages !== undefined) {
          setProblemsHasNextPage(problemsCurrentPage < totalPages);
        } else if (problemsData.length === 0) {
          setProblemsHasNextPage(false);
          if (problemsCurrentPage > 1)
            setProblemsCurrentPage((prev) => prev - 1);
        } else {
          setProblemsHasNextPage(true);
        }
      } else {
        setCompletedProblems([]);
        setTotalCompletedProblems(0);
        setProblemsHasNextPage(false);
      }
    } catch (error) {
      console.error("Failed to load completed problems:", error);
      setCompletedProblems([]);
      setTotalCompletedProblems(0);
      setProblemsHasNextPage(false);
    } finally {
      setProblemsLoading(false);
    }
  }, [session?.user?.email, problemsCurrentPage]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (session) {
      const loadData = async () => {
        await fetchProfileData();
        await fetchCompletedProblems();
        setLoading(false);
      };
      loadData();
      interval = setInterval(() => {
        fetchProfileData();
        if (activeTab === "completed") fetchCompletedProblems();
      }, 30000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [session, activeTab, fetchProfileData, fetchCompletedProblems]);

  useEffect(() => {
    if (activeTab === "completed") setProblemsCurrentPage(1);
  }, [activeTab]);

  useEffect(() => {
    if (!showShareModal) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setShowShareModal(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showShareModal]);

  // Check auth first: `loading` only clears once a session exists, so a
  // logged-out visitor would otherwise see the spinner forever
  if (sessionStatus === "unauthenticated") return <AuthError />;
  if (loading || sessionStatus === "loading") return <Loading />;

  if (error) {
    return (
      <PageMessage title="Your profile didn't load" text="Your points and badges are safe. Try loading it again.">
        <button onClick={fetchProfileData} className="btn-primary">
          Try again
        </button>
      </PageMessage>
    );
  }

  const score = profileData?.totalScore || 0;
  const badge = currentBadge(score);
  const nextBadge = nextBadgeInfo(score);
  const name = profileData?.name || session?.user?.name || "User";

  const origin = typeof window !== "undefined" ? window.location.origin : "https://flagforgectf.com";
  const slug = encodeURIComponent((profileData?.name || "").replace(/\s+/g, "-"));
  const profileUrl = `${origin}/user/${slug}`;
  const badgeSvgUrl = `${origin}/api/badge/${slug}/svg`;

  return (
    <>
    <Masthead>
      <div className="flex flex-wrap items-center gap-6">
        <ProfileImage imageSrc={imageSrc} />
        <div className="min-w-0 flex-1 basis-64">
          <h1 className="break-words title">{name}</h1>
          <p className="mt-2 break-all text-gray-600 dark:text-gray-300">{profileData?.email || session?.user?.email}</p>
          {profileData?.createdAt && (
            <p className="text-gray-600 dark:text-gray-300">Member since {new Date(profileData.createdAt).getFullYear()}</p>
          )}
        </div>
        <button onClick={() => setShowShareModal(true)} className="btn-quiet">
          Share your profile
        </button>
      </div>

      <section className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
        <Image src={badge.image} alt="" width={72} height={72} />
        <div>
          <p className="text-6xl font-extrabold leading-none tracking-tight">{score.toLocaleString()} points</p>
          <p className="mt-2 font-semibold">{badge.name}</p>
        </div>
        {nextBadge && (
          <div className="min-w-0 flex-1 basis-64">
            <p>
              {nextBadge.pointsNeeded.toLocaleString()} more points to reach <span className="font-semibold">{nextBadge.name}</span>
            </p>
            <div
              className="mt-2 h-4 overflow-hidden rounded-sm bg-gray-200 dark:bg-gray-700"
              role="progressbar"
              aria-label={`Progress to ${nextBadge.name}`}
              aria-valuenow={Math.round(nextBadge.progress)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="h-full bg-amber-400" style={{ width: `${nextBadge.progress}%` }} />
            </div>
          </div>
        )}
      </section>

      <div className="mt-8">
        <ProfileStats
          items={[
            ["Rank", profileData?.rank ? `#${profileData.rank}` : "Unranked"],
            ["Solved", profileData?.completedQuestions || profileData?.roomsCompleted || 0],
            ["Day streak", profileData?.streak || 0],
            ["Rank badges", profileData?.badges || 0],
            ["Special badges", profileData?.customBadges?.length || 0],
          ]}
        />
      </div>
    </Masthead>
    <div className="wrap py-12 lg:py-16">
      <div>
        <ProfileAnalytics stats={profileData?.stats} />
      </div>

      <section className="mt-12">
        <ProfileTabs
          tabs={[
            { id: "completed", label: `Solved (${totalCompletedProblems})` },
            { id: "badges", label: "Badges" },
          ]}
          active={activeTab}
          onChange={setActiveTab}
        />

        <div className="mt-6">
          {activeTab === "completed" && (
            <div aria-busy={problemsLoading}>
              {completedProblems.length > 0 ? (
                <SolvedList problems={completedProblems} />
              ) : (
                <p className="text-gray-600 dark:text-gray-300">
                  {problemsLoading ? "Loading your solves" : "Challenges you solve will be listed here."}
                </p>
              )}
              {(problemsCurrentPage > 1 || (completedProblems.length > 0 && problemsHasNextPage)) && (
                <div className="mt-5 flex items-center gap-3">
                  <button
                    onClick={() => setProblemsCurrentPage((prev) => prev - 1)}
                    disabled={problemsCurrentPage === 1 || problemsLoading}
                    className="btn-quiet"
                  >
                    Previous
                  </button>
                  <p className="text-sm tabular-nums">Page {problemsCurrentPage}</p>
                  <button
                    onClick={() => setProblemsCurrentPage((prev) => prev + 1)}
                    disabled={!problemsHasNextPage || problemsLoading}
                    className="btn-quiet"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === "badges" && (
            <BadgeCollection
              score={score}
              special={profileData?.customBadges}
              emptyText="None yet. The team gives these out by hand for contributions."
            />
          )}
        </div>
      </section>

      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setShowShareModal(false)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-title"
            className="relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-lg bg-white p-6 dark:bg-gray-900"
          >
            <div className="flex items-center justify-between">
              <h2 id="share-title" className="text-xl font-bold">
                Share your profile
              </h2>
              <button
                onClick={() => setShowShareModal(false)}
                aria-label="Close"
                autoFocus
                className="flex h-11 w-11 items-center justify-center rounded-md hover:bg-gray-200 dark:hover:bg-gray-800"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-1 text-gray-600 dark:text-gray-300">Link to it, or put this badge in a README. It updates as you score.</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={badgeSvgUrl} alt={`${name}'s FlagForge badge`} className="mt-4 h-auto w-full rounded-md" />
            <ul className="mt-5 space-y-4">
              {[
                { label: "Link", value: profileUrl },
                { label: "Markdown", value: `[![${name}'s FlagForge Badge](${badgeSvgUrl})](${profileUrl})` },
                { label: "HTML", value: `<a href="${profileUrl}"><img src="${badgeSvgUrl}" alt="${name}'s FlagForge Badge" /></a>` },
              ].map((item) => (
                <li key={item.label} className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{item.label}</p>
                    <p className="truncate font-mono text-xs text-gray-600 dark:text-gray-300">{item.value}</p>
                  </div>
                  <button
                    onClick={() => copyToClipboard(item.value, item.label)}
                    aria-label={`Copy ${item.label}`}
                    className="btn-quiet w-24"
                  >
                    {copiedText === item.label ? "Copied" : "Copy"}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
    </>
  );
};

export default ProfilePage;
