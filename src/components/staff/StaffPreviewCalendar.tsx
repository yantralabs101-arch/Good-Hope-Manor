"use client";

import { useState } from "react";
import type { CalendarEvent } from "./staff-types";

type StaffPreviewCalendarProps = {
  departmentKey: string | null;
  events: CalendarEvent[];
  isManager: boolean;
  onAdd: (event: CalendarEvent) => void;
};

const departments = [
  ["activities", "Activities"],
  ["kitchen", "Kitchen"],
  ["housekeeping", "Housekeeping"],
  ["admin", "Administration"],
  ["medical", "Medical"],
  ["personal_care", "Personal care"],
] as const;

export function StaffPreviewCalendar({
  departmentKey,
  events,
  isManager,
  onAdd,
}: StaffPreviewCalendarProps) {
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState(
    departmentKey ?? "activities",
  );
  const [publicEntry, setPublicEntry] = useState(false);

  function addEvent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const selected = departments.find(([key]) => key === department);
    onAdd({
      id: `preview-${Date.now()}`,
      title: `Example: ${title}`,
      description: "Preview-only entry. It is not saved or published.",
      startsAt: new Date(Date.now() + 86_400_000).toISOString(),
      endsAt: new Date(Date.now() + 90_000_000).toISOString(),
      departmentKey: department,
      departmentLabel: selected?.[1] ?? "Activities",
      visibility: publicEntry ? "public" : "staff",
      status: publicEntry ? "published" : "draft",
      createdBy: "preview",
      updatedAt: new Date().toISOString(),
    });
    setTitle("");
    setPublicEntry(false);
  }

  return (
    <section aria-labelledby="preview-calendar-heading" className="mt-8">
      <h2
        className="font-heading text-3xl text-brand-primary"
        id="preview-calendar-heading"
      >
        Calendar
      </h2>
      <p className="mt-2">
        {isManager
          ? "Owner/manager view: all departments."
          : "Team view: only your assigned department."}
      </p>
      <form className="mt-5 grid gap-3 rounded-xl bg-neutral-surface p-5" onSubmit={addEvent}>
        <h3 className="font-heading text-2xl">Try adding a sample event</h3>
        <label className="grid gap-2">
          <span>Event name</span>
          <input
            className="min-h-11 rounded-lg border-2 border-typography-muted px-3"
            onChange={(event) => setTitle(event.target.value)}
            required
            value={title}
          />
        </label>
        {isManager && (
          <label className="grid gap-2">
            <span>Department</span>
            <select
              className="min-h-11 rounded-lg border-2 border-typography-muted px-3"
              onChange={(event) => setDepartment(event.target.value)}
              value={department}
            >
              {departments.map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </label>
        )}
        {isManager && (
          <label className="flex min-h-11 items-center gap-3">
            <input
              checked={publicEntry}
              onChange={(event) => setPublicEntry(event.target.checked)}
              type="checkbox"
            />
            Approve this example for public visibility
          </label>
        )}
        <button className="min-h-11 justify-self-start rounded-lg bg-brand-primary px-5 font-semibold text-neutral-surface" type="submit">
          Add preview event
        </button>
      </form>
      <ul className="mt-5 grid gap-4">
        {events
          .filter((event) => isManager || event.departmentKey === departmentKey)
          .map((event) => (
            <li className="rounded-xl border-2 border-brand-secondary bg-neutral-surface p-5" key={event.id}>
              <h3 className="font-heading text-2xl text-brand-primary">{event.title}</h3>
              <p className="mt-2">{event.departmentLabel} · Example data</p>
              <p className="mt-2">{event.description}</p>
              <p className="mt-3 font-semibold">
                {event.visibility === "public" ? "Public example" : "Staff-only example"}
              </p>
            </li>
          ))}
      </ul>
    </section>
  );
}
