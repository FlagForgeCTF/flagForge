import Masthead from "@/components/Masthead";
import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cookie Policy - FlagForge CTF Platform",
  description:
    "FlagForge cookie policy explains what cookies we use, why we use them, and how you can control them.",
  keywords: [
    "cookie policy",
    "cookies",
    "tracking",
    "browser cookies",
    "FlagForge cookies",
    "privacy",
    "Nepal cybersecurity platform",
  ],
  authors: [{ name: "FlagForge Team" }],
  openGraph: {
    title: "FlagForge Cookie Policy",
    description:
      "Understand how FlagForge uses cookies to improve your experience and protect your privacy.",
    url: "https://flagforgectf.com/cookie-consent",
    type: "website",
    siteName: "FlagForge",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: "FlagForge Cookie Policy",
    description: "Learn about cookies and how we use them on FlagForge.",
  },
  alternates: {
    canonical: "/cookie-consent",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function CookiePolicy() {
  return (
    <>
    <Masthead>
      <h1 className="title">Cookie policy</h1>
      <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">Last updated: December 30, 2026</p>
    </Masthead>
    <div className="wrap py-12 lg:py-16">
      <div className="prose prose-lg prose-gray dark:prose-invert max-w-prose">
<h2>
            What Are Cookies?
          </h2>
          <p>
            Cookies are small text files that are placed on your device when you visit our website. 
            They help us provide you with a better experience by remembering your preferences, 
            keeping you logged in, and understanding how you use our platform.
          </p>
          <h2>
            Types of Cookies We Use
          </h2>
              <h3>
                1. Essential Cookies
              </h3>
              <p>
                These cookies are necessary for the platform to function properly. They enable core 
                functionality such as security, authentication, and accessibility.
              </p>
              <ul>
                <li>
                  <strong>Authentication cookies:</strong> Keep you logged in to your account
                </li>
                <li>
                  <strong>Security cookies:</strong> Protect against fraudulent activity
                </li>
                <li>
                  <strong>Session cookies:</strong> Maintain your session state
                </li>
              </ul>
              <p>
                These cookies cannot be disabled as they are essential for the platform to work.
              </p>
              <h3>
                2. Functional Cookies
              </h3>
              <p>
                These cookies remember your preferences and choices to provide enhanced features.
              </p>
              <ul>
                <li>
                  <strong>Language settings:</strong> Store your preferred language
                </li>
                <li>
                  <strong>User preferences:</strong> Save your display and filter settings
                </li>
              </ul>
              <h3>
                3. Analytics Cookies
              </h3>
              <p>
                These cookies help us understand how visitors interact with our platform by collecting 
                anonymous information.
              </p>
              <ul>
                <li>
                  <strong>Usage analytics:</strong> Track which pages are visited most often
                </li>
                <li>
                  <strong>Performance metrics:</strong> Identify and fix technical issues
                </li>
                <li>
                  <strong>User behavior:</strong> Understand how to improve the platform
                </li>
              </ul>
          <h2>
            How to Control Cookies
          </h2>
          <p>
            You have several options to manage cookies:
          </p>
          <ul>
            <li>
                <strong>Browser Settings.</strong>
                Most browsers allow you to control cookies through their settings. You can typically 
                block all cookies, accept only certain cookies, or delete cookies after your browsing session.
            </li>
            <li>
                <strong>Platform Settings.</strong>
                You can manage your cookie preferences through your account settings on FlagForge.
            </li>
            <li>
                <strong>Third-Party Tools.</strong>
                Browser extensions and privacy tools can help you manage cookies across multiple websites.
            </li>
          </ul>
          <p>
            Note: Disabling essential cookies may prevent you from using certain features of the platform.
          </p>
          <h2>
            Third-Party Cookies
          </h2>
          <p>
            We may use third-party services (such as Google Authentication) that set their own cookies. 
            These services have their own privacy policies, and we recommend reviewing them. We do not 
            control these third-party cookies.
          </p>
          <h2>
            Cookie Retention
          </h2>
          <p>
            Different cookies have different lifespans:
          </p>
          <ul>
            <li>
              <strong>Session cookies:</strong> Deleted when you close your browser
            </li>
            <li>
              <strong>Persistent cookies:</strong> Remain for a set period (usually up to 1 year)
            </li>
          </ul>
          <h2>
            Updates to This Policy
          </h2>
          <p>
            We may update this Cookie Policy from time to time to reflect changes in technology, 
            legislation, or our practices. We will notify you of any significant changes.
          </p>
          <h2>
            Contact Us
          </h2>
          <p>
            If you have questions about our use of cookies, please contact us at{" "}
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
        <Link href="/terms-of-service" className="btn-quiet">
          Terms of service
        </Link>
      </div>
    </div>
    </>
  );
}
