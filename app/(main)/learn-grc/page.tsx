import Masthead from "@/components/Masthead";
import React from "react";
import Paws from "@/components/Paws";
import Link from "next/link";
import { grcModules, countTotalLessons } from "@/lib/grc-data";

const CERTIFICATIONS = [
  {
    level: "Starting out",
    years: "0 to 2 years",
    certs: ["CompTIA Security+", "ISO 27001 Foundation", "ISACA IT Risk Fundamentals"],
  },
  {
    level: "Practising",
    years: "2 to 5 years",
    certs: ["CISA, for IT audit", "CRISC, for enterprise risk and control", "ISO 27001 Lead Implementer"],
  },
  {
    level: "Leading",
    years: "5 years and up",
    certs: ["CISSP, for senior security roles", "CISM, for security management", "CGEIT, for IT governance"],
  },
];

const FRAMEWORKS = [
  "ISO 27001",
  "NIST CSF",
  "NIST RMF",
  "SOC 2",
  "PCI DSS",
  "GDPR",
  "HIPAA",
  "FAIR",
  "ISO 22301",
  "ISO 31000",
  "NIS2",
  "DORA",
];

export default function LearnGRCPage() {
  return (
    <>
    <Masthead cat>
      <h1 className="title max-w-4xl">Learn governance, risk and compliance</h1>
      <p className="mt-5 max-w-2xl text-lg font-medium">
        GRC is the side of security that decides what to protect, measures the risk and proves the rules are followed. {grcModules.length}{" "}
        modules, {countTotalLessons()} lessons, free to read without an account.
      </p>
      <Link href="/learn-grc/grc-fundamentals" className="btn-primary mt-7">
        Start with the fundamentals
      </Link>
    </Masthead>
    <section id="modules" aria-label="Modules" className="scroll-mt-24 pt-10">
      <Paws
        label="Modules"
        items={grcModules.map((mod) => ({
          href: `/learn-grc/${mod.slug}`,
          title: mod.title,
          note: `${mod.topics.reduce((t, topic) => t + topic.lessons.length, 0)} lessons, ${mod.estimatedTime}`,
        }))}
      />
    </section>
    <div className="wrap py-14 lg:py-20">
      <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
        <section>
          <h2 className="text-2xl font-bold">Certifications, by career stage</h2>
          <dl className="mt-5 space-y-6">
            {CERTIFICATIONS.map((tier) => (
              <div key={tier.level} className="grid gap-x-8 gap-y-1 sm:grid-cols-[10rem_1fr]">
                <dt className="sm:row-span-3">
                  <span className="font-semibold">{tier.level}</span>
                  <span className="block text-sm text-gray-600 dark:text-gray-300">{tier.years}</span>
                </dt>
                {tier.certs.map((cert) => (
                  <dd key={cert} className="sm:col-start-2 sm:first-of-type:row-start-1">
                    {cert}
                  </dd>
                ))}
              </div>
            ))}
          </dl>
        </section>
        <section>
          <h2 className="text-2xl font-bold">Frameworks covered</h2>
          <ul className="mt-5 columns-2 gap-8 leading-8">
            {FRAMEWORKS.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </section>
      </div>
    </div>
    </>
  );
}
