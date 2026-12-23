"use client";

import { StaffPostCard } from "./StaffPostCard";
import { StaffPostEditor } from "./StaffPostEditor";
import { useStaffPosts } from "./useStaffPosts";
import type { GetStaffToken } from "./staff-api";
import type { StaffMembership } from "./staff-types";

type StaffPostsProps = {
  currentUserId: string;
  getToken: GetStaffToken;
  membership: StaffMembership;
};

export function StaffPosts({
  currentUserId,
  getToken,
  membership,
}: StaffPostsProps) {
  const {
    createPost,
    error,
    isManager,
    loading,
    message,
    posts,
    reviewPost,
    setShowEditor,
    showEditor,
    withdrawPost,
  } = useStaffPosts(getToken, membership);

  return (
    <section aria-labelledby="posts-heading" className="mt-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2
            className="font-heading text-3xl text-brand-primary"
            id="posts-heading"
          >
            Posts and notices
          </h2>
          <p className="mt-2">
            {isManager
              ? "Review submissions and publish posts publicly or for staff only."
              : `Create a post for ${membership.departmentLabel ?? "your department"}. It will be reviewed before publication.`}
          </p>
        </div>
        {membership.permissions.includes("post:create") && (
          <button
            className="min-h-11 rounded-lg bg-brand-primary px-5 font-semibold text-neutral-surface"
            onClick={() => setShowEditor(true)}
            type="button"
          >
            Create a post
          </button>
        )}
      </div>
      <p className="mt-4 rounded-lg bg-brand-secondary-tint p-4">
        Posts and images require review before they appear publicly. Do not
        include resident-specific health or care details; image uploads require
        approval and any required photo release.
      </p>
      {showEditor && (
        <div className="mt-6">
          <StaffPostEditor
            departmentKey={membership.departmentKey}
            isManager={isManager}
            onCancel={() => setShowEditor(false)}
            onSubmit={createPost}
          />
        </div>
      )}
      {message && (
        <p className="mt-5 rounded-lg bg-brand-secondary-tint p-4" role="status">
          {message}
        </p>
      )}
      {error && (
        <p className="mt-5 text-status-error" role="alert">
          Error: {error}
        </p>
      )}
      {loading ? (
        <p className="mt-6" role="status">
          Loading posts…
        </p>
      ) : posts.length ? (
        <ol
          aria-label="Staff posts"
          className="mx-auto mt-6 grid max-w-3xl gap-5"
        >
          {posts.map((post) => (
            <StaffPostCard
              canReview={isManager}
              currentUserId={currentUserId}
              getToken={getToken}
              key={post.id}
              onReview={(selectedPost, decision) =>
                void reviewPost(selectedPost, decision)
              }
              onWithdraw={(selectedPost) => void withdrawPost(selectedPost)}
              post={post}
            />
          ))}
        </ol>
      ) : (
        <p className="mt-6 rounded-xl bg-brand-secondary-tint p-5">
          There are no posts in your view yet.
        </p>
      )}
    </section>
  );
}
