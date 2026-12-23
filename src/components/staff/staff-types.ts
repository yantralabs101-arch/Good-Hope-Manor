export type StaffMembership = {
  role: string;
  roleLabel: string;
  departmentKey: string | null;
  departmentLabel: string | null;
  permissions: string[];
};

export type CalendarEvent = {
  id: string;
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
  departmentKey: string;
  departmentLabel: string;
  visibility: "staff" | "public";
  status: "draft" | "published" | "archived";
  createdBy: string;
  updatedAt: string;
};

export type StaffFile = {
  id: string;
  title: string;
  description: string;
  departmentKey: string;
  departmentLabel: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  visibility: "staff" | "public";
  status: "draft" | "published";
  createdBy: string;
  createdAt: string;
};

export type StaffPost = {
  id: string;
  departmentKey: string;
  departmentLabel: string;
  authorId: string;
  body: string;
  imageAltText: string | null;
  imageUrl: string | null;
  status: "pending_review" | "published" | "rejected";
  visibility: "staff" | "public";
  createdAt: string;
};

export type StaffPostDraft = {
  body: string;
  departmentKey: string;
  visibility: "staff" | "public";
  image: File | null;
  imageAltText: string;
  contentPolicyConfirmed: boolean;
  imageConsentConfirmed: boolean;
};

export type PostReviewDecision =
  | { decision: "approve"; visibility: "staff" | "public" }
  | { decision: "reject" };

export const DEPARTMENTS = [
  { key: "activities", label: "Activities" },
  { key: "kitchen", label: "Kitchen" },
  { key: "housekeeping", label: "Housekeeping" },
  { key: "admin", label: "Administration" },
  { key: "medical", label: "Medical" },
  { key: "personal_care", label: "Personal care" },
] as const;

export function isStaffMembership(value: unknown): value is StaffMembership {
  if (typeof value !== "object" || value === null) return false;
  const member = value as Record<string, unknown>;
  return (
    typeof member.role === "string" &&
    typeof member.roleLabel === "string" &&
    (typeof member.departmentKey === "string" || member.departmentKey === null) &&
    (typeof member.departmentLabel === "string" ||
      member.departmentLabel === null) &&
    Array.isArray(member.permissions) &&
    member.permissions.every((permission) => typeof permission === "string")
  );
}

export function isCalendarEvent(value: unknown): value is CalendarEvent {
  if (typeof value !== "object" || value === null) return false;
  const event = value as Record<string, unknown>;
  return (
    typeof event.id === "string" &&
    typeof event.title === "string" &&
    typeof event.description === "string" &&
    typeof event.startsAt === "string" &&
    typeof event.endsAt === "string" &&
    typeof event.departmentKey === "string" &&
    typeof event.departmentLabel === "string" &&
    (event.visibility === "staff" || event.visibility === "public") &&
    (event.status === "draft" ||
      event.status === "published" ||
      event.status === "archived") &&
    typeof event.createdBy === "string" &&
    typeof event.updatedAt === "string"
  );
}

export function isStaffFile(value: unknown): value is StaffFile {
  if (typeof value !== "object" || value === null) return false;
  const file = value as Record<string, unknown>;
  return (
    typeof file.id === "string" &&
    typeof file.title === "string" &&
    typeof file.description === "string" &&
    typeof file.departmentKey === "string" &&
    typeof file.departmentLabel === "string" &&
    typeof file.fileName === "string" &&
    typeof file.contentType === "string" &&
    typeof file.sizeBytes === "number" &&
    (file.visibility === "staff" || file.visibility === "public") &&
    (file.status === "draft" || file.status === "published") &&
    typeof file.createdBy === "string" &&
    typeof file.createdAt === "string"
  );
}

export function isStaffPost(value: unknown): value is StaffPost {
  if (typeof value !== "object" || value === null) return false;
  const post = value as Record<string, unknown>;
  return (
    typeof post.id === "string" &&
    typeof post.departmentKey === "string" &&
    typeof post.departmentLabel === "string" &&
    typeof post.authorId === "string" &&
    typeof post.body === "string" &&
    (typeof post.imageAltText === "string" || post.imageAltText === null) &&
    (typeof post.imageUrl === "string" || post.imageUrl === null) &&
    (post.status === "pending_review" ||
      post.status === "published" ||
      post.status === "rejected") &&
    (post.visibility === "staff" || post.visibility === "public") &&
    typeof post.createdAt === "string" &&
    Number.isFinite(Date.parse(post.createdAt))
  );
}
