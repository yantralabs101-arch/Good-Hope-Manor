import {
  authorizeStaff,
  canManageAllDepartments,
  departmentIsAllowed,
  jsonResponse,
} from "../../_shared/staff";
import type { StaffEnv } from "../../_shared/staff";

type CalendarInput = {
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
  departmentKey: string;
  visibility: "staff" | "public";
  groupScopeConfirmed: boolean;
};

function isCanonicalTimestamp(value: string): boolean {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString() === value;
}

const calendarSelect = `SELECT e.id, e.title, e.description, e.starts_at AS startsAt,
  e.ends_at AS endsAt, e.department_key AS departmentKey,
  d.label AS departmentLabel, e.visibility, e.status,
  e.created_by AS createdBy, e.updated_at AS updatedAt
  FROM calendar_events e
  INNER JOIN staff_departments d ON d.department_key = e.department_key`;

function isCalendarInput(value: unknown): value is CalendarInput {
  if (typeof value !== "object" || value === null) return false;
  const event = value as Record<string, unknown>;
  return (
    typeof event.title === "string" &&
    event.title.trim().length > 0 &&
    event.title.length <= 120 &&
    typeof event.description === "string" &&
    event.description.length <= 1000 &&
    typeof event.startsAt === "string" &&
    isCanonicalTimestamp(event.startsAt) &&
    typeof event.endsAt === "string" &&
    isCanonicalTimestamp(event.endsAt) &&
    Date.parse(event.endsAt) > Date.parse(event.startsAt) &&
    typeof event.departmentKey === "string" &&
    typeof event.groupScopeConfirmed === "boolean" &&
    (event.visibility === "staff" || event.visibility === "public")
  );
}

async function readInput(request: Request): Promise<unknown | Response> {
  const contentType = request.headers.get("Content-Type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return jsonResponse({ error: "Send calendar data as JSON." }, 415);
  }
  const length = Number(request.headers.get("Content-Length") ?? "0");
  if (length > 16_384) {
    return jsonResponse({ error: "The calendar entry is too large." }, 413);
  }
  try {
    return await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return jsonResponse({ error: "Calendar data must be valid JSON." }, 400);
    }
    throw error;
  }
}

export const onRequestGet: PagesFunction<StaffEnv> = async ({
  request,
  env,
}) => {
  const authorization = await authorizeStaff(request, env, "calendar:read");
  if (!authorization.ok) return authorization.response;

  const { member, db } = authorization;
  const url = new URL(request.url);
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");
  if (
    (from === null) !== (to === null) ||
    (from !== null &&
      to !== null &&
      (!isCanonicalTimestamp(from) ||
        !isCanonicalTimestamp(to) ||
        Date.parse(from) >= Date.parse(to)))
  ) {
    return jsonResponse(
      { error: "Choose a valid calendar date range." },
      400,
    );
  }

  const isManager = canManageAllDepartments(member);
  const conditions = ["e.status != 'archived'"];
  const bindings: (string | null)[] = [];
  if (!isManager) {
    conditions.push("e.department_key = ?");
    bindings.push(member.department_key);
  }
  if (from !== null && to !== null) {
    conditions.push("e.starts_at >= ? AND e.starts_at < ?");
    bindings.push(from, to);
  }
  const query = `${calendarSelect} WHERE ${conditions.join(" AND ")}
    ORDER BY e.starts_at LIMIT 500`;
  const statement = db.prepare(query);
  const { results } = bindings.length
    ? await statement.bind(...bindings).all()
    : await statement.all();

  return jsonResponse({ events: results }, 200);
};

