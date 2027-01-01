"use client";
import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { MessageCircle, X } from "lucide-react";
import botAvatar from "@/public/aichatbot.png";

type Msg = {
  id: string;
  role: "user" | "bot";
  text: string;
  pointsDeducted?: number;
  isHintRequest?: boolean;
  ts?: number;
};

interface FloatingChatProps {
  userId?: string;
  challengeId?: string;
  onPointsDeducted?: (points: number, total: number) => void;
}

export default function FloatingChat({
  userId,
  challengeId,
  onPointsDeducted,
}: FloatingChatProps) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [hasGreeted, setHasGreeted] = useState(false);
  const [totalPointsDeducted, setTotalPointsDeducted] = useState(0);
  const [totalHintsUsed, setTotalHintsUsed] = useState(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load chat stats on mount
  useEffect(() => {
    if (challengeId && userId) {
      fetchChatStats();
    }
  }, [challengeId, userId]);

  const fetchChatStats = async () => {
    try {
      const res = await fetch(`/api/chat/stats?challengeId=${challengeId}`);
      if (res.ok) {
        const data = await res.json();
        setTotalPointsDeducted(data.totalPointsDeducted || 0);
        setTotalHintsUsed(data.totalHintsUsed || 0);
      }
    } catch (error) {
      console.error("Error fetching chat stats:", error);
    }
  };

  useEffect(() => {
    if (isOpen && !hasGreeted) {
      const greetingMsg: Msg = {
        id: "greeting",
        role: "bot",
        ts: Date.now(),
        text: "I'm Hintsye, the hint bot. Ask about this challenge and I'll nudge you towards the next step.\n\nHints from me cost points.",
      };
      setMessages([greetingMsg]);
      setHasGreeted(true);
    }
  }, [isOpen, hasGreeted]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(msg: string) {
    // Guard against Enter while a reply is pending (would double-charge hints)
    if (!msg.trim() || loading) return;

    const newUserMsg: Msg = {
      id: Date.now().toString(),
      role: "user",
      text: msg,
      ts: Date.now(),
    };
    setMessages((prev) => [...prev, newUserMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: msg,
          userId,
          challengeId,
          hintLevel: "nudge",
        }),
      });

      const data = await res.json();

      // Update stats if points were deducted
      if (data.pointsDeducted > 0) {
        const newTotal = data.totalPointsDeducted || 0;
        const newHintsUsed = data.totalChatHintsUsed || 0;
        
        setTotalPointsDeducted(newTotal);
        setTotalHintsUsed(newHintsUsed);

        // Notify parent component
        if (onPointsDeducted) {
          onPointsDeducted(data.pointsDeducted, newTotal);
        }
      }

      const newBotMsg: Msg = {
        id: `${Date.now()}-bot`,
        role: "bot",
        text: data.reply,
        ts: Date.now(),
        pointsDeducted: data.pointsDeducted || 0,
        isHintRequest: data.isHintRequest || false,
      };
      setMessages((prev) => [...prev, newBotMsg]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-err`,
          role: "bot",
          ts: Date.now(),
          text: "That message didn't go through. Try sending it again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  if (!isOpen) {
    return (
      <button onClick={() => setIsOpen(true)} className="btn-quiet fixed bg-gray-950 bottom-5 right-5 z-50 shadow-md">
        <MessageCircle className="h-5 w-5" aria-hidden="true" />
        Ask for a hint
        {totalPointsDeducted > 0 && <span className="font-normal">({totalPointsDeducted} points spent)</span>}
      </button>
    );
  }

  return (
    <section
      aria-label="Hint chat"
      className="fixed bottom-5 right-5 z-50 flex h-[min(600px,calc(100dvh-2.5rem))] w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-lg bg-white shadow-lg dark:bg-gray-900 sm:w-96"
    >
      <div className="flex shrink-0 items-center gap-3 bg-gray-200 p-3 dark:bg-gray-800">
        <Image src={botAvatar} alt="" width={40} height={40} className="rounded-full" />
        <div className="flex-1">
          <h2 className="font-semibold">Hintsye</h2>
          <p className="text-xs text-gray-700 dark:text-gray-300">
            {totalHintsUsed > 0
              ? `${totalHintsUsed} chat hint${totalHintsUsed !== 1 ? "s" : ""} used, ${totalPointsDeducted} points spent`
              : "No chat hints used yet"}
          </p>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          aria-label="Close hint chat"
          className="flex h-11 w-11 items-center justify-center rounded-md hover:bg-gray-300 dark:hover:bg-gray-700"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
        {messages.map((m) => (
          <div key={m.id} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
            <div
              className={`max-w-[85%] rounded-lg px-3 py-2 text-sm leading-relaxed ${
                m.role === "user"
                  ? "bg-red-600 text-white"
                  : m.isHintRequest
                    ? "bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-50"
                    : "bg-gray-100 dark:bg-gray-800"
              }`}
            >
              <p className="whitespace-pre-wrap break-words">{m.text}</p>
              {(m.pointsDeducted ?? 0) > 0 && <p className="mt-2 font-semibold">This hint cost {m.pointsDeducted} points</p>}
            </div>
            <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
              {new Date(m.ts ?? 0).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        ))}
        {loading && <p className="text-sm text-gray-600 dark:text-gray-300">Hintsye is typing</p>}
        <div ref={messagesEndRef} />
      </div>

      <div className="flex shrink-0 gap-2 p-3">
        <input
          className="field"
          placeholder="What are you stuck on?"
          aria-label="Message"
          maxLength={2000}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessage(input);
            }
          }}
        />
        <button onClick={() => sendMessage(input)} disabled={loading || !input.trim()} className="btn-primary">
          Send
        </button>
      </div>
    </section>
  );
}
