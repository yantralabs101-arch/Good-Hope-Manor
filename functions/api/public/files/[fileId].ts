import type { StaffEnv } from "../../../_shared/staff";
import { jsonResponse } from "../../../_shared/staff";

type PublicFile = {
  object_key: string;
  original_file_name: string;
  content_type: string;
};

export const onRequestGet: PagesFunction<StaffEnv> = async ({
  env,
  params,
}) => {
  if (!env.DB || !env.MEDIA) {
    return jsonResponse({ error: "Published file is unavailable." }, 503);
  }

  const file = await env.DB
    .prepare(
      `SELECT object_key, original_file_name, content_type
       FROM staff_files
       WHERE id = ? AND visibility = 'public' AND status = 'published'`,
    )
    .bind(String(params.fileId))
    .first<PublicFile>();
  if (!file) return jsonResponse({ error: "File not found." }, 404);

  const object = await env.MEDIA.get(file.object_key);
  if (!object) return jsonResponse({ error: "File not found." }, 404);
  const disposition =
    file.content_type === "application/pdf" ? "attachment" : "inline";

  return new Response(object.body, {
    headers: {
      "Cache-Control": "no-store",
      "Content-Disposition": `${disposition}; filename*=UTF-8''${encodeURIComponent(file.original_file_name)}`,
      "Content-Length": String(object.size),
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Content-Type": file.content_type,
      "X-Content-Type-Options": "nosniff",
    },
  });
};
