"use client";
import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CatBox from "@/components/CatBox";
import type { Cat } from "@/lib/cat";

const PLACES: Record<string, string> = { challenges: "/problems", leaderboard: "/leaderboard", learn: "/paths" };
const GUARDED = "cat flag.txt";
const ROOT = "sudo cat flag.txt";

/** The first screen: a small challenge anyone can play. It is worth no points and nothing is sent anywhere. */
const CatShell = () => {
  const router = useRouter();
  const cat = useRef<Cat>(null);
  const input = useRef<HTMLInputElement>(null);
  const [command, setCommand] = useState(GUARDED);
  const [said, setSaid] = useState({ text: "Press Run, or type something else. help works too.", tone: "" });
  const [stage, setStage] = useState<"start" | "denied" | "root">("start");

  const run = (typed: string) => {
    const line = typed.trim().replace(/\s+/g, " ").toLowerCase();
    if (!line) return;
    const at = input.current!.getBoundingClientRect();
    cat.current?.ring(at.left + 40, at.top + 20);
    const say = (text: string, tone = "") => setSaid({ text, tone });

    const place = line.match(/^(?:cd|open) \/?(\w+)\/?$/)?.[1];
    if (place && Object.hasOwn(PLACES, place)) return router.push(PLACES[place]);
    if (/^(sudo )?rm\b/.test(line)) {
      say("The cat pushed your command off the table.", "text-red-400");
      return cat.current?.mood("angry", 3000);
    }
    switch (line) {
      case GUARDED:
        say("cat: flag.txt: Permission denied\nIt only obeys the boss. Hackers say that with sudo.", "text-red-400");
        cat.current?.mood("angry", 4000);
        setStage("denied");
        return setCommand("");
      case ROOT:
        say("sudo means \"I'm the boss\". You just got root.", "text-amber-400");
        cat.current?.mood("happy");
        return setStage("root");
      case "pet cat":
        say("prrrrrrrr");
        return cat.current?.mood("happy", 2600);
      case "ls":
        return say("flag.txt  challenges  leaderboard  learn");
      case "whoami":
        return say(stage === "root" ? "root" : "guest");
      case "pwd":
        return say("/home/cat");
      case "meow":
        return say("That's its line.");
      case "help":
        return say("ls, whoami, cat flag.txt, pet cat, cd challenges");
      case "clear":
        return say("");
      default:
        say(`${line.split(" ")[0]}: command not found. Try help.`, "text-red-400");
    }
  };

  return (
    <CatBox ref={cat} className="cat-home h-[calc(100svh-5rem)] min-h-[40rem]">
      <div className="wrap relative h-full">
        <div className="cat-words absolute inset-x-4 bottom-2.5 lg:inset-x-auto lg:bottom-[clamp(1.25rem,5vh,3.25rem)] lg:w-[min(46vw,40rem)]">
          <h1 className="text-[clamp(2.4rem,11vw,3rem)] font-extrabold leading-[0.94] tracking-[-0.05em] lg:text-[clamp(2.75rem,5.9vw,6.1rem)]">The cat has the flag.</h1>
          <p className="mb-2 mt-2.5 max-w-[30em] text-[clamp(1.05rem,1.4vw,1.3rem)] leading-normal text-gray-300 lg:mb-6 lg:mt-4">
            To read a file, hackers type <b className="text-gray-50">cat</b>. This cat is sitting on the file. Get it to talk.
          </p>
          <form
            className="prompt font-mono text-[clamp(1.05rem,1.5vw,1.4rem)] font-semibold"
            aria-label="Command line"
            onSubmit={(e) => {
              e.preventDefault();
              run(command);
            }}
          >
            <label htmlFor="command" className="pl-0.5 pr-3 text-amber-400">
              $
            </label>
            <input
              ref={input}
              id="command"
              value={command}
              onChange={(e) => {
                setCommand(e.target.value);
                cat.current?.read(e.target);
              }}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={80}
              aria-label="Type a command"
              className="h-[3.25rem] lg:h-[3.9rem]"
            />
            <button className="btn self-stretch rounded-none font-sans text-amber-400 hover:bg-amber-400 hover:text-gray-950">Run</button>
          </form>
          <p role="status" className={`min-h-[3.1em] whitespace-pre-wrap break-words pt-2 font-mono text-[clamp(1.05rem,1.5vw,1.4rem)] font-semibold lg:pt-3 ${said.tone}`}>
            {stage === "root" && said.tone === "text-amber-400" && <b className="block text-[1.5em] leading-snug">flag{"{good_kitty}"}</b>}
            {said.text}
          </p>
          <div className="min-h-12">
            {stage === "denied" && (
              <button
                type="button"
                onClick={() => {
                  setCommand(ROOT);
                  run(ROOT);
                }}
                className="min-h-11 font-mono font-semibold underline decoration-amber-400 underline-offset-[5px] hover:text-amber-400"
              >
                {ROOT}
              </button>
            )}
            {stage === "root" && (
              <Link href="/problems" className="btn-primary">
                Steal the next one
              </Link>
            )}
          </div>
        </div>
      </div>
    </CatBox>
  );
};

export default CatShell;
