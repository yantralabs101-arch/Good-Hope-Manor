import {
  authorizeStaff,
  departmentIsAllowed,
  jsonResponse,
} from "../../../../_shared/staff";
import type { StaffEnv } from "../../../../_shared/staff";

type StoredFile = {
  object_key: string;
  original_file_name: string;
  content_type: string;
  department_key: string;
  status: string;
};

function contentDisposition(fileName: string, contentType: string): string {
  const disposition = contentType === "application/pdf" ? "attachment" : "inline";
  return `${disposition}; filename*=UTF-8''${encodeURIComponent(fileName)}`;
}

export const onRequestGet: PagesFunction<StaffEnv> = async ({
  request,
  env,
  params,
}) => {
  const authorization = await authorizeStaff(request, env, "file:read", {
    requireMedia: true,
  });
  if (!authorization.ok) return authorization.response;

  const { member, db, media } = authorization;
  const file = await db
    .prepare(
      `SELECT object_key, original_file_name, content_type, department_key, status
       FROM staff_files WHERE id = ?`,
    )
    .bind(String(params.fileId))
    .first<StoredFile>();
  if (!file || file.status === "archived") {
    return jsonResponse({ error: "File not found." }, 404);
  }
  if (!departmentIsAllowed(member, file.department_key)) {
    return jsonResponse({ error: "You cannot access this file." }, 403);
  }
  const object = await media?.get(file.object_key);
  if (!object) return jsonResponse({ error: "File not found." }, 404);

  return new Response(object.body, {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Disposition": contentDisposition(
        file.original_file_name,
        file.content_type,
      ),
      "Content-Length": String(object.size),
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Content-Type": file.content_type,
      "X-Content-Type-Options": "nosniff",
    },
  });
};
