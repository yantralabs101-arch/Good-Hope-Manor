"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type PublicPost = {
  id: string;
  body: string;
  imageAltText: string | null;
  imageUrl: string | null;
  createdAt: string;
};

function isPublicPost(value: unknown): value is PublicPost {
  if (typeof value !== "object" || value === null) return false;
  const post = value as Record<string, unknown>;
  return (
    typeof post.id === "string" &&
    typeof post.body === "string" &&
    ((post.imageAltText === null && post.imageUrl === null) ||
      (typeof post.imageAltText === "string" &&
        post.imageAltText.trim().length > 0 &&
        typeof post.imageUrl === "string" &&
        post.imageUrl.startsWith("/api/public/posts/"))) &&
    typeof post.createdAt === "string" &&
    Number.isFinite(Date.parse(post.createdAt))
  );
}

function isPostList(value: unknown): value is { posts: PublicPost[] } {
  return (
    typeof value === "object" &&
    value !== null &&
    "posts" in value &&
    Array.isArray(value.posts) &&
    value.posts.every(isPublicPost)
  );
}

function updateDate(value: string): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
  }).format(new Date(value));
}

export function CommunityUpdatesFeed() {
  const [posts, setPosts] = useState<PublicPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/public/posts", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Updates could not be loaded (${response.status}).`);
        }
        const result: unknown = await response.json();
        if (!isPostList(result)) {
          throw new Error("The updates service returned invalid data.");
        }
        setPosts(result.posts);
      })
      .catch((loadError: unknown) => {
        if (loadError instanceof DOMException && loadError.name === "AbortError") {
          return;
        }
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Updates could not be loaded.",
        );
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  if (loading) {
    return <p role="status">Loading community updates…</p>;
  }
  if (error) {
    return (
      <p className="rounded-xl bg-brand-accent-tint p-5" role="alert">
        {error}
      </p>
    );
  }
  if (posts.length === 0) {
    return (
      <p className="rounded-xl bg-brand-secondary-tint p-5">
        No community updates have been published yet.
      </p>
    );
  }

  return (
    <ol aria-label="Community updates" className="mx-auto grid max-w-3xl gap-6">
      {posts.map((post) => (
        <li key={post.id}>
          <article className="overflow-hidden rounded-2xl border-2 border-brand-secondary/20 bg-neutral-surface shadow-sm">
            {post.imageUrl && post.imageAltText && (
              <Image
                alt={post.imageAltText}
                className="max-h-[36rem] w-full object-cover"
                height={900}
                src={post.imageUrl}
                unoptimized
                width={1200}
              />
            )}
            <div className="p-5 sm:p-7">
              <p className="text-base text-typography-muted">
                <time dateTime={post.createdAt}>{updateDate(post.createdAt)}</time>
              </p>
              <p className="mt-4 whitespace-pre-wrap text-lg leading-relaxed">
                {post.body}
              </p>
            </div>
          </article>
        </li>
      ))}
    </ol>
  );
}
