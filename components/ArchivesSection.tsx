"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

interface ArchiveItem {
  _id: string;
  title: string;
  description: string;
  eventName: string;
  eventDate: string;
  challengeCount: number;
  downloadCount: number;
  isActive: boolean;
}

export default function ArchivesSection() {
  const [archives, setArchives] = useState<ArchiveItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArchives = async () => {
      try {
        const response = await fetch("/api/archives");
        if (response.ok) {
          const data = await response.json();
          setArchives(data.data?.slice(0, 3) || []); // Show only 3 latest, handle data structure
        }
      } catch (error) {
        console.error("Failed to fetch archives:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchArchives();
  }, []);

  // Nothing to show until there is something: no placeholder boxes that later vanish
  if (loading || archives.length === 0) return null;

  return (
    <section className="mt-14">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="text-2xl font-bold tracking-tight">From past events</h2>
        <Link href="/archives" className="link py-2">
          All past challenges
        </Link>
      </div>
      <ul className="mt-4 grid gap-4 md:grid-cols-3">
        {archives.map((archive) => (
          <li key={archive._id} className="panel p-5">
            <h3 className="line-clamp-2 text-lg font-semibold">{archive.title}</h3>
            <p className="mt-0.5 text-sm text-gray-600 dark:text-gray-300">{archive.eventName}</p>
            <p className="mt-3 line-clamp-3 text-sm">{archive.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
