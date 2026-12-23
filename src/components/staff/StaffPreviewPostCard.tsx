"use client";

import type { StaffPost } from "./staff-types";

type StaffPreviewPostCardProps = {
  isManager: boolean;
  onReview: (
    post: StaffPost,
    decision: "approve" | "reject",
    audience?: "staff" | "public",
  ) => void;
  post: StaffPost;
};

export function StaffPreviewPostCard({
  isManager,
  onReview,
  post,
}: StaffPreviewPostCardProps) {
  const status =
    post.status === "pending_review"
      ? "Waiting for review"
      : post.status === "rejected"
        ? "Not approved"
        : post.visibility === "public"
          ? "Published publicly"
          : "Published for staff";

  return (
    <li>
      <article className="rounded-xl border-2 border-brand-secondary/20 bg-neutral-surface p-5">
        <p className="font-semibold text-brand-secondary">
          {post.departmentLabel}
        </p>
        <p className="mt-3 whitespace-pre-wrap">{post.body}</p>
        <p className="mt-3 font-semibold">{status}</p>
        {isManager && post.status === "pending_review" && (
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              className="min-h-11 rounded-lg bg-brand-primary px-4 font-semibold text-neutral-surface"
              onClick={() => onReview(post, "approve", "public")}
              type="button"
            >
              Approve for public
            </button>
            <button
              className="min-h-11 rounded-lg border-2 border-brand-secondary px-4 font-semibold"
              onClick={() => onReview(post, "approve", "staff")}
              type="button"
            >
              Approve for staff only
            </button>
            <button
              className="min-h-11 rounded-lg border-2 border-status-error px-4 font-semibold text-status-error"
              onClick={() => onReview(post, "reject")}
              type="button"
            >
              Reject preview post
            </button>
          </div>
        )}
      </article>
    </li>
  );
}
