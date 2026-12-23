import {
  authorizeStaff,
  canManageAllDepartments,
  jsonResponse,
} from "../../../_shared/staff";
import type { StaffEnv } from "../../../_shared/staff";

export const onRequestDelete: PagesFunction<StaffEnv> = async ({
  request,
  env,
  params,
}) => {
  const authorization = await authorizeStaff(request, env, "post:withdraw", {
    mutation: true,
  });
  if (!authorization.ok) return authorization.response;

  const { member, db, media } = authorization;
  const id = String(params.postId);
  const post = await db
    .prepare(
      `SELECT department_key, author_clerk_user_id, image_object_key, status
       FROM social_posts WHERE id = ?`,
    )
    .bind(id)
    .first<{
      department_key: string;
      author_clerk_user_id: string;
      image_object_key: string | null;
      status: string;
    }>();
  if (!post || post.status === "archived") {
    return jsonResponse({ error: "Post not found." }, 404);
  }

  const isManager = canManageAllDepartments(member);
  const isOwnUnpublishedPost =
    post.author_clerk_user_id === member.clerk_user_id &&
    ["pending_review", "rejected"].includes(post.status);
  if (!isManager && !isOwnUnpublishedPost) {
    return jsonResponse({ error: "You cannot withdraw this post." }, 403);
  }
  if (!isManager && post.department_key !== member.department_key) {
    return jsonResponse({ error: "You cannot access this post." }, 403);
  }
  if (post.image_object_key) {
    if (!media) {
      return jsonResponse({ error: "Image storage is not configured." }, 503);
    }
    await media.delete(post.image_object_key);
  }

  await db.batch([
    db
      .prepare(
        `UPDATE social_posts
         SET status = 'archived', visibility = 'staff',
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
      )
      .bind(id),
    db
      .prepare(
        `INSERT INTO social_post_audit_log
         (id, post_id, actor_clerk_user_id, action)
         VALUES (?, ?, ?, ?)`,
      )
      .bind(
        crypto.randomUUID(),
        id,
        member.clerk_user_id,
        isManager ? "archived" : "withdrawn",
      ),
  ]);
  return jsonResponse({ id, status: "archived" }, 200);
};
