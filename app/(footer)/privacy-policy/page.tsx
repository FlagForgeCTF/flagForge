import Masthead from "@/components/Masthead";
import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy - FlagForge CTF Platform",
  description:
    "FlagForge privacy policy explains how we collect, use, and protect personal data with strong security practices.",
  keywords: [
    "privacy policy",
    "data protection",
    "GDPR",
    "user privacy",
    "FlagForge privacy",
    "data security",
    "Nepal cybersecurity privacy",
  ],
  authors: [{ name: "FlagForge Team" }],
  openGraph: {
    title: "FlagForge Privacy Policy",
    description:
      "Understand how FlagForge handles your data with transparency and security. Your privacy is our priority.",
    url: "https://flagforgectf.com/privacy-policy",
    type: "website",
    siteName: "FlagForge",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: "FlagForge Privacy Policy",
    description: "Learn how we protect your data and respect your privacy on FlagForge.",
  },
  alternates: {
    canonical: "/privacy-policy",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function PrivacyPolicy() {
  return (
    <>
    <Masthead>
      <h1 className="title">Privacy policy</h1>
      <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">Last updated: August 28, 2025</p>
    </Masthead>
    <div className="wrap py-12 lg:py-16">
      <div className="prose prose-lg prose-gray dark:prose-invert max-w-prose">
<h2>Information We Collect</h2>
              <p>
                We collect information you provide directly to us, including account
                information (name, email, profile details), vulnerability reports,
                communication with our support team, and usage data.
              </p>
              <h2>How We Use Information</h2>
              <p>
                We use your information to provide and maintain our services,
                process vulnerability reports, communicate with you, improve our
                platform, and ensure security. We never sell your personal
                information to third parties.
              </p>
              <h2>Data Security</h2>
              <p>
                We implement appropriate security measures including encryption,
                access controls, and regular security audits to protect your
                personal information against unauthorized access or destruction.
              </p>
              <h2>Your Rights</h2>
              <p>
                You have the right to access, update, or delete your personal
                information, opt out of communications, and export your data. We use
                cookies to enhance your experience, which can be controlled through
                your browser settings.
              </p>
              <h2>Advertising and Third-Party Services</h2>
                <p>
                  We may use third-party advertising services, including Google AdSense, to display advertisements on our platform. These services may use cookies and similar technologies to serve ads based on your prior visits to our website or other websites.
                </p>
                <h3>Google AdSense</h3>
                  <p>
                    Google uses cookies to serve ads based on a user's prior visits to our website or other websites. You may opt out of personalized advertising by visiting{" "}
                    <a
                      href="https://www.google.com/settings/ads"
                      target="_blank"
                      rel="noopener noreferrer"
                     
                    >
                      Google's Ads Settings
                    </a>.
                  </p>

                <p>
                  Third-party vendors, including Google, use cookies to serve ads based on your past visits to our website. These vendors may collect information about your online activities over time and across different websites.
                </p>

                <p>
                  You can control cookies through your browser settings and opt-out of interest-based advertising through the{" "}
                  <a href="http://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">Digital Advertising Alliance</a>
                  {" "}or{" "}
                  <a href="http://www.networkadvertising.org/choices/" target="_blank" rel="noopener noreferrer">Network Advertising Initiative</a>.
                </p>
              <h2>Children's Privacy</h2>
              <p>
                Our services are not intended for children under 13. We do not
                knowingly collect personal information from children.
              </p>
              <h2>Changes & Contact</h2>
              <p>
                We may update this policy periodically. For questions, contact us at{" "}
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
        <Link href="/terms-of-service" className="btn-quiet">
          Terms of service
        </Link>
      </div>
    </div>
    </>
  );
}
