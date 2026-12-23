"use client";

import Link from "next/link";
import type { StaffPost } from "./staff-types";

type StaffPreviewPublicFeedProps = {
  posts: StaffPost[];
};

function formattedDate(value: string): string {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(
    new Date(value),
  );
}

export function StaffPreviewPublicFeed({
  posts,
}: StaffPreviewPublicFeedProps) {
  const publicPosts = posts.filter(
    (post) => post.status === "published" && post.visibility === "public",
  );

  return (
    <section aria-labelledby="preview-public-feed-heading" className="mt-8">
      <h2
        className="font-heading text-3xl text-brand-primary"
        id="preview-public-feed-heading"
      >
        Public updates preview
      </h2>
      <p className="mt-3">
        This demo view shows only fictional posts marked published and public.
        It does not add them to the live updates page.
      </p>
      {publicPosts.length ? (
        <ol
          aria-label="Fictional public updates preview"
          className="mx-auto mt-5 grid max-w-3xl gap-5"
        >
          {publicPosts.map((post) => (
            <li key={post.id}>
              <article className="rounded-2xl border-2 border-brand-secondary/20 bg-neutral-surface p-5 shadow-sm">
                <p className="text-base text-typography-muted">
                  <time dateTime={post.createdAt}>
                    {formattedDate(post.createdAt)}
                  </time>
                </p>
                <p className="mt-4 whitespace-pre-wrap text-lg leading-relaxed">
                  {post.body}
                </p>
              </article>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-5 rounded-xl bg-brand-secondary-tint p-5">
          No fictional posts are approved for public preview yet.
        </p>
      )}
      <p className="mt-5">
        <Link
          className="underline underline-offset-4"
          href="/updates/"
        >
          Open the live Community Updates page
        </Link>
      </p>
    </section>
  );
}
