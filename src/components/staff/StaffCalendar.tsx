"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarEditor, type CalendarDraft } from "./CalendarEditor";
import { CalendarEventCard } from "./CalendarEventCard";
import { staffApiRequest, type GetStaffToken } from "./staff-api";
import {
  isCalendarEvent,
  type CalendarEvent,
  type StaffMembership,
} from "./staff-types";

type StaffCalendarProps = {
  currentUserId: string;
  getToken: GetStaffToken;
  membership: StaffMembership;
};

function isEventList(value: unknown): value is { events: CalendarEvent[] } {
  return (
    typeof value === "object" &&
    value !== null &&
    "events" in value &&
    Array.isArray(value.events) &&
    value.events.every(isCalendarEvent)
  );
}

export function StaffCalendar({
  currentUserId,
  getToken,
  membership,
}: StaffCalendarProps) {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [editing, setEditing] = useState<CalendarEvent | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const isManager = membership.role === "owner" || membership.role === "manager";

  const loadEvents = useCallback(async () => {
    try {
      const response = await staffApiRequest(getToken, "/api/staff/calendar");
      const result: unknown = await response.json();
      if (!isEventList(result)) {
        throw new Error("The calendar service returned invalid data.");
      }
      setError("");
      setEvents(result.events);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Calendar entries could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    void Promise.resolve().then(loadEvents);
  }, [loadEvents]);

  async function saveEvent(draft: CalendarDraft) {
    const path = editing
      ? `/api/staff/calendar/${encodeURIComponent(editing.id)}`
      : "/api/staff/calendar";
    await staffApiRequest(getToken, path, {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    setShowEditor(false);
    setEditing(null);
    await loadEvents();
  }

  async function archiveEvent(event: CalendarEvent) {
    if (!window.confirm(`Archive “${event.title}”?`)) return;
    try {
      await staffApiRequest(
        getToken,
        `/api/staff/calendar/${encodeURIComponent(event.id)}`,
        { method: "DELETE" },
      );
      await loadEvents();
    } catch (archiveError) {
      setError(
        archiveError instanceof Error
          ? archiveError.message
          : "The calendar entry could not be archived.",
      );
    }
  }

  return (
    <section aria-labelledby="calendar-heading" className="mt-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2
            className="font-heading text-3xl text-brand-primary"
            id="calendar-heading"
          >
            Calendar
          </h2>
          <p className="mt-2">
            {isManager
              ? "You can see calendar entries across all departments."
              : `Showing entries for ${membership.departmentLabel ?? "your department"}.`}
          </p>
        </div>
        {membership.permissions.includes("calendar:create") && (
          <button
            className="min-h-11 rounded-lg bg-brand-primary px-5 font-semibold text-neutral-surface"
            onClick={() => {
              setEditing(null);
              setShowEditor(true);
            }}
            type="button"
          >
            Add calendar entry
          </button>
        )}
      </div>

      {showEditor && (
        <div className="mt-6">
          <CalendarEditor
            departmentKey={membership.departmentKey}
            initialEvent={editing}
            isManager={isManager}
            onCancel={() => {
              setShowEditor(false);
              setEditing(null);
            }}
            onSubmit={saveEvent}
          />
        </div>
      )}
      {error && (
        <p className="mt-5 text-status-error" role="alert">
          Error: {error}
        </p>
      )}
      {loading ? (
        <p className="mt-6" role="status">Loading calendar entries…</p>
      ) : events.length ? (
        <ul className="mt-6 grid gap-4">
          {events.map((event) => (
            <CalendarEventCard
              canManage={isManager}
              currentUserId={currentUserId}
              event={event}
              key={event.id}
              onArchive={archiveEvent}
              onEdit={(selectedEvent) => {
                setEditing(selectedEvent);
                setShowEditor(true);
              }}
            />
          ))}
        </ul>
      ) : (
        <p className="mt-6 rounded-xl bg-brand-secondary-tint p-5">
          There are no calendar entries in your view yet.
        </p>
      )}
    </section>
  );
}
