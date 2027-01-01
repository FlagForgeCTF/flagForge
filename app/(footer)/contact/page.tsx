import Masthead from "@/components/Masthead";
import ContactForm from "@/components/ContactForm";
import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us - FlagForge CTF Platform",
  description:
    "Contact FlagForge for CTF support and cybersecurity inquiries via email, phone, or our Lalitpur office.",
  keywords: [
    "contact FlagForge",
    "CTF support",
    "cybersecurity help",
    "FlagForge team",
    "Nepal cybersecurity support",
    "Nepal CTF community",
  ],
  authors: [{ name: "FlagForge Team" }],
  openGraph: {
    title: "Contact FlagForge - Get in Touch",
    description:
      "Contact the FlagForge team for inquiries, support, or collaboration opportunities.",
    url: "https://flagforgectf.com/contact",
    type: "website",
    siteName: "FlagForge",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: "Contact FlagForge - Get in Touch",
    description: "Reach out to the FlagForge team for support, inquiries, or collaboration.",
  },
  alternates: {
    canonical: "/contact",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function Contact() {
  return (
    <>
      <Masthead cat>
        <h1 className="title">Contact us</h1>
        <p className="mt-4 max-w-md text-lg text-gray-600 dark:text-gray-300">
          Broken challenge, account trouble, or an event you want to run with us.
        </p>
      </Masthead>
      <div className="wrap grid gap-12 py-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20 lg:py-16">
        <dl className="space-y-6">
          <div>
            <dt className="text-sm text-gray-600 dark:text-gray-300">Email</dt>
            <dd>
              <a href="mailto:info@flagforgectf.com" className="link inline-block py-1 text-lg">
                info@flagforgectf.com
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-sm text-gray-600 dark:text-gray-300">Phone</dt>
            <dd>
              <a href="tel:+9779828137085" className="link inline-block py-1 text-lg">
                +977 9828137085
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-sm text-gray-600 dark:text-gray-300">Address</dt>
            <dd className="py-1 text-lg">Lalitpur, 44600</dd>
          </div>
        </dl>
        <ContactForm />
      </div>
    </>
  );
}
