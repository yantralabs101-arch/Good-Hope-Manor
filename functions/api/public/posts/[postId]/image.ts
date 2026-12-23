import type { StaffEnv } from "../../../../_shared/staff";
import { jsonResponse } from "../../../../_shared/staff";

type PublicPostImage = {
  image_object_key: string;
  image_content_type: string;
};

export const onRequestGet: PagesFunction<StaffEnv> = async ({
  env,
  params,
}) => {
  if (!env.DB || !env.MEDIA) {
    return jsonResponse({ error: "Published post image is unavailable." }, 503);
  }

  const post = await env.DB
    .prepare(
      `SELECT image_object_key, image_content_type
       FROM social_posts
       WHERE id = ? AND visibility = 'public' AND status = 'published'`,
    )
    .bind(String(params.postId))
    .first<PublicPostImage>();
  if (!post) return jsonResponse({ error: "Post image not found." }, 404);

  const object = await env.MEDIA.get(post.image_object_key);
  if (!object) return jsonResponse({ error: "Post image not found." }, 404);

  return new Response(object.body, {
    headers: {
      "Cache-Control": "no-store",
      "Content-Length": String(object.size),
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Content-Type": post.image_content_type,
      "X-Content-Type-Options": "nosniff",
    },
  });
};
