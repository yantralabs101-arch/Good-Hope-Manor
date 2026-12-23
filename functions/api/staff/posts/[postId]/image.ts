import {
  authorizeStaff,
  canManageAllDepartments,
  jsonResponse,
} from "../../../../_shared/staff";
import type { StaffEnv } from "../../../../_shared/staff";

type StoredImage = {
  department_key: string;
  author_clerk_user_id: string;
  image_object_key: string | null;
  image_content_type: string | null;
  status: string;
};

export const onRequestGet: PagesFunction<StaffEnv> = async ({
  request,
  env,
  params,
}) => {
  const authorization = await authorizeStaff(request, env, "post:read", {
    requireMedia: true,
  });
  if (!authorization.ok) return authorization.response;

  const { member, db, media } = authorization;
  const post = await db
    .prepare(
      `SELECT department_key, author_clerk_user_id, image_object_key,
              image_content_type, status
       FROM social_posts WHERE id = ?`,
    )
    .bind(String(params.postId))
    .first<StoredImage>();
  if (!post || post.status === "archived" || !post.image_object_key) {
    return jsonResponse({ error: "Post image not found." }, 404);
  }

  const isManager = canManageAllDepartments(member);
  const isOwnPendingPost =
    post.author_clerk_user_id === member.clerk_user_id &&
    ["pending_review", "rejected"].includes(post.status);
  if (!isManager && post.department_key !== member.department_key) {
    return jsonResponse({ error: "You cannot access this post image." }, 403);
  }
  if (
    !isManager &&
    post.status !== "published" &&
    !isOwnPendingPost
  ) {
    return jsonResponse({ error: "You cannot access this post image." }, 403);
  }

  const object = await media?.get(post.image_object_key);
  if (!object || !post.image_content_type) {
    return jsonResponse({ error: "Post image not found." }, 404);
  }
  return new Response(object.body, {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Length": String(object.size),
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Content-Type": post.image_content_type,
      "X-Content-Type-Options": "nosniff",
    },
  });
};
