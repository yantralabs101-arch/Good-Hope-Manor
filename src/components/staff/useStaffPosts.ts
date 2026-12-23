"use client";

import { useCallback, useEffect, useState } from "react";
import { staffApiRequest, type GetStaffToken } from "./staff-api";
import { isStaffPost } from "./staff-types";
import type {
  PostReviewDecision,
  StaffMembership,
  StaffPost,
  StaffPostDraft,
} from "./staff-types";

function isPostList(value: unknown): value is { posts: StaffPost[] } {
  return (
    typeof value === "object" &&
    value !== null &&
    "posts" in value &&
    Array.isArray(value.posts) &&
    value.    posts.every(isStaffPost)
  );
}

export function useStaffPosts(
  getToken: GetStaffToken,
  membership: StaffMembership,
) {
  const [posts, setPosts] = useState<StaffPost[]>([]);
  const [showEditor, setShowEditor] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const isManager = membership.role === "owner" || membership.role === "manager";

  const loadPosts = useCallback(async () => {
    try {
      const response = await staffApiRequest(getToken, "/api/staff/posts");
      const result: unknown = await response.json();
      if (!isPostList(result)) {
        throw new Error("The posts service returned invalid data.");
      }
      setPosts(result.posts);
      setError("");
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Posts could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    void Promise.resolve().then(loadPosts);
  }, [loadPosts]);

  async function createPost(draft: StaffPostDraft) {
    const form = new FormData();
    form.set("body", draft.body);
    form.set("departmentKey", draft.departmentKey);
    form.set("visibility", draft.visibility);
    form.set("imageAltText", draft.imageAltText);
    form.set("contentPolicyConfirmed", String(draft.contentPolicyConfirmed));
    form.set("imageConsentConfirmed", String(draft.imageConsentConfirmed));
    if (draft.image) form.set("image", draft.image);
    await staffApiRequest(getToken, "/api/staff/posts", {
      method: "POST",
      body: form,
    });
    setShowEditor(false);
    setMessage(
      isManager
        ? "Your post is now published to the selected audience."
        : "Your post was submitted for manager/owner review.",
    );
    await loadPosts();
  }

  async function reviewPost(post: StaffPost, decision: PostReviewDecision) {
    setError("");
    setMessage("");
    try {
      await staffApiRequest(
        getToken,
        `/api/staff/posts/${encodeURIComponent(post.id)}/review`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(decision),
        },
      );
      setMessage(
        decision.decision === "reject"
          ? "The post was marked not approved."
          : decision.visibility === "public"
            ? "The post is now on the public community updates page."
            : "The post is now available to staff in its department.",
      );
      await loadPosts();
    } catch (reviewError) {
      setError(
        reviewError instanceof Error
          ? reviewError.message
          : "The review decision could not be saved.",
      );
    }
  }

  async function withdrawPost(post: StaffPost) {
    const action = isManager ? "archive" : "withdraw";
    if (!window.confirm(`${action[0].toUpperCase()}${action.slice(1)} “${post.body.slice(0, 60)}”?`)) {
      return;
    }
    setError("");
    setMessage("");
    try {
      await staffApiRequest(
        getToken,
        `/api/staff/posts/${encodeURIComponent(post.id)}`,
        { method: "DELETE" },
      );
      setMessage(isManager ? "Post archived." : "Your pending post was withdrawn.");
      await loadPosts();
    } catch (withdrawError) {
      setError(
        withdrawError instanceof Error
          ? withdrawError.message
          : "The post could not be removed.",
      );
    }
  }

  return {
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
  };
}
