"use client";
import Link from "next/link";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import { landingFaqItems } from "@/lib/faq";
import CatShell from "@/components/CatShell";
import CourseRow from "@/components/CourseRow";
import LongCats, { CatHead } from "@/components/LongCats";
import { ChevronDown } from "lucide-react";

import nirmalImage from "@/public/NirmalDahal.jpeg";
import sobitImage from "@/public/SobitThakuri.jpeg";
import bibekImage from "@/public/bibekghimire.jpeg";

const testimonials = [
  {
    name: "Nirmal Dahal",
    position: "Cofounder, Cryptogen Nepal",
    image: nirmalImage,
    testimonial:
      "FlagForge provides an exceptional platform for cybersecurity professionals to validate their skills. The challenges mirror real-world attack vectors and help teams stay sharp in an ever-evolving threat landscape.",
  },
  {
    name: "Sobit Thakuri",
    position: "Information Security Officer, ISO 27001:2022 Lead Auditor",
    image: sobitImage,
    testimonial:
      "I appreciate FlagForge's comprehensive approach to security training. The platform effectively bridges the gap between theoretical knowledge and practical application in cybersecurity.",
  },
  {
    name: "Bibek Ghimire",
    position: "CTO, Bardali Creation",
    image: bibekImage,
    testimonial:
      "FlagForge is an engaging and fun CTF platform that helped me sharpen my cybersecurity and problem-solving skills in web exploitation and cryptography. A great place to learn, compete, and grow as a hacker!",
  },
];

interface Challenge {
  category: string;
  expired: boolean;
}

interface Player {
  name: string;
  slug: string;
  totalScore: number;
}

// What a 100-point challenge pays, from challengeValue() in lib/dynamicScoring.ts
const DECAY = [
  { solves: "1st", points: 100 },
  { solves: "10th", points: 94 },
  { solves: "20th", points: 70 },
  { solves: "31st on", points: 25 },
];

const LESSONS = [
  {
    href: "/paths/labs/sql-injection",
    title: "Break it yourself",
    text: "The cat does whatever the line says. Write one that gets you in without a password, then fix the hole. No sign-in needed.",
    meta: "Play the first lab",
  },
  {
    href: "/paths",
    title: "Learning paths",
    text: "Take a subject in order. Reverse Engineering 101 starts with a safe lab and ends with real malware.",
    meta: "See the paths",
  },
  {
    href: "/learn-grc",
    title: "Governance, risk and compliance",
    text: "ISO 27001, NIST CSF, SOC 2, PCI DSS, GDPR and HIPAA, explained lesson by lesson. No sign-in needed.",
    meta: "Start with the basics",
  },
];

const Categories = () => {
  const [categories, setCategories] = useState<[string, number][]>([]);

  useEffect(() => {
    fetch("/api/problems?limit=1000")
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then(({ data }: { data: Challenge[] }) => {
        const counts = new Map<string, number>();
        data.filter((c) => !c.expired).forEach((c) => counts.set(c.category, (counts.get(c.category) ?? 0) + 1));
        setCategories([...counts].sort((a, b) => b[1] - a[1]));
      })
      .catch(() => {}); // the link to all challenges still shows
  }, []);

  const total = categories.reduce((sum, [, count]) => sum + count, 0);
  const row = "row-link group block text-[clamp(1.75rem,5vw,5rem)] font-extrabold leading-[1.05] tracking-[-0.05em]";
  const line = "wrap flex items-baseline justify-between gap-5 py-[clamp(0.6rem,1vw,1rem)]";
  return (
    <section className="pb-12 pt-8">
      <h2 className="wrap pb-4 text-xl font-semibold tracking-normal text-gray-300 sm:text-2xl">
        {total ? `${total} more flags, guarded by less friendly things` : "More flags, guarded by less friendly things"}
      </h2>
      <ul>
        {categories.map(([name, count]) => (
          <li key={name}>
            <Link href={`/problems?category=${encodeURIComponent(name)}`} className={row}>
              <span className={line}>
                <span className="min-w-0 break-words">{name}</span>
                <span className="tabular-nums text-amber-400 group-hover:text-gray-950 group-focus-visible:text-gray-950">{count}</span>
              </span>
            </Link>
          </li>
        ))}
        <li>
          <Link href="/problems" className={`${row} border-b`}>
            <span className={line}>All challenges</span>
          </Link>
        </li>
      </ul>
    </section>
  );
};

const Scores = () => {
  const [players, setPlayers] = useState<Player[]>([]);

  useEffect(() => {
    fetch("/api/leaderboard")
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data: Player[]) => setPlayers(data.slice(0, 5)))
      .catch(() => {}); // the link to the full board still shows
  }, []);

  return (
    <>
      <section className="wrap py-10">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-6">
          <h2 className="heading">Our longest cats</h2>
          <Link href="/leaderboard" className="link py-2">
            See the leaderboard
          </Link>
        </div>
        <LongCats players={players} />
      </section>
      <section className="wrap grid gap-8 py-16 lg:grid-cols-2 lg:items-center lg:gap-20 lg:py-24">
        <div>
          <h2 className="heading">Early cats get more</h2>
          <p className="mt-4 max-w-md text-lg text-gray-300">
            Every solve lowers a challenge&apos;s value for everyone who has it. The first solver keeps a 10% bonus. This is what a 100-point challenge pays.
          </p>
        </div>
        <dl className="space-y-3">
          {DECAY.map((d) => (
            <div key={d.solves} className="flex items-center gap-4">
              <dt className="w-20 shrink-0 font-semibold">{d.solves}</dt>
              <dd className="relative h-12 min-w-28 rounded-l-3xl bg-amber-400 pl-5 text-2xl font-extrabold leading-[3rem] tabular-nums text-gray-950" style={{ width: `${d.points * 0.75}%` }}>
                {d.points}
                <CatHead color="#feb201" className="absolute -right-5 -top-3 h-[62px] w-[66px]" />
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
};

const Hero: React.FC = () => (
    <>
      <CatShell />
      <Categories />
      <Scores />

      <section className="pb-16 lg:pb-24">
        <h2 className="wrap heading pb-7">New to this? Take a lesson first</h2>
        {LESSONS.map((lesson) => (
          <CourseRow key={lesson.href} {...lesson} />
        ))}
      </section>

      <section className="wrap pb-16 lg:pb-24" aria-labelledby="testimonials-title">
        <h2 id="testimonials-title" className="heading">
          From people who work in security
        </h2>
        <div className="mt-10 grid gap-10 lg:grid-cols-3 lg:gap-12">
          {testimonials.map((t) => (
            <figure key={t.name} className="flex flex-col justify-between gap-6">
              <blockquote className="text-lg">&ldquo;{t.testimonial}&rdquo;</blockquote>
              <figcaption className="flex items-center gap-3">
                <Image src={t.image} alt="" width={96} height={96} className="h-12 w-12 shrink-0 rounded object-cover" />
                <span>
                  <span className="block font-semibold">{t.name}</span>
                  <span className="block text-sm text-gray-300">{t.position}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section>
        <div className="wrap grid gap-8 pb-16 lg:grid-cols-[1fr_1.8fr] lg:gap-16 lg:pb-20">
          <h2 className="heading">Questions people ask</h2>
          <div>
            {landingFaqItems.map((faq) => (
              <details key={faq.question} className="group border-b border-gray-700">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-semibold hover:underline hover:underline-offset-4 [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="max-w-prose pb-6">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
);

export default Hero;
