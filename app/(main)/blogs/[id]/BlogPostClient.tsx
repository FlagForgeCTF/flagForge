"use client";

import Masthead from "@/components/Masthead";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import rehypeSanitize from "rehype-sanitize";
import Loading from "@/components/loading";
import PageMessage from "@/components/PageMessage";

// Types
interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  tags: string[];
  status: string;
  content: string;
  created: string;
  updated: string;
  image?: string | null;
  thumbnail: string | null;
  cover: string | null;
  blocks: Block[];
}

interface RichText {
  plain_text: string;
  annotations?: {
    bold?: boolean;
    italic?: boolean;
    strikethrough?: boolean;
    underline?: boolean;
    color?: string;
  };
}

interface Block {
  id: string;
  type: string;
  [key: string]: any;
}

type BlogPostClientProps = {
  postId: string;
  initialPost: BlogPost | null;
};

export default function BlogPostClient({
  postId,
  initialPost,
}: BlogPostClientProps) {
  const [post, setPost] = useState<BlogPost | null>(initialPost);
  const [loading, setLoading] = useState(!initialPost);
  const [error, setError] = useState<string | null>(null);
  const [suggestedPosts, setSuggestedPosts] = useState<BlogPost[]>([]);
  const [showBackToTop, setShowBackToTop] = useState(false);


  // Fetch post data (fallback when server data is missing)
  useEffect(() => {
    if (post || !postId) return;

    let active = true;
    const fetchPost = async () => {
      try {
        const response = await fetch(`/api/blogs/${postId}`);
        if (!response.ok) throw new Error("Failed to fetch post");
        const data = await response.json();
        if (active) setPost(data.post);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "An error occurred");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchPost();
    return () => {
      active = false;
    };
  }, [post, postId]);

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 500);
    };
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Utility functions
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const normalizeText = (text: string) =>
    text.toLowerCase().replace(/[^a-z0-9\s]/g, " ");

  const toTokens = (text: string) =>
    normalizeText(text)
      .split(/\s+/)
      .filter((token) => token.length > 2);

  const overlapCount = (a: Set<string>, b: Set<string>) => {
    let count = 0;
    a.forEach((token) => {
      if (b.has(token)) count += 1;
    });
    return count;
  };

  const getRecommendationScore = (candidate: BlogPost, current: BlogPost) => {
    const currentTags = new Set(current.tags || []);
    const candidateTags = new Set(candidate.tags || []);
    let tagMatches = 0;
    candidateTags.forEach((tag) => {
      if (currentTags.has(tag)) tagMatches += 1;
    });

    const currentTerms = new Set(
      toTokens(`${current.title} ${current.excerpt || ""}`)
    );
    const candidateTerms = new Set(
      toTokens(`${candidate.title} ${candidate.excerpt || ""}`)
    );
    const termMatches = overlapCount(candidateTerms, currentTerms);

    const currentTime = new Date(current.created).getTime();
    const candidateTime = new Date(candidate.created).getTime();
    const dayDiff = Math.abs(currentTime - candidateTime) / 86400000;
    const recencyBoost = Math.max(0, 30 - dayDiff) / 30;
    const statusBoost =
      candidate.status && candidate.status === current.status ? 1 : 0;

    return tagMatches * 5 + termMatches * 2 + recencyBoost + statusBoost;
  };

  useEffect(() => {
    if (!post) return;
    let active = true;
    const fetchSuggested = async () => {
      try {
        const response = await fetch("/api/blogs");
        if (!response.ok) throw new Error("Failed to fetch posts");
        const data = await response.json();
        const allPosts: BlogPost[] = Array.isArray(data.posts)
          ? data.posts
          : [];
        const ranked = allPosts
          .filter((item) => item.id !== post.id)
          .map((item) => ({
            post: item,
            score: getRecommendationScore(item, post),
          }))
          .sort((a, b) => b.score - a.score)
          .map((item) => item.post)
          .slice(0, 3);
        if (active) setSuggestedPosts(ranked);
      } catch (err) {
        if (active) setSuggestedPosts([]);
      }
    };
    fetchSuggested();
    return () => {
      active = false;
    };
  }, [post]);

  const getTextStyles = (annotations?: RichText["annotations"]) => {
    if (!annotations) return "";

    const styles = [
      annotations.bold && "font-bold",
      annotations.italic && "italic",
      annotations.strikethrough && "line-through",
      annotations.underline && "underline",
      annotations.color === "red" && "text-red-600 dark:text-red-500",
      annotations.color === "blue" && "text-gray-600 dark:text-gray-300",
      annotations.color === "green" && "text-green-600 dark:text-green-400",
    ]
      .filter(Boolean)
      .join(" ");

    return styles;
  };

  const renderRichText = (richText: RichText[]) => {
    if (!richText?.length) return "";

    return richText.map((text, index) => (
      <span key={index} className={getTextStyles(text.annotations)}>
        {text.plain_text}
      </span>
    ));
  };

  // Notion blocks render as plain tags; `prose` on the article styles them
  const renderBlock = (block: Block) => {
    const { type, id } = block;
    const value = block[type];
    if (!value) return null;
    const text = renderRichText(value.rich_text || []);
    const plain = value.rich_text?.map((t: RichText) => t.plain_text).join("") || "";

    switch (type) {
      case "paragraph":
        return <p key={id}>{text}</p>;
      case "heading_1":
      case "heading_2":
        return <h2 key={id}>{plain}</h2>;
      case "heading_3":
        return <h3 key={id}>{plain}</h3>;
      case "bulleted_list_item":
      case "numbered_list_item":
        return <li key={id}>{text}</li>;
      case "code":
        return (
          <pre key={id}>
            <code>{plain}</code>
          </pre>
        );
      case "quote":
        return <blockquote key={id}>{text}</blockquote>;
      case "divider":
        return <hr key={id} />;
      case "image": {
        const src = value.external?.url || value.file?.url;
        const caption = value.caption?.[0]?.plain_text;
        return src ? (
          <figure key={id}>
            <Image src={src} alt={caption || ""} width={800} height={400} className="h-auto w-full rounded-lg" />
            {caption && <figcaption>{caption}</figcaption>}
          </figure>
        ) : null;
      }
      default:
        return null;
    }
  };

  // Secure markdown rendering with react-markdown
  const renderMarkdownContent = (content: string) => {
    // Limit content length as a security measure
    const maxLength = 100000; // 100KB limit
    const sanitizedContent =
      content.length > maxLength
        ? content.substring(0, maxLength) +
          "\n\n*[Content truncated for security]*"
        : content;

    return (
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[
          rehypeHighlight, // Syntax highlighting for code blocks
          rehypeSanitize, // Sanitizes HTML to prevent XSS
        ]}
        components={{
          // The page title is the only h1
          h1: ({ children }) => <h2>{children}</h2>,
          img: ({ src, alt }) => (
            <Image src={src || ""} alt={alt || ""} width={800} height={400} className="h-auto w-full rounded-lg" />
          ),
        }}
      >
        {sanitizedContent}
      </ReactMarkdown>
    );
  };

  const groupListItems = (blocks: Block[]) => {
    const result: (
      | Block
      | { type: "list_group"; listType: string; items: Block[]; id: string }
    )[] = [];
    let i = 0;

    while (i < blocks.length) {
      const block = blocks[i];

      if (
        block.type === "bulleted_list_item" ||
        block.type === "numbered_list_item"
      ) {
        const listType = block.type;
        const listItems: Block[] = [];

        while (i < blocks.length && blocks[i].type === listType) {
          listItems.push(blocks[i]);
          i++;
        }

        result.push({
          type: "list_group",
          listType,
          items: listItems,
          id: `list_${listItems[0].id}`,
        });
      } else {
        result.push(block);
        i++;
      }
    }

    return result;
  };

  const renderContent = () => {
    // Render Notion blocks if available
    if (post?.blocks?.length) {
      const groupedBlocks = groupListItems(post.blocks);

      return groupedBlocks.map((item) => {
        if (item.type === "list_group") {
          const ListTag = item.listType === "numbered_list_item" ? "ol" : "ul";
          return (
            <ListTag key={item.id}>
              {item.items.map(renderBlock)}
            </ListTag>
          );
        }

        return renderBlock(item as Block);
      });
    }

    return post?.content ? (
      renderMarkdownContent(post.content)
    ) : (
      <p>This post has no text yet.</p>
    );
  };

  if (loading) return <Loading />;

  if (error || !post) {
    return (
      <PageMessage
        title={error ? "This post didn't load" : "There is no post here"}
        text={error ? "Go back to the blog and try opening it again." : "The link may be old, or the address has a typo."}
      >
        <Link href="/blogs" className="btn-primary">
          All posts
        </Link>
        <Link href="/" className="btn-quiet">
          Go home
        </Link>
      </PageMessage>
    );
  }

  const heroImage = post.cover || post.thumbnail || null;

  return (
    <>
      <Masthead>
        <Link href="/blogs" className="link inline-flex min-h-11 items-center text-base">
          All posts
        </Link>
        <h1 className="mt-3 break-words max-w-4xl text-4xl font-extrabold leading-[1.05] sm:text-6xl">{post.title}</h1>
        <p className="mt-4 text-base text-gray-600 dark:text-gray-300">
          <time dateTime={post.created}>{formatDate(post.created)}</time>
          {formatDate(post.updated) !== formatDate(post.created) && `, updated ${formatDate(post.updated)}`}
          {post.tags?.length > 0 && `. Tagged ${post.tags.join(", ")}`}
        </p>
      </Masthead>
    <div className="wrap py-10 lg:py-14">
      <article className="mx-auto max-w-prose text-lg">
        {heroImage && (
          <Image src={heroImage} alt="" width={960} height={540} className="h-auto w-full" priority onError={(e) => { e.currentTarget.style.display = "none"; }} />
        )}
        <div className="prose prose-lg prose-gray mt-8 max-w-none break-words dark:prose-invert">{renderContent()}</div>
        {post.image && post.image !== heroImage && (
          <Image src={post.image} alt="" width={900} height={500} className="mt-10 h-auto w-full rounded-lg" />
        )}
      </article>

      {suggestedPosts.length > 0 && (
        <section className="mx-auto mt-16 max-w-prose">
          <h2 className="text-2xl font-bold">Read next</h2>
          <ul className="mt-4 space-y-4">
            {suggestedPosts.map((item) => (
              <li key={item.id}>
                <Link href={`/blogs/${item.slug || item.id}`} className="link text-lg">
                  {item.title}
                </Link>
                <p className="text-sm text-gray-600 dark:text-gray-300">{formatDate(item.created)}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {showBackToTop && (
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="btn-quiet fixed bottom-5 right-5 shadow-md">
          Back to top
        </button>
      )}
    </div>
    </>
  );
}
