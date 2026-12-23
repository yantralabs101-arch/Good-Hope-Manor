"use client";

import { useMemo, useState } from "react";
import { StaffPreviewCalendar } from "./StaffPreviewCalendar";
import { StaffPreviewFiles } from "./StaffPreviewFiles";
import {
  initialPreviewPosts,
  StaffPreviewPosts,
} from "./StaffPreviewPosts";
import { StaffPreviewPublicFeed } from "./StaffPreviewPublicFeed";
import type { CalendarEvent, StaffFile, StaffPost } from "./staff-types";

type PreviewRole = {
  key: string;
  label: string;
  departmentKey: string | null;
};

const roles: PreviewRole[] = [
  { key: "owner", label: "Owner", departmentKey: null },
  { key: "manager", label: "Manager", departmentKey: null },
  { key: "activities", label: "Activities team", departmentKey: "activities" },
  { key: "kitchen", label: "Kitchen team", departmentKey: "kitchen" },
  { key: "housekeeping", label: "Housekeeping team", departmentKey: "housekeeping" },
  { key: "admin", label: "Administration team", departmentKey: "admin" },
  { key: "medical", label: "Medical team", departmentKey: "medical" },
  { key: "personal_care", label: "Personal care team", departmentKey: "personal_care" },
];

const initialEvents: CalendarEvent[] = [
  {
    id: "sample-event-1",
    title: "Example: Group calendar planning",
    description: "Fictional preview entry; not an actual Good Hope Manor event.",
    startsAt: "2027-01-15T16:00:00.000Z",
    endsAt: "2027-01-15T17:00:00.000Z",
    departmentKey: "activities",
    departmentLabel: "Activities",
    visibility: "staff",
    status: "draft",
    createdBy: "preview",
    updatedAt: "2026-12-23T00:00:00.000Z",
  },
  {
    id: "sample-event-2",
    title: "Example: Group wellness check",
    description: "Fictional general group event; no individual health details.",
    startsAt: "2027-01-20T15:00:00.000Z",
    endsAt: "2027-01-20T16:00:00.000Z",
    departmentKey: "medical",
    departmentLabel: "Medical",
    visibility: "staff",
    status: "draft",
    createdBy: "preview",
    updatedAt: "2026-12-23T00:00:00.000Z",
  },
  {
    id: "sample-event-3",
    title: "Example: Menu review",
    description: "Fictional planning entry for preview purposes.",
    startsAt: "2027-01-15T17:00:00.000Z",
    endsAt: "2027-01-15T18:00:00.000Z",
    departmentKey: "kitchen",
    departmentLabel: "Kitchen",
    visibility: "public",
    status: "published",
    createdBy: "preview",
    updatedAt: "2026-12-23T00:00:00.000Z",
  },
];

const initialFiles: StaffFile[] = [
  {
    id: "sample-file-1",
    title: "Example: Staff handbook",
    description: "Fictional sample PDF entry for this preview.",
    departmentKey: "admin",
    departmentLabel: "Administration",
    fileName: "example-handbook.pdf",
    contentType: "application/pdf",
    sizeBytes: 240_000,
    visibility: "staff",
    status: "draft",
    createdBy: "preview",
    createdAt: "2026-12-23T00:00:00.000Z",
  },
  {
    id: "sample-file-2",
    title: "Example: Kitchen notice image",
    description: "Fictional sample image entry for this preview.",
    departmentKey: "kitchen",
    departmentLabel: "Kitchen",
    fileName: "example-kitchen-notice.webp",
    contentType: "image/webp",
    sizeBytes: 84_000,
    visibility: "staff",
    status: "draft",
    createdBy: "preview",
    createdAt: "2026-12-23T00:00:00.000Z",
  },
];

type PreviewSection =
  | "overview"
  | "calendar"
  | "files"
  | "posts"
  | "public-feed";

