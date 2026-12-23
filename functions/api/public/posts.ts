import type { StaffEnv } from "../../_shared/staff";
import { jsonResponse } from "../../_shared/staff";

export const onRequestGet: PagesFunction<StaffEnv> = async ({ env }) => {
  if (!env.DB) {
    return jsonResponse({ error: "Community updates are unavailable." }, 503);
  }

  const { results } = await env.DB
    .prepare(
      `SELECT id, body, image_alt_text AS imageAltText,
              image_object_key AS imageObjectKey,
              strftime('%Y-%m-%dT%H:%M:%SZ', created_at) AS createdAt
       FROM social_posts
       WHERE visibility = 'public' AND status = 'published'
       ORDER BY created_at DESC
       LIMIT 50`,
    )
    .all<{ id: string; imageObjectKey: string | null }>();

  return jsonResponse({
    posts: results.map((post) => ({
      ...post,
      imageUrl: post.imageObjectKey
        ? `/api/public/posts/${encodeURIComponent(post.id)}/image`
        : null,
      imageObjectKey: undefined,
    })),
  }, 200);
};
