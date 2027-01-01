"use client";
import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import Loading from "@/components/loading";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ConfettiBoom from "react-confetti-boom";
import FloatingChat from "@/components/FloatingChat";
import CatBox from "@/components/CatBox";
import type { Cat } from "@/lib/cat";
import PageMessage from "@/components/PageMessage";
import { ChevronDown, Download, ExternalLink } from "lucide-react";

// Fixed interface definitions
interface Hint {
  id?: number;
  index?: number;
  text: string;
  pointsDeduction: number | string;
}

interface Questions {
  _id?: string;
  title: string;
  flag: string;
  description: string;
  points: number | string;
  category: string;
  link: string;
  challengeFile?: string;
  challengeType?: 'link' | 'file';
  isTimeLimited: boolean;
  timeLimit: number | string;
  timeLimitUnit: "hours" | "days" | "weeks";
  expiryDate: string | Date | null;
  hints: Hint[];
  createdAt?: string;
}

interface PageParams {
  id: string;
}

// Initial question with proper structure
const initialQuestion: Questions = {
  title: "",
  flag: "",
  description: "",
  points: "",
  category: "All",
  link: "",
  isTimeLimited: false,
  timeLimit: "",
  timeLimitUnit: "days",
  expiryDate: null,
  hints: [],
};

