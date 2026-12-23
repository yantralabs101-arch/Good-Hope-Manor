import {
  authorizeStaff,
  canManageAllDepartments,
  departmentIsAllowed,
  jsonResponse,
} from "../../_shared/staff";
import type { StaffEnv } from "../../_shared/staff";
import { safeFileName, sanitizeUpload } from "../../_shared/file";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const POST_SELECT = `SELECT p.id, p.department_key AS departmentKey,
  d.label AS departmentLabel, p.author_clerk_user_id AS authorId,
  p.body, p.image_alt_text AS imageAltText, p.image_object_key AS imageObjectKey,
  p.status, p.visibility,
  strftime('%Y-%m-%dT%H:%M:%SZ', p.created_at) AS createdAt
  FROM social_posts p
  INNER JOIN staff_departments d ON d.department_key = p.department_key`;

export const onRequestGet: PagesFunction<StaffEnv> = async ({
  request,
  env,
}) => {
  const authorization = await authorizeStaff(request, env, "post:read");
  if (!authorization.ok) return authorization.response;

  const { member, db } = authorization;
  const query = canManageAllDepartments(member)
    ? `${POST_SELECT}
       WHERE p.status != 'archived'
       ORDER BY p.created_at DESC LIMIT 200`
    : `${POST_SELECT}
       WHERE p.department_key = ?
         AND (p.status = 'published'
           OR (p.author_clerk_user_id = ?
             AND p.status IN ('pending_review', 'rejected')))
       ORDER BY p.created_at DESC LIMIT 200`;
  const statement = db.prepare(query);
  const { results } = canManageAllDepartments(member)
    ? await statement.all()
    : await statement.bind(member.department_key, member.clerk_user_id).all();

  return jsonResponse({
    posts: results.map((post) => ({
      ...post,
      imageUrl: post.imageObjectKey
        ? `/api/staff/posts/${encodeURIComponent(String(post.id))}/image`
        : null,
      imageObjectKey: undefined,
    })),
  }, 200);
};

export const onRequestPost: PagesFunction<StaffEnv> = async ({
  request,
  env,
}) => {
  const authorization = await authorizeStaff(request, env, "post:create", {
    mutation: true,
  });
  if (!authorization.ok) return authorization.response;

  const declaredLength = Number(request.headers.get("Content-Length") ?? "0");
  if (declaredLength > MAX_IMAGE_BYTES + 32_768) {
    return jsonResponse({ error: "Post images must be 10 MB or smaller." }, 413);
  }
  if (!(request.headers.get("Content-Type") ?? "").includes("multipart/form-data")) {
    return jsonResponse({ error: "Send post details as a form." }, 415);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch (error) {
    if (error instanceof TypeError) {
      return jsonResponse({ error: "The post form is invalid." }, 400);
    }
    throw error;
  }

  const body = form.get("body");
  const departmentKey = form.get("departmentKey");
  const contentPolicyConfirmed = form.get("contentPolicyConfirmed") === "true";
  const imageConsentConfirmed = form.get("imageConsentConfirmed") === "true";
  const imageAltText = form.get("imageAltText");
  const requestedVisibility = form.get("visibility");
  const fileValue = form.get("image");
  const imageFile = fileValue instanceof File ? fileValue : null;
  if (
    typeof body !== "string" ||
    !body.trim() ||
    body.length > 2000 ||
    typeof departmentKey !== "string" ||
    !contentPolicyConfirmed ||
    (imageFile !== null && (
      imageFile.size === 0 ||
      imageFile.size > MAX_IMAGE_BYTES ||
      typeof imageAltText !== "string" ||
      !imageAltText.trim() ||
      imageAltText.length > 200 ||
      !imageConsentConfirmed
    )) ||
    (imageFile === null && fileValue !== null)
  ) {
    return jsonResponse({ error: "Check the post details and safety confirmations." }, 400);
  }

  const { member, db, media } = authorization;
  const isManager = canManageAllDepartments(member);
  if (!departmentIsAllowed(member, departmentKey)) {
    return jsonResponse(
      { error: "You can only post to your assigned department." },
      403,
    );
  }
  if (
    (isManager &&
      requestedVisibility !== "public" &&
      requestedVisibility !== "staff") ||
    (!isManager && requestedVisibility !== "staff")
  ) {
    return jsonResponse({ error: "Choose an allowed post audience." }, 403);
  }
  const department = await db
    .prepare("SELECT 1 FROM staff_departments WHERE department_key = ?")
    .bind(departmentKey)
    .first();
  if (!department) return jsonResponse({ error: "Choose a valid department." }, 400);

  let sanitizedImage:
    | { bytes: Uint8Array; contentType: "image/jpeg" | "image/png" | "image/webp" }
    | null = null;
  let safeImageAltText: string | null = null;
  if (imageFile) {
    if (!media) {
      return jsonResponse({ error: "Image storage is not configured." }, 503);
    }
    if (!imageConsentConfirmed) {
      return jsonResponse(
        { error: "Confirm the image is approved for staff use and any required photo release is in place." },
        400,
      );
    }
    try {
      const sanitized = sanitizeUpload(
        new Uint8Array(await imageFile.arrayBuffer()),
      );
      if (
        sanitized.contentType !== "image/jpeg" &&
        sanitized.contentType !== "image/png" &&
        sanitized.contentType !== "image/webp"
      ) {
        return jsonResponse({ error: "Choose a JPEG, PNG, or WebP image." }, 415);
      }
      sanitizedImage = {
        bytes: sanitized.bytes,
        contentType: sanitized.contentType,
      };
      if (typeof imageAltText !== "string") {
        return jsonResponse({ error: "Add alternative text for the image." }, 400);
      }
      safeImageAltText = imageAltText.trim();
    } catch (error) {
      if (error instanceof Error) {
        return jsonResponse({ error: error.message }, 415);
      }
      throw error;
    }
  }

  const id = crypto.randomUUID();
  const imageObjectKey = sanitizedImage && imageFile
    ? `posts/${departmentKey}/${id}/${safeFileName(imageFile.name)}`
    : null;
  const visibility = requestedVisibility === "public" ? "public" : "staff";
  const status = isManager ? "published" : "pending_review";
  if (sanitizedImage && imageObjectKey) {
    if (!media) {
      return jsonResponse({ error: "Image storage is not configured." }, 503);
    }
    await media.put(imageObjectKey, sanitizedImage.bytes, {
      httpMetadata: {
        contentType: sanitizedImage.contentType,
        cacheControl: "private, no-store",
      },
      customMetadata: { postId: id },
    });
  }

  try {
    await db.batch([
      db
        .prepare(
          `INSERT INTO social_posts
           (id, department_key, author_clerk_user_id, body,
            image_object_key, image_content_type, image_size_bytes,
            image_alt_text, content_policy_confirmed,
            image_consent_confirmed, visibility, status, reviewed_by, reviewed_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?)`,
        )
        .bind(
          id,
          departmentKey,
          member.clerk_user_id,
          body.trim(),
          imageObjectKey,
          sanitizedImage?.contentType ?? null,
          sanitizedImage?.bytes.byteLength ?? null,
          safeImageAltText,
          sanitizedImage ? 1 : 0,
          visibility,
          status,
          isManager ? member.clerk_user_id : null,
          isManager ? new Date().toISOString() : null,
        ),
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
          isManager ? "published" : "submitted",
        ),
    ]);
  } catch (error) {
    if (imageObjectKey && media) await media.delete(imageObjectKey);
    throw error;
  }

  return jsonResponse({ id, status, visibility }, 201);
};
