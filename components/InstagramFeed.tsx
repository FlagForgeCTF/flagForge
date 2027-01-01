"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

interface InstaPost {
    id: string;
    link: string;
    imgUrl: string;
    caption: string;
    timestamp: string;
}

export default function InstagramFeed() {
    const [posts, setPosts] = useState<InstaPost[]>([]);
    const [loading, setLoading] = useState(true);
    const [fallbackImages, setFallbackImages] = useState<Record<string, string>>({});

    useEffect(() => {
        const fetchPosts = async () => {
            try {
                const response = await fetch("/api/instagram");
                if (response.ok) {
                    const data = await response.json();
                    setPosts(data);
                }
            } catch (error) {
                console.error("Failed to fetch instagram posts:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchPosts();
    }, []);

    // Nothing to show until there is something: no placeholder boxes that later vanish
  if (loading || posts.length === 0) return null;

  return (
    <section className="mt-14">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="text-2xl font-bold tracking-tight">On Instagram</h2>
        <Link href="https://www.instagram.com/flag.forge/" target="_blank" rel="noopener noreferrer" className="link py-2">
          @flag.forge
        </Link>
      </div>
      <ul className="mt-4 grid gap-4 sm:grid-cols-3">
        {posts.map((post) => (
          <li key={post.id}>
            <Link
              href={post.link}
              target="_blank"
              rel="noopener noreferrer"
              className="relative block aspect-square overflow-hidden rounded-lg bg-gray-200 dark:bg-gray-800"
            >
              <Image
                src={fallbackImages[post.id] ?? post.imgUrl}
                alt={post.caption}
                fill
                className="object-cover"
                unoptimized // Instagram URLs can be tricky with Next.js Image optimization sometimes
                onError={() => {
                  setFallbackImages((prev) =>
                    prev[post.id]
                      ? prev
                      : { ...prev, [post.id]: `/api/instagram/image?src=${encodeURIComponent(post.imgUrl)}` }
                  );
                }}
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
