"use client";
import React from "react";
import Link from "next/link";
import { grcModules, countTotalLessons } from "@/lib/grc-data";
import { GRCIcon } from "@/components/GRCIcon";
import {
  BookOpen,
  Clock,
  ChevronRight,
  Shield,
  Award,
  Target,
  Layers,
  TrendingUp,
  Users,
  CheckCircle,
  ArrowRight,
  Zap,
  FileCheck,
  GraduationCap,
} from "lucide-react";

const difficultyColor: Record<string, string> = {
  Beginner:
    "bg-green-500/10 text-green-400 border border-green-500/20",
  Intermediate:
    "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20",
  Advanced:
    "bg-red-500/10 text-red-400 border border-red-500/20",
};

export default function LearnGRCPage() {
  const totalLessons = countTotalLessons();
  const totalTopics = grcModules.reduce((t, m) => t + m.topics.length, 0);
  const totalTime = grcModules.reduce((t, m) => t + parseInt(m.estimatedTime), 0);

  const whyGRC = [
    {
      icon: <TrendingUp className="w-5 h-5" />,
      title: "Fastest-Growing Cyber Discipline",
      body: "GRC roles are outpacing other cybersecurity functions — demand is up 40% year-on-year as regulators tighten requirements globally.",
    },
    {
      icon: <Shield className="w-5 h-5" />,
      title: "No Deep Technical Skills Required",
      body: "GRC values analytical thinking, documentation, and communication. Technical and non-technical professionals both thrive.",
    },
    {
      icon: <Award className="w-5 h-5" />,
      title: "Clear Certification Pathway",
      body: "Security+, CISA, CRISC, CISSP — a well-defined ladder takes you from entry-level analyst to CISO.",
    },
    {
      icon: <Users className="w-5 h-5" />,
      title: "C-Suite Visibility",
      body: "GRC professionals speak directly to boards and executive teams, making it one of the highest-impact roles in any organisation.",
    },
  ];

  const learningPath = [
    { step: "01", title: "Foundations", desc: "Start with GRC Fundamentals — understand governance, risk, and compliance as an integrated discipline.", icon: <BookOpen className="w-5 h-5" /> },
    { step: "02", title: "Frameworks", desc: "Learn ISO 27001, NIST CSF, SOC 2, PCI DSS, GDPR, and HIPAA — what each requires and how they overlap.", icon: <FileCheck className="w-5 h-5" /> },
    { step: "03", title: "Practice", desc: "Apply your knowledge: risk registers, vendor assessments, audit preparation, incident response, and board reporting.", icon: <Zap className="w-5 h-5" /> },
    { step: "04", title: "Career", desc: "Map your path from analyst to CISO. Understand which certifications matter and when to pursue them.", icon: <GraduationCap className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen">
      {/* ── Hero ── */}
      <section className="relative overflow-hidden border-b border-white/5">
        <div className="absolute inset-0 bg-gradient-to-b from-red-950/20 via-transparent to-transparent" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-red-500/5 rounded-full blur-[120px]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-8">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold uppercase tracking-wider">
                Free Access
              </span>
              <span className="text-gray-500 text-sm">{totalLessons} lessons &middot; {Math.round(totalTime / 60)}+ hours</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white mb-6 leading-[1.1]">
              Learn{" "}
              <span className="text-red-500">GRC</span>{" "}
              the right way.
            </h1>
            <p className="text-lg text-gray-400 max-w-2xl mb-10 leading-relaxed">
              Governance, Risk &amp; Compliance — from fundamentals to board-level reporting.
              Structured modules, real-world context, zero fluff.
            </p>

            <div className="flex flex-wrap items-center gap-4 mb-10">
              <Link
                href="#modules"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold transition-colors text-sm"
              >
                Browse modules <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/learn-grc/grc-fundamentals"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-white/10 hover:border-white/20 text-gray-300 hover:text-white font-semibold transition-colors text-sm"
              >
                Start from the beginning
              </Link>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-8">
              {[
                { value: grcModules.length, label: "Modules" },
                { value: totalTopics, label: "Topics" },
                { value: totalLessons, label: "Lessons" },
              ].map((s) => (
                <div key={s.label}>
                  <div className="text-2xl font-bold text-white">{s.value}</div>
                  <div className="text-sm text-gray-500">{s.label}</div>
                </div>
              ))}
              <div>
                <div className="text-2xl font-bold text-white">Free</div>
                <div className="text-sm text-gray-500">forever</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Why GRC? ── */}
      <section className="border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-3">
              Why GRC?
            </h2>
            <p className="text-gray-400 max-w-xl">The case for building GRC skills in {new Date().getFullYear()}.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {whyGRC.map((item) => (
              <div
                key={item.title}
                className="group border border-white/[0.06] rounded-xl p-6 hover:border-white/10 transition-colors"
              >
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-red-500/10 text-red-400 mb-4 group-hover:bg-red-500/15 transition-colors">
                  {item.icon}
                </div>
                <h3 className="text-sm font-semibold text-white mb-2">{item.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Learning Path ── */}
      <section className="border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-3">
              The learning path
            </h2>
            <p className="text-gray-400 max-w-xl">A structured progression from zero to practitioner.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {learningPath.map((item, i) => (
              <div key={item.step} className="relative">
                {i < learningPath.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-full w-5 h-px bg-white/10 z-10" />
                )}
                <div className="border border-white/[0.06] rounded-xl p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-xs font-mono text-red-400/60">{item.step}</span>
                    <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center text-red-400">
                      {item.icon}
                    </div>
                  </div>
                  <h3 className="text-sm font-semibold text-white mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Modules ── */}
      <section id="modules" className="border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-3">
              Learning modules
            </h2>
            <p className="text-gray-400 max-w-xl">Choose where to start — or work through them all.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {grcModules.map((mod) => {
              const lessonCount = mod.topics.reduce((t, topic) => t + topic.lessons.length, 0);
              return (
                <Link
                  key={mod.id}
                  href={`/learn-grc/${mod.slug}`}
                  className="group border border-white/[0.06] rounded-xl overflow-hidden hover:border-white/10 transition-all flex flex-col"
                >
                  {/* Gradient header */}
                  <div className={`bg-gradient-to-br ${mod.color} p-5 relative`}>
                    <div className="absolute inset-0 bg-black/20" />
                    <div className="relative flex items-start justify-between">
                      <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center text-white">
                        <GRCIcon name={mod.icon} className="w-5 h-5" />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/15 text-white">
                          {mod.badge}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${difficultyColor[mod.difficulty]}`}>
                          {mod.difficulty}
                        </span>
                      </div>
                    </div>
                    <h3 className="relative mt-3 text-lg font-bold text-white leading-tight">
                      {mod.title}
                    </h3>
                  </div>

                  {/* Body */}
                  <div className="p-5 flex flex-col flex-1">
                    <p className="text-sm text-gray-400 leading-relaxed mb-4 flex-1">
                      {mod.description}
                    </p>

                    {/* Meta */}
                    <div className="flex items-center gap-4 text-xs text-gray-500 mb-4 font-medium">
                      <span className="flex items-center gap-1">
                        <Layers className="w-3.5 h-3.5" /> {mod.topics.length} Topics
                      </span>
                      <span className="flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5" /> {lessonCount} Lessons
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {mod.estimatedTime}
                      </span>
                    </div>

                    {/* Topics preview */}
                    <div className="space-y-1.5 mb-4">
                      {mod.topics.slice(0, 3).map((topic) => (
                        <div key={topic.id} className="flex items-center gap-2 text-xs text-gray-500">
                          <GRCIcon name={topic.icon} className="w-3.5 h-3.5 text-red-400/70 flex-shrink-0" />
                          <span className="truncate">{topic.title}</span>
                        </div>
                      ))}
                      {mod.topics.length > 3 && (
                        <div className="text-xs text-gray-600 pl-5">
                          +{mod.topics.length - 3} more topics
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-white/5">
                      <span className="text-xs font-semibold text-red-400 uppercase tracking-wider">
                        Start Learning
                      </span>
                      <ChevronRight className="w-4 h-4 text-red-400/50 group-hover:translate-x-1 group-hover:text-red-400 transition-all" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Certifications Roadmap ── */}
      <section className="border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-3">
              Certification roadmap
            </h2>
            <p className="text-gray-400 max-w-xl">Where each certification sits in a typical GRC career.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                level: "Foundation",
                years: "0–2 years",
                certs: [
                  { name: "CompTIA Security+", note: "Entry-level, vendor-neutral" },
                  { name: "ISO 27001 Foundation", note: "ISMS conceptual knowledge" },
                  { name: "ISACA IT Risk Fundamentals", note: "Free online foundations" },
                ],
              },
              {
                level: "Practitioner",
                years: "2–5 years",
                certs: [
                  { name: "CISA", note: "IT audit gold standard" },
                  { name: "CRISC", note: "Enterprise risk & control" },
                  { name: "ISO 27001 Lead Implementer", note: "ISMS implementation" },
                ],
              },
              {
                level: "Leadership",
                years: "5+ years",
                certs: [
                  { name: "CISSP", note: "Senior security management" },
                  { name: "CISM", note: "Information security management" },
                  { name: "CGEIT", note: "IT governance" },
                ],
              },
            ].map((tier) => (
              <div key={tier.level} className="border border-white/[0.06] rounded-xl p-6">
                <div className="flex items-baseline justify-between mb-5">
                  <h3 className="text-sm font-semibold text-white">{tier.level}</h3>
                  <span className="text-xs text-gray-500">{tier.years}</span>
                </div>
                <div className="space-y-3">
                  {tier.certs.map((cert) => (
                    <div key={cert.name} className="flex items-start gap-2.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-red-400/60 mt-1.5 flex-shrink-0" />
                      <div>
                        <div className="text-sm text-gray-300 font-medium">{cert.name}</div>
                        <div className="text-xs text-gray-500">{cert.note}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Frameworks Coverage ── */}
      <section className="border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-3">
              Frameworks covered
            </h2>
            <p className="text-gray-400 max-w-xl">Every major standard and regulation explained in plain English.</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { name: "ISO 27001", category: "ISMS" },
              { name: "NIST CSF", category: "Cybersecurity" },
              { name: "NIST RMF", category: "Risk" },
              { name: "SOC 2", category: "Assurance" },
              { name: "PCI DSS", category: "Payment" },
              { name: "GDPR", category: "Privacy" },
              { name: "HIPAA", category: "Healthcare" },
              { name: "FAIR", category: "Quantitative Risk" },
              { name: "ISO 22301", category: "Business Continuity" },
              { name: "ISO 31000", category: "Risk Management" },
              { name: "NIS2", category: "EU Infrastructure" },
              { name: "DORA", category: "Financial Services" },
            ].map((fw) => (
              <div key={fw.name} className="border border-white/[0.06] rounded-lg p-4 text-center hover:border-white/10 transition-colors">
                <div className="text-sm font-semibold text-white mb-1">{fw.name}</div>
                <div className="text-[11px] text-gray-500">{fw.category}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-green-500/20 bg-green-500/5 text-green-400 text-sm mb-6">
              <CheckCircle className="w-4 h-4" />
              All content is free — no sign-in required
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-4">
              Ready to start?
            </h2>
            <p className="text-gray-400 max-w-lg mx-auto mb-8">
              Begin with the fundamentals and build your way up to practitioner-level GRC skills.
            </p>
            <Link
              href="/learn-grc/grc-fundamentals"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold transition-colors text-sm"
            >
              Start with Module 1 <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
