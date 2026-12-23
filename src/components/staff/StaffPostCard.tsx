"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { StaffPostActions } from "./StaffPostActions";
import { staffApiRequest, type GetStaffToken } from "./staff-api";
import type { PostReviewDecision, StaffPost } from "./staff-types";

type StaffPostCardProps = {
  canReview: boolean;
  currentUserId: string;
  getToken: GetStaffToken;
  onReview: (post: StaffPost, decision: PostReviewDecision) => void;
  onWithdraw: (post: StaffPost) => void;
  post: StaffPost;
};

function createdDate(value: string): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function statusLabel(post: StaffPost): string {
  if (post.status === "pending_review") return "Waiting for review";
  if (post.status === "rejected") return "Not approved";
  return post.visibility === "public" ? "Published publicly" : "Published for staff";
}

export function StaffPostCard({
  canReview,
  currentUserId,
  getToken,
  onReview,
  onWithdraw,
  post,
}: StaffPostCardProps) {
  const [imageUrl, setImageUrl] = useState("");
  const [imageError, setImageError] = useState("");
  const isAuthor = post.authorId === currentUserId;

  useEffect(() => {
    if (!post.imageUrl) return;
    const controller = new AbortController();
    let objectUrl = "";
    void staffApiRequest(getToken, post.imageUrl, {
      signal: controller.signal,
    })
      .then((response) => response.blob())
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        setImageUrl(objectUrl);
        setImageError("");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setImageError(
          error instanceof Error ? error.message : "The post image could not be loaded.",
        );
      });
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [getToken, post.imageUrl]);

  return (
    <li>
      <article className="overflow-hidden rounded-2xl border-2 border-brand-secondary/20 bg-neutral-surface shadow-sm">
        {imageError && (
          <p className="p-4 text-status-error" role="alert">
            Error: {imageError}
          </p>
        )}
        {imageUrl && post.imageAltText && (
          <Image
            alt={post.imageAltText}
            className="max-h-[32rem] w-full object-cover"
            height={800}
            src={imageUrl}
            unoptimized
            width={1200}
          />
        )}
        <div className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-semibold text-brand-secondary">
                {post.departmentLabel}
              </p>
              <p className="mt-1 text-base text-typography-muted">
                {createdDate(post.createdAt)}
              </p>
            </div>
            <p className="rounded-lg bg-brand-secondary-tint px-3 py-2 font-semibold">
              {statusLabel(post)}
            </p>
          </div>
          <p className="mt-4 whitespace-pre-wrap text-lg leading-relaxed">
            {post.body}
          </p>
          {post.status === "pending_review" && !canReview && (
            <p className="mt-4 rounded-lg bg-brand-secondary-tint p-3">
              Your post is visible to you and the reviewers while it is being
              checked.
            </p>
          )}
          {post.status === "rejected" && isAuthor && (
            <p className="mt-4 rounded-lg bg-brand-accent-tint p-3">
              This post was not approved. You can remove it and submit a
              corrected post.
            </p>
          )}
          <StaffPostActions
            canReview={canReview}
            isAuthor={isAuthor}
            onReview={onReview}
            onWithdraw={onWithdraw}
            post={post}
          />
        </div>
      </article>
    </li>
  );
}
