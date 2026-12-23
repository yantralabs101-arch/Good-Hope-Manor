import { verifyToken } from "@clerk/backend";
import { TokenVerificationError } from "@clerk/backend/errors";

export type StaffEnv = {
  CLERK_SECRET_KEY?: string;
  CLERK_AUTHORIZED_PARTIES?: string;
  DB?: D1Database;
  MEDIA?: R2Bucket;
};

export type StaffMember = {
  clerk_user_id: string;
  role_key: string;
  role_label: string;
  department_key: string | null;
  department_label: string | null;
  permissions: string[];
};

export type AuthorizationResult =
  | { ok: true; member: StaffMember; db: D1Database; media?: R2Bucket }
  | { ok: false; response: Response };

export function jsonResponse(
  body: Record<string, unknown>,
  status: number,
): Response {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function authorizeStaff(
  request: Request,
  env: StaffEnv,
  requiredPermission: string,
  options: { mutation?: boolean; requireMedia?: boolean } = {},
): Promise<AuthorizationResult> {
  const authorizedParties = env.CLERK_AUTHORIZED_PARTIES
    ?.split(",")
    .map((party) => party.trim())
    .filter(Boolean);
  if (
    !env.CLERK_SECRET_KEY ||
    !env.DB ||
    !authorizedParties?.length ||
    (options.requireMedia && !env.MEDIA)
  ) {
    return {
      ok: false,
      response: jsonResponse({ error: "Staff access is not configured." }, 503),
    };
  }

  if (options.mutation) {
    const origin = request.headers.get("Origin");
    if (!origin || origin !== new URL(request.url).origin) {
      return {
        ok: false,
        response: jsonResponse({ error: "Request origin is not allowed." }, 403),
      };
    }
  }

  const token = request.headers
    .get("Authorization")
    ?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (!token) {
    return {
      ok: false,
      response: jsonResponse({ error: "Sign in is required." }, 401),
    };
  }

  let claims;
  try {
    claims = await verifyToken(token, {
      secretKey: env.CLERK_SECRET_KEY,
      authorizedParties,
    });
  } catch (error) {
    if (error instanceof TokenVerificationError) {
      return {
        ok: false,
        response: jsonResponse(
          { error: "Your session could not be verified." },
          401,
        ),
      };
    }
    throw error;
  }

  if (typeof claims.sub !== "string" || claims.sub.length === 0) {
    return {
      ok: false,
      response: jsonResponse(
        { error: "Your session could not be verified." },
        401,
      ),
    };
  }

  const memberRow = await env.DB
    .prepare(
      `SELECT m.clerk_user_id, m.role_key, r.label AS role_label,
              m.department_key, d.label AS department_label, m.status
       FROM staff_members m
       INNER JOIN staff_roles r ON r.role_key = m.role_key
       LEFT JOIN staff_departments d ON d.department_key = m.department_key
       WHERE m.clerk_user_id = ?
       LIMIT 1`,
    )
    .bind(claims.sub)
    .first<
      Omit<StaffMember, "permissions"> & { status: "active" | "disabled" }
    >();

  if (
    !memberRow ||
    memberRow.status !== "active" ||
    (memberRow.role_key === "staff" && !memberRow.department_key)
  ) {
    return {
      ok: false,
      response: jsonResponse(
        { error: "This account is not approved for staff access." },
        403,
      ),
    };
  }

  const { results } = await env.DB
    .prepare(
      `SELECT p.permission_key
       FROM staff_role_permissions rp
       INNER JOIN staff_permissions p ON p.permission_key = rp.permission_key
       WHERE rp.role_key = ?
       ORDER BY p.permission_key`,
    )
    .bind(memberRow.role_key)
    .all<{ permission_key: string }>();

  const permissions = results.map(({ permission_key }) => permission_key);
  if (
    !permissions.includes("portal:access") ||
    !permissions.includes(requiredPermission)
  ) {
    return {
      ok: false,
      response: jsonResponse(
        { error: "Your account does not have permission for this action." },
        403,
      ),
    };
  }

  return {
    ok: true,
    member: { ...memberRow, permissions },
    db: env.DB,
    media: env.MEDIA,
  };
}

export function canManageAllDepartments(member: StaffMember): boolean {
  return member.role_key === "owner" || member.role_key === "manager";
}

export function departmentIsAllowed(
  member: StaffMember,
  departmentKey: string,
): boolean {
  return (
    canManageAllDepartments(member) ||
    member.department_key === departmentKey
  );
}

export async function writeAuditEntry(
  db: D1Database,
  actorId: string,
  action: string,
  entityType: "calendar_event" | "staff_file",
  entityId: string,
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO staff_audit_log
       (id, actor_clerk_user_id, action, entity_type, entity_id)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .bind(crypto.randomUUID(), actorId, action, entityType, entityId)
    .run();
}