export const onRequestPost: PagesFunction<StaffEnv> = async ({
  request,
  env,
}) => {
  const authorization = await authorizeStaff(request, env, "calendar:create", {
    mutation: true,
  });
  if (!authorization.ok) return authorization.response;

  const input = await readInput(request);
  if (input instanceof Response) return input;
  if (!isCalendarInput(input)) {
    return jsonResponse({ error: "Check the calendar fields and try again." }, 400);
  }

  const { member, db } = authorization;
  if (!departmentIsAllowed(member, input.departmentKey)) {
    return jsonResponse(
      { error: "You can only add entries for your assigned department." },
      403,
    );
  }
  if (input.visibility === "public" && !canManageAllDepartments(member)) {
    return jsonResponse(
      { error: "Only an owner or manager can publish public calendar entries." },
      403,
    );
  }
  if (
    ["medical", "personal_care"].includes(input.departmentKey) &&
    !input.groupScopeConfirmed
  ) {
    return jsonResponse(
      {
        error:
          "Confirm this is group information and contains no individual resident health or care details.",
      },
      400,
    );
  }
  const department = await db
    .prepare("SELECT 1 FROM staff_departments WHERE department_key = ?")
    .bind(input.departmentKey)
    .first();
  if (!department) {
    return jsonResponse({ error: "Choose a valid department." }, 400);
  }

  const id = crypto.randomUUID();
  const status = input.visibility === "public" ? "published" : "draft";
  await db.batch([
    db
      .prepare(
        `INSERT INTO calendar_events
         (id, title, description, starts_at, ends_at, department_key,
          visibility, status, group_scope_confirmed, created_by, updated_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        id,
        input.title.trim(),
        input.description.trim(),
        input.startsAt,
        input.endsAt,
        input.departmentKey,
        input.visibility,
        status,
        Number(input.groupScopeConfirmed),
        member.clerk_user_id,
        member.clerk_user_id,
      ),
    db
      .prepare(
        `INSERT INTO staff_audit_log
         (id, actor_clerk_user_id, action, entity_type, entity_id)
         VALUES (?, ?, 'created', 'calendar_event', ?)`,
      )
      .bind(crypto.randomUUID(), member.clerk_user_id, id),
  ]);

  return jsonResponse({ id, status }, 201);
};

export const onRequestPatch: PagesFunction<StaffEnv> = async ({
  request,
  env,
  params,
}) => {
  const authorization = await authorizeStaff(request, env, "calendar:edit", {
    mutation: true,
  });
  if (!authorization.ok) return authorization.response;
  const input = await readInput(request);
  if (input instanceof Response) return input;
  if (!isCalendarInput(input)) {
    return jsonResponse({ error: "Check the calendar fields and try again." }, 400);
  }

  const { member, db } = authorization;
  const id = String(params.eventId);
  const existing = await db
    .prepare(
      `SELECT department_key, status, created_by FROM calendar_events WHERE id = ?`,
    )
    .bind(id)
    .first<{ department_key: string; status: string; created_by: string }>();
  if (!existing) return jsonResponse({ error: "Calendar entry not found." }, 404);
  if (
    !departmentIsAllowed(member, existing.department_key) ||
    (!canManageAllDepartments(member) &&
      (existing.created_by !== member.clerk_user_id ||
        existing.status !== "draft"))
  ) {
    return jsonResponse(
      { error: "You cannot edit this calendar entry." },
      403,
    );
  }
  if (!departmentIsAllowed(member, input.departmentKey)) {
    return jsonResponse(
      { error: "You can only add entries for your assigned department." },
      403,
    );
  }
  if (input.visibility === "public" && !canManageAllDepartments(member)) {
    return jsonResponse(
      { error: "Only an owner or manager can publish public calendar entries." },
      403,
    );
  }
  if (
    ["medical", "personal_care"].includes(input.departmentKey) &&
    !input.groupScopeConfirmed
  ) {
    return jsonResponse(
      {
        error:
          "Confirm this is group information and contains no individual resident health or care details.",
      },
      400,
    );
  }
  const department = await db
    .prepare("SELECT 1 FROM staff_departments WHERE department_key = ?")
    .bind(input.departmentKey)
    .first();
  if (!department) {
    return jsonResponse({ error: "Choose a valid department." }, 400);
  }

  const status = input.visibility === "public" ? "published" : "draft";
  await db.batch([
    db
      .prepare(
        `UPDATE calendar_events
         SET title = ?, description = ?, starts_at = ?, ends_at = ?,
             department_key = ?, visibility = ?, status = ?, updated_by = ?,
             group_scope_confirmed = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
      )
      .bind(
        input.title.trim(),
        input.description.trim(),
        input.startsAt,
        input.endsAt,
        input.departmentKey,
        input.visibility,
        status,
        member.clerk_user_id,
        Number(input.groupScopeConfirmed),
        id,
      ),
    db
      .prepare(
        `INSERT INTO staff_audit_log
         (id, actor_clerk_user_id, action, entity_type, entity_id)
         VALUES (?, ?, 'updated', 'calendar_event', ?)`,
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
  const authorization = await authorizeStaff(request, env, "calendar:publish", {
    mutation: true,
  });
  if (!authorization.ok) return authorization.response;
  const { member, db } = authorization;
  const id = String(params.eventId);
  const existing = await db
    .prepare("SELECT department_key FROM calendar_events WHERE id = ?")
    .bind(id)
    .first<{ department_key: string }>();
  if (!existing) return jsonResponse({ error: "Calendar entry not found." }, 404);
  if (!departmentIsAllowed(member, existing.department_key)) {
    return jsonResponse({ error: "You cannot archive this entry." }, 403);
  }
  await db.batch([
    db
      .prepare(
        `UPDATE calendar_events
         SET status = 'archived', updated_by = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
      )
      .bind(member.clerk_user_id, id),
    db
      .prepare(
        `INSERT INTO staff_audit_log
         (id, actor_clerk_user_id, action, entity_type, entity_id)
         VALUES (?, ?, 'archived', 'calendar_event', ?)`,
      )
      .bind(crypto.randomUUID(), member.clerk_user_id, id),
  ]);
  return jsonResponse({ id, status: "archived" }, 200);
};
