import Masthead from "@/components/Masthead";
import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service - FlagForge CTF Platform",
  description:
    "Read FlagForge's Terms of Service for CTF platform rules, responsibilities, and user guidelines.",
  keywords: [
    "terms of service",
    "user agreement",
    "terms and conditions",
    "FlagForge terms",
    "CTF rules",
    "Nepal cybersecurity policy",
  ],
  authors: [{ name: "FlagForge Team" }],
  openGraph: {
    title: "FlagForge Terms of Service",
    description:
      "Review the terms and conditions for using FlagForge CTF platform. Clear guidelines for fair and secure participation.",
    url: "https://flagforgectf.com/terms-of-service",
    type: "website",
    siteName: "FlagForge",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: "FlagForge Terms of Service",
    description: "Terms and conditions for using the FlagForge CTF platform.",
  },
  alternates: {
    canonical: "/terms-of-service",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function TermsOfService() {
  return (
    <>
    <Masthead>
      <h1 className="title">Terms of service</h1>
      <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">Last updated: October 28, 2025</p>
    </Masthead>
    <div className="wrap py-12 lg:py-16">
      <div className="prose prose-lg prose-gray dark:prose-invert max-w-prose">
<h2>1. Acceptance of Terms</h2>
              <p>
                By accessing and using FlagForge, you accept and agree to be bound by these Terms of Service.
                If you do not agree to these terms, please do not use our platform.
              </p>
              <h2>2. User Accounts</h2>
                <p>
                  You are responsible for maintaining the confidentiality of your account credentials and for all
                  activities that occur under your account. You must:
                </p>
                <ul>
                  {[
                    "Provide accurate and complete information when creating an account",
                    "Keep your login credentials secure and confidential",
                    "Notify us immediately of any unauthorized account access",
                    "Be at least 13 years old to create an account"
                  ].map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              <h2>3. Acceptable Use</h2>
                <p>
                  You agree to use FlagForge only for lawful purposes and in accordance with these Terms.
                  You shall not:
                </p>
                <ul>
                  {[
                    "Attack, compromise, or attempt to gain unauthorized access to the platform infrastructure",
                    "Share challenge solutions or flags publicly during active competitions",
                    "Use automated tools or bots to gain unfair advantages",
                    "Engage in cheating, collusion, or any form of dishonest behavior",
                    "Harass, abuse, or harm other users",
                    "Distribute malware or malicious code"
                  ].map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              <h2>4. CTF Challenge Guidelines</h2>
                <p>
                  When participating in challenges:
                </p>
                <ul>
                  {[
                    "Challenge infrastructure and other users' systems are off-limits",
                    "Only the designated challenge targets may be tested",
                    "Collaboration is encouraged unless explicitly prohibited for specific challenges",
                    "Report any platform vulnerabilities responsibly to our team"
                  ].map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              <h2>5. Intellectual Property</h2>
              <p>
                All content, challenges, and materials on FlagForge are protected by intellectual property rights.
                FlagForge is licensed under GPL-3.0, allowing you to use, modify, and distribute the platform
                according to the license terms. Challenge content remains the property of their respective creators.
              </p>
              <h2>6. Termination</h2>
              <p>
                We reserve the right to suspend or terminate your account at any time for violations of these
                Terms of Service, suspicious activity, or any behavior that compromises the platform's integrity
                or security. You may also delete your account at any time.
              </p>
              <h2>7. Disclaimer of Warranties</h2>
              <p>
                FlagForge is provided "as is" without warranties of any kind, either express or implied.
                We do not guarantee uninterrupted or error-free service. Use of the platform is at your own risk.
              </p>
              <h2>8. Limitation of Liability</h2>
              <p>
                FlagForge and its operators shall not be liable for any indirect, incidental, special,
                consequential, or punitive damages resulting from your use or inability to use the platform.
              </p>
              <h2>9. Changes to Terms</h2>
              <p>
                We may update these Terms of Service periodically. Continued use of the platform after changes
                constitutes acceptance of the revised terms. We will notify users of significant changes via
                email or platform announcements.
              </p>
              <h2>10. Contact Information</h2>
              <p>
                For questions about these Terms of Service, please contact us at{" "}
                <a
                  href="mailto:info@flagforgectf.com"
                 
                >
                  info@flagforgectf.com
                </a>
              </p>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/" className="btn-quiet">
          Go home
        </Link>
        <Link href="/privacy-policy" className="btn-quiet">
          Privacy policy
        </Link>
      </div>
    </div>
    </>
  );
}
