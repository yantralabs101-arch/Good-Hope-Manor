import {
  authorizeStaff,
  canManageAllDepartments,
  departmentIsAllowed,
  jsonResponse,
} from "../../_shared/staff";
import type { StaffEnv } from "../../_shared/staff";
import { safeFileName, sanitizeUpload } from "../../_shared/file";

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const FILE_SELECT = `SELECT f.id, f.title, f.description,
  f.department_key AS departmentKey, d.label AS departmentLabel,
  f.original_file_name AS fileName, f.content_type AS contentType,
  f.size_bytes AS sizeBytes, f.visibility, f.status,
  f.created_by AS createdBy, f.created_at AS createdAt
  FROM staff_files f
  INNER JOIN staff_departments d ON d.department_key = f.department_key`;

function isMetadataInput(
  value: unknown,
): value is { title: string; description: string; visibility: "staff" | "public" } {
  if (typeof value !== "object" || value === null) return false;
  const input = value as Record<string, unknown>;
  return (
    typeof input.title === "string" &&
    input.title.trim().length > 0 &&
    input.title.length <= 120 &&
    typeof input.description === "string" &&
    input.description.length <= 1000 &&
    (input.visibility === "staff" || input.visibility === "public")
  );
}

async function readJson(request: Request): Promise<unknown | Response> {
  if (!(request.headers.get("Content-Type") ?? "").includes("application/json")) {
    return jsonResponse({ error: "Send file details as JSON." }, 415);
  }
  const length = Number(request.headers.get("Content-Length") ?? "0");
  if (length > 16_384) return jsonResponse({ error: "File details are too large." }, 413);
  try {
    return await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return jsonResponse({ error: "File details must be valid JSON." }, 400);
    }
    throw error;
  }
}

export const onRequestGet: PagesFunction<StaffEnv> = async ({
  request,
  env,
}) => {
  const authorization = await authorizeStaff(request, env, "file:read");
  if (!authorization.ok) return authorization.response;

  const { member, db } = authorization;
  const query = canManageAllDepartments(member)
    ? `${FILE_SELECT} WHERE f.status != 'archived' ORDER BY f.created_at DESC LIMIT 200`
    : `${FILE_SELECT} WHERE f.department_key = ? AND f.status != 'archived'
       ORDER BY f.created_at DESC LIMIT 200`;
  const statement = db.prepare(query);
  const { results } = canManageAllDepartments(member)
    ? await statement.all()
    : await statement.bind(member.department_key).all();
  return jsonResponse({ files: results }, 200);
};

