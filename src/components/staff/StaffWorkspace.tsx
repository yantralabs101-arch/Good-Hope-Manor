"use client";

import { StaffCalendar } from "./StaffCalendar";
import { StaffFiles } from "./StaffFiles";
import { StaffPosts } from "./StaffPosts";
import type { GetStaffToken } from "./staff-api";
import type { StaffMembership } from "./staff-types";
import { useState } from "react";

type StaffWorkspaceProps = {
  firstName: string | null;
  getToken: GetStaffToken;
  membership: StaffMembership;
  userId: string;
  onSignOut: () => void;
};

type WorkspaceSection = "overview" | "calendar" | "files" | "posts";

const sections: { key: WorkspaceSection; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "calendar", label: "Calendar" },
  { key: "files", label: "Documents and images" },
  { key: "posts", label: "Posts and notices" },
];

export function StaffWorkspace({
  firstName,
  getToken,
  membership,
  userId,
  onSignOut,
}: StaffWorkspaceProps) {
  const [section, setSection] = useState<WorkspaceSection>("overview");
  const isManager = membership.role === "owner" || membership.role === "manager";

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-base font-semibold text-brand-secondary">
            GOOD HOPE MANOR · STAFF WORKSPACE
          </p>
          <h1 className="mt-2 font-heading text-4xl text-brand-primary">
            Welcome, {firstName || "team member"}
          </h1>
          <p className="mt-3">
            Role: <strong>{membership.roleLabel}</strong>
            {membership.departmentLabel && (
              <>
                {" "}
                · Department: <strong>{membership.departmentLabel}</strong>
              </>
            )}
          </p>
        </div>
        <button
          className="min-h-11 rounded-lg border-2 border-brand-secondary px-5 font-semibold"
          onClick={onSignOut}
          type="button"
        >
          Sign out
        </button>
      </header>

      <nav aria-label="Staff workspace sections" className="mt-8">
        <ul className="flex flex-wrap gap-3">
          {sections.map((item) => (
            <li key={item.key}>
              <button
                aria-current={section === item.key ? "page" : undefined}
                className={`min-h-11 rounded-lg border-2 px-4 font-semibold ${
                  section === item.key
                    ? "border-brand-primary bg-brand-primary text-neutral-surface"
                    : "border-brand-secondary bg-neutral-surface"
                }`}
                onClick={() => setSection(item.key)}
                type="button"
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {section === "overview" && (
        <div className="mt-8">
          <h2 className="font-heading text-3xl text-brand-primary">
            Your work areas
          </h2>
          <p className="mt-3">
            {isManager
              ? "Owners and managers can review content across all departments."
              : `Your view is limited to ${membership.departmentLabel ?? "your assigned department"}.`}
          </p>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            <li className="rounded-xl border-2 border-brand-secondary bg-neutral-surface p-5">
              <h3 className="font-heading text-2xl text-brand-primary">
                Calendar
              </h3>
              <p className="mt-3">
                View, draft, and manage department calendar entries.
              </p>
              <button
                className="mt-4 min-h-11 rounded-lg border-2 border-brand-secondary px-4 font-semibold"
                onClick={() => setSection("calendar")}
                type="button"
              >
                Open calendar
              </button>
            </li>
            <li className="rounded-xl border-2 border-brand-secondary bg-neutral-surface p-5">
              <h3 className="font-heading text-2xl text-brand-primary">
                Posts and notices
              </h3>
              <p className="mt-3">
                Share department updates for review. Owners and managers can
                choose public or staff-only publication.
              </p>
              <button
                className="mt-4 min-h-11 rounded-lg border-2 border-brand-secondary px-4 font-semibold"
                onClick={() => setSection("posts")}
                type="button"
              >
                Open posts
              </button>
            </li>
            <li className="rounded-xl border-2 border-brand-secondary bg-neutral-surface p-5">
              <h3 className="font-heading text-2xl text-brand-primary">
                Documents and images
              </h3>
              <p className="mt-3">
                Upload and review department documents and approved images.
              </p>
              <button
                className="mt-4 min-h-11 rounded-lg border-2 border-brand-secondary px-4 font-semibold"
                onClick={() => setSection("files")}
                type="button"
              >
                Open file library
              </button>
            </li>
          </ul>
          <p className="mt-8 rounded-lg bg-brand-secondary-tint p-4">
            General group health-check information may be shared. Do not enter
            details about an individual resident’s health or care.
          </p>
        </div>
      )}
      {section === "calendar" && (
        <StaffCalendar
          currentUserId={userId}
          getToken={getToken}
          membership={membership}
        />
      )}
      {section === "files" && (
        <StaffFiles getToken={getToken} membership={membership} />
      )}
      {section === "posts" && (
        <StaffPosts
          currentUserId={userId}
          getToken={getToken}
          membership={membership}
        />
      )}
    </section>
  );
}
