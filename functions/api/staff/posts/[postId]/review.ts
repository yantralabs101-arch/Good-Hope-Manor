import {
  authorizeStaff,
  jsonResponse,
} from "../../../../_shared/staff";
import type { StaffEnv } from "../../../../_shared/staff";

type ReviewInput =
  | { decision: "approve"; visibility: "staff" | "public" }
  | { decision: "reject" };

function isReviewInput(value: unknown): value is ReviewInput {
  if (typeof value !== "object" || value === null) return false;
  const input = value as Record<string, unknown>;
  return (
    (input.decision === "approve" &&
      (input.visibility === "staff" || input.visibility === "public")) ||
    input.decision === "reject"
  );
}

export const onRequestPost: PagesFunction<StaffEnv> = async ({
  request,
  env,
  params,
}) => {
  const authorization = await authorizeStaff(request, env, "post:review", {
    mutation: true,
  });
  if (!authorization.ok) return authorization.response;

  if (!(request.headers.get("Content-Type") ?? "").toLowerCase().includes("application/json")) {
    return jsonResponse({ error: "Send the review decision as JSON." }, 415);
  }
  const length = Number(request.headers.get("Content-Length") ?? "0");
  if (length > 4096) return jsonResponse({ error: "The review request is too large." }, 413);

  let input: unknown;
  try {
    input = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return jsonResponse({ error: "The review request must be valid JSON." }, 400);
    }
    throw error;
  }
  if (!isReviewInput(input)) {
    return jsonResponse({ error: "Choose a valid review decision." }, 400);
  }

  const { member, db } = authorization;
  const id = String(params.postId);
  const post = await db
    .prepare("SELECT status FROM social_posts WHERE id = ?")
    .bind(id)
    .first<{ status: string }>();
  if (!post) return jsonResponse({ error: "Post not found." }, 404);
  if (post.status !== "pending_review") {
    return jsonResponse({ error: "Only posts awaiting review can be approved or rejected." }, 409);
  }

  const approved = input.decision === "approve";
  const status = approved ? "published" : "rejected";
  const visibility =
    input.decision === "approve" ? input.visibility : "staff";
  await db.batch([
    db
      .prepare(
        `UPDATE social_posts
         SET status = ?, visibility = ?, reviewed_by = ?,
             reviewed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
      )
      .bind(status, visibility, member.clerk_user_id, id),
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
        approved ? "published" : "rejected",
      ),
  ]);

  return jsonResponse({ id, status, visibility }, 200);
};
