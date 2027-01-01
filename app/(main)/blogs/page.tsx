"use client";

import Masthead from "@/components/Masthead";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Loading from "@/components/loading";
import PageMessage from "@/components/PageMessage";
import Paw from "@/components/Paw";
import JsonLd from "@/components/JsonLd";

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  tags: string[];
  status: string;
  created: string;
  updated: string;
  thumbnail: string | null;
}


export default function BlogsPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://flagforgectf.com/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Blogs",
        "item": "https://flagforgectf.com/blogs"
      }
    ]
  };

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await fetch("/api/blogs");
        if (!response.ok) {
          throw new Error("Failed to fetch posts");
        }
        const data = await response.json();
        setPosts(data.posts);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) return <Loading />;

  if (error) {
    return (
      <PageMessage title="The blog didn't load" text="The posts come from another service that isn't answering right now.">
        <button onClick={() => window.location.reload()} className="btn-primary">
          Try again
        </button>
      </PageMessage>
    );
  }

  return (
    <>
    <Masthead cat>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Blog",
          name: "FlagForge Blog",
          description: "Discover insights, tutorials, and stories from our team at FlagForge.",
          url: "https://flagforgectf.com/blogs",
          blogPost: posts.map((post) => ({
            "@type": "BlogPosting",
            headline: post.title,
            url: `https://flagforgectf.com/blogs/${post.slug || post.id}`,
            datePublished: post.created,
            description: post.excerpt,
          })),
        }}
      />
      <JsonLd data={breadcrumbData} />
      <h1 className="title">Blog</h1>
      <p className="mt-3 text-lg text-gray-600 dark:text-gray-300">Writeups and tutorials from the FlagForge team.</p>
    </Masthead>
    <div className="wrap py-12 lg:py-16">
      {posts.length === 0 ? (
        <p className="mt-10">Nothing published yet.</p>
      ) : (
        <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, i) => (
            <li key={post.id}>
              <Link href={`/blogs/${post.slug || post.id}`} className="group block">
                <span className="relative mb-4 block aspect-video overflow-hidden rounded bg-gray-900">
                  {/* A paw print shows when a post has no cover, or when its cover fails to load */}
                  <Paw className={`absolute inset-0 m-auto h-3/5 text-gray-600 transition-colors group-hover:text-amber-400 ${i % 2 ? "rotate-12" : "-rotate-12"}`} />
                  {post.thumbnail && (
                    <Image
                      src={post.thumbnail}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                      // Notion thumbnails can be hosted anywhere, not just remotePatterns hosts
                      unoptimized
                      onError={(e) => { e.currentTarget.style.display = "none"; }}
                      className="object-cover"
                    />
                  )}
                </span>
                <h2 className="text-xl font-semibold group-hover:underline group-hover:underline-offset-4">{post.title}</h2>
                <time dateTime={post.created} className="mt-1 block text-sm text-gray-600 dark:text-gray-300">
                  {formatDate(post.created)}
                </time>
                {post.excerpt && <p className="mt-2 line-clamp-3 text-gray-700 dark:text-gray-200">{post.excerpt}</p>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
    </>
  );
}
