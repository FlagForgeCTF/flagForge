"use client";
import Masthead from "@/components/Masthead";
import React, { useState } from "react";
import Link from "next/link";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "categories", label: "Categories" },
  { id: "howto", label: "How to solve" },
  { id: "example", label: "Example" },
] as const;

const CATEGORIES = [
  ["Web Exploitation", "Attack web applications.", "SQL injection, cross-site scripting, authentication bypass, server-side attacks"],
  ["Cryptography", "Break ciphers and misused encryption.", "Classical ciphers, modern encryption, hash functions, RSA"],
  ["Forensics", "Recover what was hidden or deleted.", "File analysis, memory forensics, network captures, steganography"],
  ["Reverse Engineering", "Work out what a program does without its source.", "Binary analysis, assembly, debugging, decompilation"],
  ["OSINT", "Find answers in public sources.", "Search techniques, image and location clues, metadata"],
];

const STEPS = [
  {
    title: "Read the challenge",
    text: "Read the title, the description and any hints. Authors rarely waste a word.",
    tips: ["Note the category", "Look for keywords", "Open the attached files"],
  },
  {
    title: "Look around",
    text: "Find out what you are dealing with before you try to break it.",
    tips: ["Read the page source", "Use the browser's developer tools", "Watch the network requests", "List directories"],
  },
  {
    title: "Find the weak point",
    text: "Ask what the challenge is testing, and which input nobody checked.",
    tips: ["Try common vulnerabilities", "Send unexpected input", "Test the edge cases"],
  },
  {
    title: "Exploit it",
    text: "Use the tool that fits, and write down what you tried.",
    tips: ["Keep notes as you go", "Change approach when you stall"],
  },
  {
    title: "Submit the flag",
    text: "The flag usually looks like flag{...} or FLAG{...}.",
    tips: ["Flags are case-sensitive", "Copy it exactly as shown"],
  },
];

const EXAMPLE = [
  {
    title: "Look at the page",
    text: "You get a simple web page. The description mentions hidden treasure on the site.",
  },
  {
    title: "View the source",
    text: "Press Ctrl+U (Cmd+Option+U on Mac) and look for comments or hidden elements.",
    found: "<!-- Check the robots.txt file -->",
  },
  {
    title: "Open robots.txt",
    text: "This file tells search engines which pages to skip. Visit https://example.com/robots.txt.",
    found: "Disallow: /secret-directory/",
  },
  {
    title: "Visit the hidden directory",
    text: "Go to https://example.com/secret-directory/. The page holds one odd string.",
    found: "ZmxhZ3toaWRkZW5faW5fcGxhaW5fc2lnaHR9",
  },
  {
    title: "Decode it",
    text: "Only letters and digits, and a length that divides by four: probably Base64. Run echo '<the string>' | base64 -d.",
    found: "flag{hidden_in_plain_sight}",
  },
  {
    title: "Submit it",
    text: "Paste the flag exactly as it appears. This one would be worth 100 points.",
  },
];

const OnboardingGuide: React.FC = () => {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]["id"]>("overview");

  return (
    <>
    <Masthead cat>
      <h1 className="title">Your first CTF</h1>
      <p className="mt-4 max-w-2xl text-lg text-gray-600 dark:text-gray-300">
        What a flag is, what the categories mean, and one challenge solved from start to finish.
      </p>
      <Link href="/problems" className="btn-primary mt-6">
        Pick a challenge
      </Link>
    </Masthead>
    <div className="wrap py-8">
      <div className="sticky top-16 z-10 -mx-4 bg-background px-4 py-3 dark:bg-gray-950 sm:mx-0 sm:px-0">
        <div className="tab-row">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              aria-pressed={activeTab === tab.id}
              className={`btn shrink-0 px-4 ${
                activeTab === tab.id
                  ? "bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900"
                  : "hover:bg-gray-200 dark:hover:bg-gray-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-8">
        {activeTab === "overview" && (
          <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
            <div className="max-w-prose space-y-4 text-lg leading-relaxed">
              <h2 className="text-2xl font-bold">What is a CTF?</h2>
              <p>
                CTF stands for capture the flag. Each challenge hides a flag, a short string that proves you solved it. You find it by
                attacking a web app, breaking a cipher, digging through a file or taking a program apart.
              </p>
              <p>
                Every flag you submit earns points for the leaderboard. A challenge loses value as more people solve it, so hard ones stay worth
                the most.
              </p>
              <h2 className="pt-4 text-2xl font-bold">Before you start</h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>Begin with the challenges most people have solved.</li>
                <li>Hints cost points. Take one when you have run out of ideas.</li>
                <li>Read writeups after you solve something. There is usually another way.</li>
                <li>Use these skills only on systems you have permission to test.</li>
              </ul>
            </div>
            <div className="panel self-start p-6">
              <h2 className="text-lg font-bold">What a flag looks like</h2>
              <ul className="mt-4 space-y-3 break-words font-mono text-sm">
                <li>{"flag{this_is_a_sample_flag}"}</li>
                <li>{"FLAG{ANOTHER_EXAMPLE_123}"}</li>
                <li>{"CTF{y0u_f0und_m3!}"}</li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === "categories" && (
          <>
            <h2 className="text-2xl font-bold">The main categories</h2>
            <dl className="mt-6 grid gap-x-12 gap-y-8 md:grid-cols-2">
              {CATEGORIES.map(([title, text, skills]) => (
                <div key={title}>
                  <dt className="text-xl font-semibold">{title}</dt>
                  <dd className="mt-1">{text}</dd>
                  <dd className="mt-1 text-gray-600 dark:text-gray-300">{skills}.</dd>
                </div>
              ))}
            </dl>
          </>
        )}

        {activeTab === "howto" && (
          <>
            <h2 className="text-2xl font-bold">Working through a challenge</h2>
            <ol className="mt-6 space-y-8">
              {STEPS.map((step, index) => (
                <li key={step.title} className="grid gap-x-12 gap-y-3 md:grid-cols-2">
                  <div>
                    <h3 className="text-xl font-semibold">
                      {index + 1}. {step.title}
                    </h3>
                    <p className="mt-1">{step.text}</p>
                  </div>
                  <ul className="list-disc space-y-1 pl-5 text-gray-600 dark:text-gray-300">
                    {step.tips.map((tip) => (
                      <li key={tip}>{tip}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </>
        )}

        {activeTab === "example" && (
          <>
            <h2 className="text-2xl font-bold">A scavenger hunt, solved</h2>
            <p className="mt-1 text-gray-600 dark:text-gray-300">Web Exploitation, beginner, 100 points</p>
            <ol className="mt-6 max-w-3xl space-y-7">
              {EXAMPLE.map((step, index) => (
                <li key={step.title}>
                  <h3 className="text-xl font-semibold">
                    {index + 1}. {step.title}
                  </h3>
                  <p className="mt-1 break-words">{step.text}</p>
                  {step.found && <code className="panel mt-3 block break-all p-4 text-sm">{step.found}</code>}
                </li>
              ))}
            </ol>
            <h3 className="mt-10 text-xl font-semibold">Worth remembering</h3>
            <ul className="mt-3 max-w-prose list-disc space-y-1 pl-5">
              <li>Check robots.txt, sitemap.xml and .git early.</li>
              <li>HTML comments often hold a clue.</li>
              <li>Learn to spot Base64, hex and URL encoding on sight.</li>
            </ul>
          </>
        )}
      </div>
    </div>
    </>
  );
};

export default OnboardingGuide;
