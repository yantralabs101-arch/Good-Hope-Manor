import { authorizeStaff, jsonResponse } from "../../_shared/staff";
import type { StaffEnv } from "../../_shared/staff";

export const onRequestGet: PagesFunction<StaffEnv> = async ({
  request,
  env,
}) => {
  const authorization = await authorizeStaff(request, env, "portal:access");
  if (!authorization.ok) return authorization.response;

  const { member } = authorization;
  return jsonResponse(
    {
      role: member.role_key,
      roleLabel: member.role_label,
      departmentKey: member.department_key,
      departmentLabel: member.department_label,
      permissions: member.permissions,
    },
    200,
  );
};