export const onRequestPost: PagesFunction<StaffEnv> = async ({
  request,
  env,
}) => {
  const authorization = await authorizeStaff(request, env, "file:upload", {
    mutation: true,
    requireMedia: true,
  });
  if (!authorization.ok) return authorization.response;

  const declaredLength = Number(request.headers.get("Content-Length") ?? "0");
  if (declaredLength > MAX_FILE_BYTES + 32_768) {
    return jsonResponse({ error: "Files must be 10 MB or smaller." }, 413);
  }

  const form = await request.formData();
  const file = form.get("file");
  const title = form.get("title");
  const description = form.get("description");
  const departmentKey = form.get("departmentKey");
  const visibility = form.get("visibility");
  const imageConsentConfirmed = form.get("imageConsentConfirmed") === "true";
  const contentPolicyConfirmed = form.get("contentPolicyConfirmed") === "true";
  if (
    !(file instanceof File) ||
    typeof title !== "string" ||
    !title.trim() ||
    title.length > 120 ||
    typeof description !== "string" ||
    description.length > 1000 ||
    typeof departmentKey !== "string" ||
    !contentPolicyConfirmed ||
    (visibility !== "staff" && visibility !== "public")
  ) {
    return jsonResponse({ error: "Check the file details and try again." }, 400);
  }
  if (file.size === 0 || file.size > MAX_FILE_BYTES) {
    return jsonResponse({ error: "Files must be between 1 byte and 10 MB." }, 413);
  }

  const { member, db, media } = authorization;
  if (!media) {
    return jsonResponse({ error: "File storage is not configured." }, 503);
  }
  if (!departmentIsAllowed(member, departmentKey)) {
    return jsonResponse(
      { error: "You can only add files for your assigned department." },
      403,
    );
  }
  if (visibility === "public" && !canManageAllDepartments(member)) {
    return jsonResponse(
      { error: "Only an owner or manager can publish public files." },
      403,
    );
  }
  const department = await db
    .prepare("SELECT 1 FROM staff_departments WHERE department_key = ?")
    .bind(departmentKey)
    .first();
  if (!department) return jsonResponse({ error: "Choose a valid department." }, 400);

  let sanitized;
  try {
    sanitized = sanitizeUpload(new Uint8Array(await file.arrayBuffer()));
  } catch (error) {
    if (error instanceof Error) {
      return jsonResponse({ error: error.message }, 415);
    }
    throw error;
  }
  if (
    sanitized.contentType.startsWith("image/") &&
    !imageConsentConfirmed
  ) {
    return jsonResponse(
      {
        error:
          "Confirm that the image is approved for staff use and any required photo releases are in place.",
      },
      400,
    );
  }

  if (
    visibility === "public" &&
    sanitized.contentType === "application/pdf"
  ) {
    return jsonResponse(
      {
        error:
          "Public PDF publishing is unavailable until PDF metadata sanitizing is added. Save it as staff-only.",
      },
      422,
    );
  }

  const id = crypto.randomUUID();
  const storedName = safeFileName(file.name);
  const objectKey = `staff/${departmentKey}/${id}/${storedName}`;
  const status = visibility === "public" ? "published" : "draft";
  await media.put(objectKey, sanitized.bytes, {
    httpMetadata: {
      contentType: sanitized.contentType,
      cacheControl: "private, no-store",
    },
    customMetadata: { fileId: id },
  });

  try {
    await db.batch([
      db
        .prepare(
          `INSERT INTO staff_files
           (id, title, description, department_key, object_key,
            original_file_name, content_type, image_consent_confirmed,
            content_policy_confirmed, size_bytes, visibility,
            status, created_by, updated_by)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          id,
          title.trim(),
          description.trim(),
          departmentKey,
          objectKey,
          storedName,
          sanitized.contentType,
          sanitized.contentType.startsWith("image/")
            ? Number(imageConsentConfirmed)
            : 0,
          Number(contentPolicyConfirmed),
          sanitized.bytes.byteLength,
          visibility,
          status,
          member.clerk_user_id,
          member.clerk_user_id,
        ),
      db
        .prepare(
          `INSERT INTO staff_audit_log
           (id, actor_clerk_user_id, action, entity_type, entity_id)
           VALUES (?, ?, 'uploaded', 'staff_file', ?)`,
        )
        .bind(crypto.randomUUID(), member.clerk_user_id, id),
    ]);
  } catch (error) {
    await media.delete(objectKey);
    throw error;
  }

  return jsonResponse({ id, status }, 201);
};

export const onRequestPatch: PagesFunction<StaffEnv> = async ({
  request,
  env,
  params,
}) => {
  const authorization = await authorizeStaff(request, env, "file:edit", {
    mutation: true,
  });
  if (!authorization.ok) return authorization.response;
  const input = await readJson(request);
  if (input instanceof Response) return input;
  if (!isMetadataInput(input)) {
    return jsonResponse({ error: "Check the file details and try again." }, 400);
  }

  const { member, db } = authorization;
  const id = String(params.fileId);
  const existing = await db
    .prepare(
      `SELECT department_key, status, created_by, content_type
       FROM staff_files WHERE id = ?`,
    )
    .bind(id)
    .first<{
      department_key: string;
      status: string;
      created_by: string;
      content_type: string;
    }>();
  if (!existing) return jsonResponse({ error: "File not found." }, 404);
  if (
    !departmentIsAllowed(member, existing.department_key) ||
    (!canManageAllDepartments(member) &&
      (existing.created_by !== member.clerk_user_id ||
        existing.status !== "draft"))
  ) {
    return jsonResponse({ error: "You cannot edit this file." }, 403);
  }
  if (input.visibility === "public" && !canManageAllDepartments(member)) {
    return jsonResponse(
      { error: "Only an owner or manager can publish public files." },
      403,
    );
  }
  if (
    input.visibility === "public" &&
    existing.content_type === "application/pdf"
  ) {
    return jsonResponse(
      {
        error:
          "Public PDF publishing is unavailable until PDF metadata sanitizing is added.",
      },
      422,
    );
  }

  const status = input.visibility === "public" ? "published" : "draft";
  await db.batch([
    db
      .prepare(
        `UPDATE staff_files
         SET title = ?, description = ?, visibility = ?, status = ?,
             updated_by = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
      )
      .bind(
        input.title.trim(),
        input.description.trim(),
        input.visibility,
        status,
        member.clerk_user_id,
        id,
      ),
    db
      .prepare(
        `INSERT INTO staff_audit_log
         (id, actor_clerk_user_id, action, entity_type, entity_id)
         VALUES (?, ?, 'updated', 'staff_file', ?)`,
      )
      .bind(crypto.randomUUID(), member.clerk_user_id, id),
  ]);
  return jsonResponse({ id, status }, 200);
};

export const onRequestDelete: PagesFunction<StaffEnv> = async ({
  request,
  env,
  params,
}) => {
  const authorization = await authorizeStaff(request, env, "file:publish", {
    mutation: true,
    requireMedia: true,
  });
  if (!authorization.ok) return authorization.response;
  const { member, db, media } = authorization;
  if (!media) {
    return jsonResponse({ error: "File storage is not configured." }, 503);
  }
  const id = String(params.fileId);
  const existing = await db
    .prepare("SELECT department_key, object_key FROM staff_files WHERE id = ?")
    .bind(id)
    .first<{ department_key: string; object_key: string }>();
  if (!existing) return jsonResponse({ error: "File not found." }, 404);
  if (!departmentIsAllowed(member, existing.department_key)) {
    return jsonResponse({ error: "You cannot archive this file." }, 403);
  }
  await media.delete(existing.object_key);
  await db.batch([
    db
      .prepare(
        `UPDATE staff_files
         SET status = 'archived', updated_by = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
      )
      .bind(member.clerk_user_id, id),
    db
      .prepare(
        `INSERT INTO staff_audit_log
         (id, actor_clerk_user_id, action, entity_type, entity_id)
         VALUES (?, ?, 'archived', 'staff_file', ?)`,
      )
      .bind(crypto.randomUUID(), member.clerk_user_id, id),
  ]);
  return jsonResponse({ id, status: "archived" }, 200);
};
