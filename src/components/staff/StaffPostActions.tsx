"use client";

import type { PostReviewDecision, StaffPost } from "./staff-types";

type StaffPostActionsProps = {
  canReview: boolean;
  isAuthor: boolean;
  onReview: (post: StaffPost, decision: PostReviewDecision) => void;
  onWithdraw: (post: StaffPost) => void;
  post: StaffPost;
};

export function StaffPostActions({
  canReview,
  isAuthor,
  onReview,
  onWithdraw,
  post,
}: StaffPostActionsProps) {
  const canWithdraw =
    canReview ||
    (isAuthor &&
      (post.status === "pending_review" || post.status === "rejected"));
  if (!canReview && !canWithdraw) return null;

  return (
    <div className="mt-4 flex flex-wrap gap-3">
      {canReview && post.status === "pending_review" && (
        <>
          <button
            className="min-h-11 rounded-lg bg-brand-primary px-4 font-semibold text-neutral-surface"
            onClick={() =>
              onReview(post, { decision: "approve", visibility: "public" })
            }
            type="button"
          >
            Approve for public
          </button>
          <button
            className="min-h-11 rounded-lg border-2 border-brand-secondary px-4 font-semibold"
            onClick={() =>
              onReview(post, { decision: "approve", visibility: "staff" })
            }
            type="button"
          >
            Approve for staff only
          </button>
          <button
            className="min-h-11 rounded-lg border-2 border-status-error px-4 font-semibold text-status-error"
            onClick={() => onReview(post, { decision: "reject" })}
            type="button"
          >
            Reject post
          </button>
        </>
      )}
      {canWithdraw && (
        <button
          className="min-h-11 rounded-lg border-2 border-brand-secondary px-4 font-semibold"
          onClick={() => onWithdraw(post)}
          type="button"
        >
          {canReview ? "Archive post" : "Withdraw post"}
        </button>
      )}
    </div>
  );
}
