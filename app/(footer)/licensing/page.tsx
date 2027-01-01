import Masthead from "@/components/Masthead";
import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Licensing Information - FlagForge CTF Platform",
  description:
    "FlagForge is open source under GPL-3.0. Learn your rights to use, modify, and distribute the CTF platform.",
  keywords: [
    "GPL-3.0",
    "open source",
    "software license",
    "FlagForge license",
    "CTF open source",
    "free software",
    "Nepal cybersecurity open source",
  ],
  authors: [{ name: "FlagForge Team" }],
  openGraph: {
    title: "FlagForge Licensing - GPL-3.0 Open Source",
    description:
      "FlagForge is open source under GPL-3.0. Free to use, modify, and distribute with full source code access on GitHub.",
    url: "https://flagforgectf.com/licensing",
    type: "website",
    siteName: "FlagForge",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: "FlagForge Licensing - GPL-3.0 Open Source",
    description: "Open source CTF platform under GPL-3.0. Free to use, modify, and contribute.",
  },
  alternates: {
    canonical: "/licensing",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function Licensing() {
  return (
    <>
    <Masthead>
      <h1 className="title">Licensing</h1>
      <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">FlagForge is open source software released under the GNU General Public License.</p>
    </Masthead>
    <div className="wrap py-12 lg:py-16">
      <div className="prose prose-lg prose-gray dark:prose-invert max-w-prose">
<h2>GPL-3.0 License</h2>
                <p>
                  FlagForge is licensed under the GNU General Public License v3.0.
                  This means you are free to use, modify, and distribute the software,
                  but you must:
                </p>
                <ul>
                  {[
                    "Disclose your source code when distributing modified versions",
                    "License your modifications under the same GPL-3.0 license",
                    "Include copyright notices and license text",
                    "State significant changes made to the original code"
                  ].map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              <h2>Your Rights</h2>
                <p>
                  Under the GPL-3.0 license, you have the freedom to:
                </p>
                <ul>
                  {[
                    "Use the software for any purpose, including commercially",
                    "Study how the program works and modify it",
                    "Distribute original or modified versions",
                    "Contribute back to the original project"
                  ].map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              <h2>Third-Party Components</h2>
              <p>
                FlagForge may include third-party open source components that are
                subject to their own licenses. All compatible licenses are respected
                and attribution is provided where required.
              </p>
              <h2>Getting the Source Code</h2>
              <p>
                The complete source code for FlagForge is available on GitHub. You
                can access, fork, and contribute to the project through our
                repository. We welcome contributions from the community!
              </p>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="https://github.com/FlagForgeCTF/flagForge" target="_blank" rel="noopener noreferrer" className="btn-primary">
          Source code on GitHub
        </Link>
        <Link href="/" className="btn-quiet">
          Go home
        </Link>
      </div>
    </div>
    </>
  );
}
