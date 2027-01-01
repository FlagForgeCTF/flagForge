import Masthead from "@/components/Masthead";
import Link from "next/link";
import { Metadata } from "next";
import JsonLd from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "About FlagForge | CTF Platform for Cybersecurity Learning",
  description: "FlagForge is a free capture the flag site built in Nepal, for people learning security by solving challenges.",
  keywords: [
    "CTF",
    "cybersecurity",
    "capture the flag",
    "coding challenges",
    "hacking",
    "security learning",
    "FlagForge",
    "Nepal cybersecurity community",
  ],
  authors: [{ name: "FlagForge Team" }],
  openGraph: {
    title: "About FlagForge | CTF Platform",
    description: "A free capture the flag site built in Nepal, for people learning security by solving challenges.",
    type: "website",
    siteName: "FlagForge",
    url: "https://flagforgectf.com/about",
  },
  twitter: {
    card: "summary_large_image",
    title: "About FlagForge | CTF Platform",
    description: "A free capture the flag site built in Nepal, for people learning security by solving challenges.",
  },
  alternates: {
    canonical: "/about",
  },
};

export default function About() {
  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://flagforgectf.com/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "About",
        "item": "https://flagforgectf.com/about"
      }
    ]
  };

  return (
    <>
    <Masthead cat>
      <JsonLd data={breadcrumbData} />

      <h1 className="title max-w-3xl">About FlagForge</h1>
      <p className="mt-5 max-w-2xl text-xl text-gray-700 dark:text-gray-200">
        FlagForge is a free capture the flag site built in Nepal, for people who want to learn security by doing it.
      </p>
    </Masthead>
    <div className="wrap py-12 lg:py-16">
      <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
        <div className="max-w-prose space-y-10 text-lg leading-relaxed">
          <section>
            <h2 className="text-2xl font-bold">How it works</h2>
            <p className="mt-3">
              Every challenge hides a flag, a short string that proves you solved it. Sign in with Google, find the flag, submit it, and the
              points go on the leaderboard. You can filter challenges by category and ask for a hint when you are stuck.
            </p>
          </section>
          <section>
            <h2 className="text-2xl font-bold">Why we run it</h2>
            <p className="mt-3">
              Security is hard to learn from reading alone. We want anyone to have somewhere legal to practise, whatever they can afford, and
              other people to learn it with.
            </p>
          </section>
          <section>
            <h2 className="text-2xl font-bold">What you can practise</h2>
            <p className="mt-3">
              Web exploitation, forensics, cryptography, OSINT and reverse engineering, plus lessons on governance, risk and compliance.
            </p>
          </section>
          <Link href="/problems" className="btn-primary">
            See the challenges
          </Link>
        </div>

        <section className="panel self-start p-6 sm:p-8">
          <h2 className="text-2xl font-bold">Only attack what you are allowed to</h2>
          <p className="mt-3">
            FlagForge is for education. By taking part you agree to:
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-5">
            <li>Use your skills only for legal and ethical purposes</li>
            <li>Respect the privacy and security of others</li>
            <li>Follow responsible disclosure practices</li>
            <li>Comply with all applicable laws and regulations</li>
            <li>Never attack systems outside our platform</li>
          </ul>
          <p className="mt-4">
            If you find a vulnerability in any system, report it to the people responsible for it.
          </p>
        </section>
      </div>
    </div>
    </>
  );
}
