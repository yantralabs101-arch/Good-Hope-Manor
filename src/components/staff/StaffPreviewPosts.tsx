"use client";

import { useState } from "react";
import { StaffPreviewPostCard } from "./StaffPreviewPostCard";
import type { StaffPost } from "./staff-types";

type StaffPreviewPostsProps = {
  departmentKey: string | null;
  isManager: boolean;
  onAdd: (post: StaffPost) => void;
  onReview: (
    post: StaffPost,
    decision: "approve" | "reject",
    audience?: "staff" | "public",
  ) => void;
  posts: StaffPost[];
  roleKey: string;
};

export const initialPreviewPosts: StaffPost[] = [
  {
    id: "sample-post-pending",
    departmentKey: "activities",
    departmentLabel: "Activities",
    authorId: "preview-activities",
    body: "Example: A team notice awaiting review. This is fictional preview content.",
    imageAltText: null,
    imageUrl: null,
    status: "pending_review",
    visibility: "staff",
    createdAt: "2026-12-23T00:00:00.000Z",
  },
  {
    id: "sample-post-public",
    departmentKey: "admin",
    departmentLabel: "Administration",
    authorId: "preview-admin",
    body: "Example: A fictional public community update.",
    imageAltText: null,
    imageUrl: null,
    status: "published",
    visibility: "public",
    createdAt: "2026-12-22T00:00:00.000Z",
  },
];

export function StaffPreviewPosts({
  departmentKey,
  isManager,
  onAdd,
  onReview,
  posts,
  roleKey,
}: StaffPreviewPostsProps) {
  const [body, setBody] = useState("");
  const [visibility, setVisibility] = useState<"staff" | "public">("staff");
  const visiblePosts = posts.filter(
    (post) =>
      isManager ||
      (post.departmentKey === departmentKey &&
        (post.status === "published" ||
          post.authorId === `preview-${roleKey}`)),
  );
  const departmentLabel =
    departmentKey?.replace("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase()) ??
    "Activities";

  function submitPost(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const newPost: StaffPost = {
      id: `preview-post-${Date.now()}`,
      departmentKey: departmentKey ?? "activities",
      departmentLabel,
      authorId: `preview-${roleKey}`,
      body: body.trim(),
      imageAltText: null,
      imageUrl: null,
      status: isManager ? "published" : "pending_review",
      visibility: isManager ? visibility : "staff",
      createdAt: new Date().toISOString(),
    };
    onAdd(newPost);
    setBody("");
  }

  return (
    <section aria-labelledby="preview-posts-heading" className="mt-8">
      <h2
        className="font-heading text-3xl text-brand-primary"
        id="preview-posts-heading"
      >
        Posts and notices
      </h2>
      <p className="mt-3">
        {isManager
          ? "Review example submissions and choose public or staff-only publication."
          : `Posts for ${departmentLabel} are submitted for owner/manager review.`}
      </p>
      <form className="mt-5 grid gap-3 rounded-xl border-2 border-brand-secondary p-5" onSubmit={submitPost}>
        <label className="grid gap-2">
          <span className="font-semibold">Preview post text</span>
          <textarea
            className="min-h-28 rounded-lg border-2 border-typography-muted px-3 py-2"
            onChange={(event) => setBody(event.target.value)}
            required
            value={body}
          />
        </label>
        {isManager && (
          <label className="grid gap-2">
            <span className="font-semibold">Preview audience</span>
            <select
              className="min-h-11 rounded-lg border-2 border-typography-muted px-3"
              onChange={(event) =>
                setVisibility(event.target.value as "staff" | "public")
              }
              value={visibility}
            >
              <option value="staff">Staff only</option>
              <option value="public">Public community page</option>
            </select>
          </label>
        )}
        <button
          className="min-h-11 w-fit rounded-lg bg-brand-primary px-5 font-semibold text-neutral-surface"
          type="submit"
        >
          {isManager ? "Publish preview post" : "Submit preview post"}
        </button>
      </form>
      <ol aria-label="Preview posts" className="mt-5 grid gap-4">
        {visiblePosts.map((post) => (
          <StaffPreviewPostCard
            isManager={isManager}
            key={post.id}
            onReview={onReview}
            post={post}
          />
        ))}
      </ol>
    </section>
  );
}