export function StaffPortalPreview() {
  const [roleKey, setRoleKey] = useState("owner");
  const [section, setSection] = useState<PreviewSection>("overview");
  const [events, setEvents] = useState(initialEvents);
  const [files, setFiles] = useState(initialFiles);
  const [posts, setPosts] = useState(initialPreviewPosts);
  const role = roles.find((item) => item.key === roleKey) ?? roles[0];
  const isManager = role.key === "owner" || role.key === "manager";
  const visibleEvents = useMemo(
    () =>
      isManager
        ? events.filter((event) => event.status !== "archived").length
        : events.filter(
            (event) =>
              event.departmentKey === role.departmentKey &&
              event.status !== "archived",
          )
            .length,
    [events, isManager, role.departmentKey],
  );
  const visibleFiles = useMemo(
    () =>
      isManager
        ? files.length
        : files.filter((file) => file.departmentKey === role.departmentKey)
            .length,
    [files, isManager, role.departmentKey],
  );

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="rounded-xl border-2 border-brand-primary bg-brand-accent-tint p-5">
        <p className="font-bold text-brand-primary">DEMO PREVIEW — NOT A LOGIN</p>
        <p className="mt-2">
          Every record is fictional. Changes stay in this browser session; this
          page does not connect to Clerk, D1, or file storage.
        </p>
      </div>
      <header className="mt-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-base font-semibold text-brand-secondary">
            GOOD HOPE MANOR · STAFF WORKSPACE
          </p>
          <h1 className="mt-2 font-heading text-4xl text-brand-primary">
            Portal preview
          </h1>
          <p className="mt-3">
            Showing: <strong>{role.label}</strong>
            {role.departmentKey && (
              <> · Assigned department: <strong>{role.departmentKey.replace("_", " ")}</strong></>
            )}
          </p>
        </div>
        <label className="grid gap-2">
          <span className="font-semibold">Preview access as</span>
          <select
            className="min-h-11 rounded-lg border-2 border-typography-muted bg-neutral-surface px-3"
            onChange={(event) => setRoleKey(event.target.value)}
            value={roleKey}
          >
            {roles.map((item) => (
              <option key={item.key} value={item.key}>{item.label}</option>
            ))}
          </select>
        </label>
      </header>
      <nav aria-label="Preview sections" className="mt-8">
        <ul className="flex flex-wrap gap-3">
          {([
            ["overview", "Overview"],
            ["calendar", "Calendar"],
            ["files", "Documents and images"],
            ["posts", "Posts and notices"],
            ["public-feed", "Public feed preview"],
          ] as const).map(([key, label]) => (
            <li key={key}>
              <button
                aria-current={section === key ? "page" : undefined}
                className={`min-h-11 rounded-lg border-2 px-4 font-semibold ${
                  section === key
                    ? "border-brand-primary bg-brand-primary text-neutral-surface"
                    : "border-brand-secondary bg-neutral-surface"
                }`}
                onClick={() => setSection(key)}
                type="button"
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      {section === "overview" && (
        <section className="mt-8">
          <h2 className="font-heading text-3xl text-brand-primary">
            {isManager ? "All departments" : "Your department"}
          </h2>
          <p className="mt-3">
            {visibleEvents} example calendar entries and {visibleFiles} example
            files are visible with this preview role.
          </p>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            <li className="rounded-xl border-2 border-brand-secondary bg-neutral-surface p-5">
              <h3 className="font-heading text-2xl text-brand-primary">Calendar</h3>
              <p className="mt-3">Draft a group event or review approved entries.</p>
              <button
                className="mt-4 min-h-11 rounded-lg border-2 border-brand-secondary px-4 font-semibold"
                onClick={() => setSection("calendar")}
                type="button"
              >
                Open calendar preview
              </button>
            </li>
            <li className="rounded-xl border-2 border-brand-secondary bg-neutral-surface p-5">
              <h3 className="font-heading text-2xl text-brand-primary">
                Posts and notices
              </h3>
              <p className="mt-3">
                Preview staff submissions and owner/manager publication choices.
              </p>
              <button
                className="mt-4 min-h-11 rounded-lg border-2 border-brand-secondary px-4 font-semibold"
                onClick={() => setSection("posts")}
                type="button"
              >
                Open posts preview
              </button>
            </li>
            <li className="rounded-xl border-2 border-brand-secondary bg-neutral-surface p-5">
              <h3 className="font-heading text-2xl text-brand-primary">
                Documents and images
              </h3>
              <p className="mt-3">Preview department file posting and visibility.</p>
              <button
                className="mt-4 min-h-11 rounded-lg border-2 border-brand-secondary px-4 font-semibold"
                onClick={() => setSection("files")}
                type="button"
              >
                Open file library preview
              </button>
            </li>
          </ul>
          <p className="mt-8 rounded-lg bg-brand-secondary-tint p-4">
            General group health-check information may be shared. Do not enter
            details about an individual resident’s health or care.
          </p>
        </section>
      )}
      {section === "calendar" && (
        <StaffPreviewCalendar
          departmentKey={role.departmentKey}
          events={events}
          isManager={isManager}
          onAdd={(event) => setEvents((current) => [event, ...current])}
          onArchive={(selectedEvent) =>
            setEvents((current) =>
              current.map((event) =>
                event.id === selectedEvent.id
                  ? { ...event, status: "archived" }
                  : event,
              ),
            )
          }
          onUpdate={(updatedEvent) =>
            setEvents((current) =>
              current.map((event) =>
                event.id === updatedEvent.id ? updatedEvent : event,
              ),
            )
          }
        />
      )}
      {section === "files" && (
        <StaffPreviewFiles
          departmentKey={role.departmentKey}
          files={files}
          isManager={isManager}
          onAdd={(file) => setFiles((current) => [file, ...current])}
        />
      )}
      {section === "posts" && (
        <StaffPreviewPosts
          departmentKey={role.departmentKey}
          isManager={isManager}
          onAdd={(post) => setPosts((current) => [post, ...current])}
          onReview={(selectedPost, decision, audience) =>
            setPosts((current) =>
              current.map((post): StaffPost =>
                post.id === selectedPost.id
                  ? {
                      ...post,
                      status:
                        decision === "approve" ? "published" : "rejected",
                      visibility:
                        decision === "approve" ? audience ?? "staff" : "staff",
                    }
                  : post,
              ),
            )
          }
          posts={posts}
          roleKey={role.key}
        />
      )}
      {section === "public-feed" && (
        <StaffPreviewPublicFeed posts={posts} />
      )}
    </main>
  );
}
