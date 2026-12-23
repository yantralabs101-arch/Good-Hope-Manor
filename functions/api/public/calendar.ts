import type { StaffEnv } from "../../_shared/staff";
import { jsonResponse } from "../../_shared/staff";

export const onRequestGet: PagesFunction<StaffEnv> = async ({ env }) => {
  if (!env.DB) {
    return jsonResponse({ error: "Public calendar is unavailable." }, 503);
  }

  const { results } = await env.DB
    .prepare(
      `SELECT e.id, e.title, e.description, e.starts_at AS startsAt,
              e.ends_at AS endsAt, e.department_key AS departmentKey,
              d.label AS departmentLabel
       FROM calendar_events e
       INNER JOIN staff_departments d ON d.department_key = e.department_key
       WHERE e.visibility = 'public' AND e.status = 'published'
         AND e.ends_at >= ?
       ORDER BY e.starts_at
       LIMIT 100`,
    )
    .bind(new Date().toISOString())
    .all();

  return jsonResponse({ events: results }, 200);
};
