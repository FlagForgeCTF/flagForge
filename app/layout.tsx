import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CookieConsent from "@/components/CookieConsent";
import Authprovider from "@/providers/auth-provider";
import { Analytics } from "@vercel/analytics/react";

// The only typeface, per Shyena's brand guideline
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

export const metadata: Metadata = {
  title: {
    default: "FlagForge: free CTF challenges from Nepal",
    template: "%s | FlagForge",
  },
  description:
    "Solve capture the flag challenges in web exploitation, forensics, cryptography, OSINT and reverse engineering. Free, with a public leaderboard.",
  metadataBase: new URL("https://flagforgectf.com"),
  applicationName: "FlagForge CTF",
  referrer: "origin-when-cross-origin",
  keywords: [
    "CTF",
    "Capture The Flag",
    "Cybersecurity",
    "Ethical Hacking",
    "FlagForge",
    "CTF Challenges",
    "Cybersecurity Platform",
    "Online CTF Competitions",
    "Nepal cybersecurity",
    "Nepal CTF platform",
  ],
  authors: [{ name: "@Aryanstha", url: "https://github.com/aryan4859" }],
  publisher: "FlagForge",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  other: {
    "google-adsense-account": "ca-pub-2506540900080142",
  },
  openGraph: {
    title: "FlagForge: free CTF challenges from Nepal",
    description:
      "Solve capture the flag challenges in web exploitation, forensics, cryptography, OSINT and reverse engineering. Free, with a public leaderboard.",
    url: "https://flagforgectf.com",
    siteName: "FlagForge",
    images: [
      {
        url: "/flagforge.gif",
        width: 1200,
        height: 630,
        alt: "FlagForge - Capture The Flag Platform",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    site: "@Aryanstha",
    title: "FlagForge: free CTF challenges from Nepal",
    description:
      "Solve capture the flag challenges in web exploitation, forensics, cryptography, OSINT and reverse engineering. Free, with a public leaderboard.",
    images: ["/flagforge.gif"],
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0d10",
  maximumScale: 5,
  userScalable: true,
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://flagforgectf.com/#website",
      url: "https://flagforgectf.com",
      name: "FlagForge",
      alternateName: "FlagForge CTF Platform",
      potentialAction: {
        "@type": "SearchAction",
        target: "https://flagforgectf.com/search?q={search_term_string}",
        "query-input": "required name=search_term_string",
      },
      publisher: {
        "@id": "https://flagforgectf.com/#organization",
      },
    },
    {
      "@type": "Organization",
      "@id": "https://flagforgectf.com/#organization",
      name: "FlagForge",
      url: "https://flagforgectf.com",
      logo: {
        "@type": "ImageObject",
        url: "https://flagforgectf.com/flagforge-logo.png",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`dark ${manrope.variable}`}
    >
      <head>
        <script
          id="structured-data"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body
        className="font-sans antialiased"
      >
        <Authprovider>
          <div className="grid min-h-[100dvh] grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr_auto]">
            <Navbar />
            <main>{children}</main>
            <Footer />
          </div>
          <Analytics />
          <CookieConsent />
        </Authprovider>
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2506540900080142"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