const Page = ({ params }: { params: Promise<PageParams> }) => {
  const unwrappedParams = React.use(params);
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const { data: session, status: sessionStatus } = useSession();
  const [problems, setProblems] = useState<Questions>(initialQuestion);
  const [flag, setFlag] = useState<string>("");
  const [message, setMessage] = useState<string | null>(null);
  const [isDone, setIsDone] = useState<boolean>(false);
  const [showConfetti, setShowConfetti] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  const [isIncorrect, setIsIncorrect] = useState<boolean>(false);
  const [isExpired, setIsExpired] = useState<boolean>(false);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [availableHints, setAvailableHints] = useState<Hint[]>([]);
  const [hintLoading, setHintLoading] = useState<boolean>(false);
  const [usedHints, setUsedHints] = useState<number[]>([]);
  const [hintCount, setHintCount] = useState<number>(0);
  const [practiceMode, setPracticeMode] = useState<boolean>(false);
  const [chatHintStats, setChatHintStats] = useState({
    totalPointsDeducted: 0,
    totalHintsUsed: 0,
  });
  const [solveCount, setSolveCount] = useState<number>(0);

  // Duplicate prevention refs
  const lastSubmissionTime = useRef<number>(0);
  const lastSubmittedFlag = useRef<string>("");
  const submissionInProgress = useRef<boolean>(false);
  const cat = useRef<Cat>(null);
  const abortController = useRef<AbortController | null>(null);
  // Post-solve timers (confetti, redirect); cleared on unmount so leaving the
  // page doesn't yank the user back to /problems later
  const solveTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const isPracticeMode = isDone && practiceMode;
  const MIN_SUBMISSION_INTERVAL = 1000;

  // URL validation function
  const isValidUrl = (string: string): boolean => {
    if (!string || string.trim() === "") return false;

    try {
      const url = new URL(string);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  };

  // Format time remaining
  const formatTimeRemaining = (milliseconds: number) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const days = Math.floor(totalSeconds / (24 * 3600));
    const hours = Math.floor((totalSeconds % (24 * 3600)) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  };

  // Format expiry date
  const formatExpiryDate = (expiryDate: string | Date) => {
    const date = new Date(expiryDate);
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short",
    });
  };

  const fetchProblems = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/problems/${unwrappedParams.id}`);

      if (response.status === 410) {
        // HTTP Gone - expired
        const data = await response.json();
        setIsExpired(true);
        setMessage(data.message);
        setLoading(false);
        return;
      }

      if (!response.ok) {
        throw new Error(
          response.status === 404
            ? "This challenge doesn't exist or has been removed."
            : "Failed to load this challenge. Please try again."
        );
      }

      const data = await response.json();

      // Handle the data structure properly
      setIsDone(data.isDone);
      setIsCorrect(data.isDone);
      setUsedHints(data.usedHints || []);
      setHintCount(typeof data.hintCount === "number" ? data.hintCount : 0);
      setSolveCount(data.solveCount || 0);

      // Ensure we have proper hints array
      const questionData = data.question || {};
      const hints = Array.isArray(questionData.hints) ? questionData.hints : [];

      setProblems({
        ...initialQuestion,
        ...questionData,
        hints: hints,
      });

      // Calculate time remaining
      let calculatedTimeRemaining = data.timeRemaining;
      if (!calculatedTimeRemaining && questionData.expiryDate) {
        const expiryTime = new Date(questionData.expiryDate).getTime();
        const currentTime = Date.now();
        calculatedTimeRemaining = Math.max(0, expiryTime - currentTime);
      }

      setTimeRemaining(calculatedTimeRemaining);
      setIsExpired(
        data.expired ||
        (calculatedTimeRemaining !== null && calculatedTimeRemaining <= 0)
      );

      setLoading(false);
    } catch (error) {
      console.error("Error fetching problem:", error);
      setLoadError(
        error instanceof Error ? error.message : "Failed to load this challenge."
      );
      setLoading(false);
    }
  };

  // Fetch hints from backend
  const fetchHints = async () => {
    if (hintLoading || availableHints.length > 0) return;

    try {
      setHintLoading(true);
      const response = await fetch(`/api/problems/${unwrappedParams.id}/hints`);

      if (!response.ok) {
        throw new Error("Failed to fetch hints");
      }

      const data = await response.json();
      setAvailableHints(data.hints || []);
      setUsedHints(data.usedHints || []);
      setHintCount(Array.isArray(data.hints) ? data.hints.length : 0);
    } catch (error) {
      console.error("Error fetching hints:", error);
      setMessage("Failed to load hints. Please try again.");
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setHintLoading(false);
    }
  };

  // Request a specific hint
  const requestHint = async (hintIndex: number) => {
    // Check authentication before allowing hint request
    if (sessionStatus === "unauthenticated") {
      router.push("/authentication");
      return;
    }

    if (usedHints.includes(hintIndex)) return;

    try {
      setHintLoading(true);
      const response = await fetch(
        `/api/problems/${unwrappedParams.id}/hints`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ hintIndex }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to request hint");
      }

      const data = await response.json();
      setUsedHints((prev) => [...prev, hintIndex]);
      setMessage(data.message);

      // Update user's total score if points were deducted
      if (data.pointsDeducted > 0) {
        setTimeout(() => setMessage(null), 5000);
      } else {
        setTimeout(() => setMessage(null), 3000);
      }
    } catch (error) {
      console.error("Error requesting hint:", error);
      setMessage(
        error instanceof Error ? error.message : "Failed to request hint"
      );
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setHintLoading(false);
    }
  };

  // Toggle hints display and fetch if needed
  const toggleHints = async () => {
    if (!showHint) {
      await fetchHints();
    }
    setShowHint(!showHint);
  };

  // Callback for chat hint usage
  const handleChatPointsDeducted = (points: number, total: number) => {
    setChatHintStats((prev) => ({
      totalPointsDeducted: total,
      totalHintsUsed: prev.totalHintsUsed + 1,
    }));

    // Show a notification
    setMessage(`Chat hint used, ${points} points deducted`);
    setTimeout(() => setMessage(null), 3000);
  };

  // Update time remaining every second for time-limited challenges
  useEffect(() => {
    if (timeRemaining && timeRemaining > 0 && !isExpired && !isDone) {
      const interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev && prev > 1000) {
            return prev - 1000;
          } else {
            setIsExpired(true);
            setMessage("This challenge has expired");
            return 0;
          }
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [timeRemaining, isExpired, isDone]);

  const canSubmit = useCallback(() => {
    const now = Date.now();
    const timeSinceLastSubmission = now - lastSubmissionTime.current;
    const flagTrimmed = flag.trim();

    if (isCorrect && !isPracticeMode) {
      return { allowed: false, reason: "You have already solved this problem" };
    }
    if (isExpired) {
      return { allowed: false, reason: "This challenge has expired" };
    }
    if (submitting || submissionInProgress.current) {
      return { allowed: false, reason: "Submission in progress..." };
    }
    if (!flagTrimmed) {
      return { allowed: false, reason: "Please enter a flag" };
    }
    if (lastSubmittedFlag.current === flagTrimmed) {
      return { allowed: false, reason: "This flag was already submitted" };
    }
    if (timeSinceLastSubmission < MIN_SUBMISSION_INTERVAL) {
      return { allowed: false, reason: "Please wait before submitting again" };
    }

    return { allowed: true };
  }, [
    flag,
    submitting,
    isCorrect,
    isPracticeMode,
    isExpired,
    MIN_SUBMISSION_INTERVAL
  ]);

  const handleSubmit = async () => {
    // Check authentication before allowing flag submission
    if (sessionStatus === "unauthenticated") {
      router.push("/authentication");
      return;
    }

    const submissionCheck = canSubmit();
    if (!submissionCheck.allowed) {
      if (submissionCheck.reason) {
        setMessage(submissionCheck.reason);
        setTimeout(() => setMessage(null), 3000);
      }
      return;
    }

    if (abortController.current) {
      abortController.current.abort();
    }

    try {
      setSubmitting(true);
      submissionInProgress.current = true;
      const now = Date.now();
      const flagTrimmed = flag.trim();

      lastSubmissionTime.current = now;
      lastSubmittedFlag.current = flagTrimmed;

      abortController.current = new AbortController();
      setMessage(null);

      const requestUrl = isPracticeMode
        ? `/api/problems/${unwrappedParams.id}?practice=true`
        : `/api/problems/${unwrappedParams.id}`;
      const response = await fetch(requestUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ flag: flagTrimmed }),
        signal: abortController.current.signal,
      });

      if (abortController.current.signal.aborted) {
        return;
      }

      const result = await response.json();

      if (response.ok) {
        const isRight =
          typeof result.correct === "boolean"
            ? result.correct
            : result.message?.includes("Right");
        setMessage(result.message);
        if (isRight) {
          setIsIncorrect(false);
          if (!isPracticeMode) {
            setIsCorrect(true);
            setShowConfetti(true);
            setFlag("");
            solveTimers.current.push(
              setTimeout(() => setShowConfetti(false), 3000),
              setTimeout(() => setIsDone(true), 5000),
              setTimeout(() => router.push("/problems"), 8000)
            );
          } else {
            setFlag("");
            lastSubmittedFlag.current = "";
          }
        } else {
          setIsIncorrect(true);
          setTimeout(
            () => (lastSubmittedFlag.current = ""),
            MIN_SUBMISSION_INTERVAL
          );
        }
      } else {
        setMessage(result.message || "An error occurred");
        setIsIncorrect(true);
        setTimeout(
          () => (lastSubmittedFlag.current = ""),
          MIN_SUBMISSION_INTERVAL
        );
      }
    } catch (error: any) {
      if (error.name === "AbortError") return;
      console.error(error);
      setMessage("An error occurred. Please try again.");
      setTimeout(
        () => (lastSubmittedFlag.current = ""),
        MIN_SUBMISSION_INTERVAL
      );
    } finally {
      setSubmitting(false);
      submissionInProgress.current = false;
      abortController.current = null;
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFlagChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFlag(e.target.value);
    cat.current?.read(e.target);
    if (isIncorrect) {
      setIsIncorrect(false);
    }
  };

  const enterPracticeMode = () => {
    setPracticeMode(true);
    setFlag("");
    setIsIncorrect(false);
    lastSubmittedFlag.current = "";
    lastSubmissionTime.current = 0;
  };

  const exitPracticeMode = () => {
    setPracticeMode(false);
    setFlag("");
    setIsIncorrect(false);
    lastSubmittedFlag.current = "";
    lastSubmissionTime.current = 0;
  };

  useEffect(() => {
    return () => {
      if (abortController.current) abortController.current.abort();
      solveTimers.current.forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    fetchProblems();
  }, []);

  useEffect(() => {
    if (isCorrect) cat.current?.mood("happy");
    else if (isIncorrect) cat.current?.mood("angry", 2500);
  }, [isCorrect, isIncorrect]);

  const messageTone = useMemo(() => {
    if (!message) return "";

    if (message.includes("Right") || message.includes("Correct")) {
      return "bg-green-100 text-green-950 dark:bg-green-900 dark:text-green-50";
    }

    if (
      message.includes("points deducted") ||
      message.includes("Hint revealed") ||
      message.includes("Chat hint used")
    ) {
      return "bg-amber-100 text-amber-950 dark:bg-amber-900 dark:text-amber-50";
    }

    return "bg-red-100 text-red-950 dark:bg-red-900 dark:text-red-50";
  }, [message]);

  const isSubmissionLocked =
    submitting || isExpired || (!isPracticeMode && isCorrect);

  if (loading || sessionStatus === "loading") return <Loading />;

  if (loadError) {
    return (
      <PageMessage title="This challenge can't be shown" text={loadError}>
        <Link href="/problems" className="btn-primary">
          See all challenges
        </Link>
      </PageMessage>
    );
  }

  // Allow viewing the problem without authentication
  // Authentication will be required only when submitting flags

  if (isExpired) {
    return (
      <PageMessage
        title="This challenge has closed"
        text={
          problems.expiryDate
            ? `It was open for a limited time and closed on ${formatExpiryDate(problems.expiryDate)}.`
            : "It was open for a limited time."
        }
      >
        <Link href="/problems" className="btn-primary">
          See open challenges
        </Link>
      </PageMessage>
    );
  }

  const toast = message && (
    <div
      role="status"
      aria-live="polite"
      className={`fixed right-4 top-24 z-50 max-w-xs rounded-md px-4 py-3 text-sm font-semibold shadow-md ${messageTone}`}
    >
      {message}
    </div>
  );

  if (isDone && !isPracticeMode) {
    return (
      <>
        {toast}
        <PageMessage
          raised
          title={problems.title}
          text={`You solved this ${problems.category} challenge. It is worth ${problems.points} points now, and you used ${usedHints.length} hint${usedHints.length === 1 ? "" : "s"}.`}
        >
          <Link href="/problems" className="btn-primary">
            Pick another challenge
          </Link>
          <button type="button" onClick={enterPracticeMode} className="btn-quiet">
            Solve it again
          </button>
          <Link href="/leaderboard" className="link px-2 py-2">
            Leaderboard
          </Link>
          <p className="w-full text-sm text-gray-600 dark:text-gray-300">Solving it again is practice and won&apos;t change your score.</p>
        </PageMessage>
      </>
    );
  }

  return (
    <>
      {toast}
      {isCorrect && !isDone && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div role="dialog" aria-modal="true" aria-labelledby="solved-title" className="w-full max-w-sm rounded-lg border-2 border-amber-400 bg-gray-950 p-8">
            <h2 id="solved-title" className="text-4xl font-extrabold">
              You stole the flag
            </h2>
            <p className="mt-2">{message || "That's the right flag."}</p>
            <Link href="/problems" className="btn-primary mt-6">
              Pick another challenge
            </Link>
          </div>
        </div>
      )}
      {!isDone && (
        <FloatingChat
          userId={session?.user?.id || ""}
          challengeId={unwrappedParams.id}
          onPointsDeducted={handleChatPointsDeducted}
        />
      )}
      <div className="grid lg:min-h-[calc(100svh-5rem)] lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-7 px-[clamp(1rem,3vw,3rem)] pb-12 pt-3 lg:pt-6">
          <Link href="/problems" className="inline-flex min-h-11 items-center self-start font-bold text-amber-400 underline-offset-[5px] hover:underline">
            All challenges
          </Link>
      {isPracticeMode && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded bg-amber-400 p-4 text-gray-950">
          <p>
            <span className="font-semibold">Practice mode.</span> We check your flag, but your score won&apos;t change.
          </p>
          <button type="button" onClick={exitPracticeMode} className="btn-dark">
            Leave practice
          </button>
        </div>
      )}

          <h1 className="title max-w-3xl break-words">{problems.title}</h1>
          <div>
            <p className="text-lg text-gray-300">
              <b className="text-4xl font-extrabold tracking-[-0.03em] text-amber-400">{problems.points}</b> {Number(problems.points) === 1 ? "point" : "points"}, solved by {solveCount}{" "}
              {solveCount === 1 ? "person" : "people"}, {problems.category}
            </p>
            {problems.expiryDate && <p className="mt-1 font-semibold">Closes on {formatExpiryDate(problems.expiryDate)}</p>}
          </div>
          <section>
            <h2 className="sr-only">Description</h2>
            <p className="max-w-prose whitespace-pre-line break-words text-lg leading-relaxed">{problems.description}</p>
            <div className="mt-6">
              {problems.challengeType === "file" && problems.challengeFile ? (
                <a href={problems.challengeFile} target="_blank" rel="noopener noreferrer" className="btn-quiet">
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download the file
                </a>
              ) : problems.link ? (
                isValidUrl(problems.link) ? (
                  <a href={problems.link} target="_blank" rel="noopener noreferrer" className="btn-quiet">
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    Open the challenge
                  </a>
                ) : (
                  <p className="break-all">Resource: {problems.link}</p>
                )
              ) : (
                <p className="text-gray-600 dark:text-gray-300">There is no file or link for this one. Everything you need is above.</p>
              )}
            </div>
          </section>

          {(hintCount > 0 || chatHintStats.totalHintsUsed > 0) && (
          <section>
            <button
              type="button"
              onClick={toggleHints}
              disabled={hintLoading}
              aria-expanded={showHint}
              aria-controls="hints-panel"
              className="flex min-h-11 items-center gap-2 text-xl font-semibold hover:text-red-700 disabled:cursor-not-allowed dark:hover:text-red-400"
            >
              <ChevronDown className={`h-5 w-5 transition-transform ${showHint ? "" : "-rotate-90"}`} aria-hidden="true" />
              {hintLoading ? "Loading hints" : `Hints (${hintCount})`}
            </button>
            {chatHintStats.totalHintsUsed > 0 && (
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                You also asked the chat for {chatHintStats.totalHintsUsed} hint{chatHintStats.totalHintsUsed !== 1 ? "s" : ""}, costing{" "}
                {chatHintStats.totalPointsDeducted} points.
              </p>
            )}

            {showHint && (
              <div id="hints-panel" className="mt-3" aria-busy={hintLoading}>
                {availableHints.length > 0 ? (
                  <ul className="space-y-2">
                    {availableHints.map((hint: Hint, index: number) => {
                      const hintIdx = hint.index !== undefined ? hint.index : index;
                      const isUsed = usedHints.includes(hintIdx);
                      const hintKey = hintIdx >= 0 ? hintIdx : index;
                      const cost = Number(hint.pointsDeduction) > 0 ? `costs ${hint.pointsDeduction} points` : "free";
                      return (
                        <li key={hintKey} className="panel flex flex-wrap items-center justify-between gap-3 p-4">
                          <div className="min-w-0 flex-1 basis-56">
                            <p className="font-semibold">
                              Hint {hintKey + 1}
                              {!isUsed && <span className="font-normal text-gray-600 dark:text-gray-300">, {cost}</span>}
                            </p>
                            {isUsed ? (
                              <p className="mt-1 break-words">{hint.text}</p>
                            ) : (
                              isPracticeMode && <p className="mt-1 text-gray-600 dark:text-gray-300">Locked in practice mode.</p>
                            )}
                          </div>
                          {!isUsed && !isPracticeMode && (
                            <button onClick={() => requestHint(hintIdx)} disabled={hintLoading} className="btn-quiet">
                              Show hint {hintKey + 1}
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="text-gray-600 dark:text-gray-300">
                    {hintLoading ? "Loading hints" : "This challenge has no hints."}
                  </p>
                )}
              </div>
            )}
          </section>
          )}
          <section aria-busy={submitting}>
            <label htmlFor="flag" className="block text-3xl font-extrabold tracking-[-0.03em]">
              Your flag
            </label>
            <div className={`prompt ${isIncorrect ? "border-red-400" : ""}`}>
              <input
                id="flag"
                type="text"
                className="h-[4.4rem] font-mono text-xl placeholder:text-gray-400 disabled:opacity-60 sm:text-2xl"
                placeholder="flag{...}"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                aria-invalid={isIncorrect}
                value={flag}
                onChange={handleFlagChange}
                onKeyDown={handleKeyPress}
                disabled={isSubmissionLocked}
                maxLength={100}
              />
              <button className="btn self-stretch rounded-none text-amber-400 hover:bg-amber-400 hover:text-gray-950" onClick={handleSubmit} disabled={isSubmissionLocked}>
                {submitting
                  ? "Checking"
                  : isCorrect && !isPracticeMode
                    ? "Solved"
                    : sessionStatus === "unauthenticated"
                      ? "Sign in to submit"
                      : isPracticeMode
                        ? "Check flag"
                        : "Submit flag"}
</button>
            </div>
            <p role="status" className="mt-2 min-h-6 font-semibold text-red-400">{isIncorrect && "Not this one. Check it and try again."}</p>
          {timeRemaining !== null && timeRemaining > 0 && (
            <p className="mt-1">
              <span className="font-semibold tabular-nums">{formatTimeRemaining(timeRemaining)}</span> left
            </p>
          )}

          {showConfetti && (
            <ConfettiBoom
              colors={["#ee4b36", "#feb201", "#f6efe1"]}
              particleCount={100}
              shapeSize={30}
              deg={270}
              effectCount={Infinity}
              effectInterval={3000}
              spreadDeg={60}
              x={0.5}
              y={0.5}
              launchSpeed={1}
            />
          )}
          </section>
        </div>
        <CatBox ref={cat} className="cat-side h-[38svh] min-h-64 max-lg:order-first lg:sticky lg:top-20 lg:h-[calc(100svh-5rem)]" />
      </div>
    </>
  );
};

export default Page;
