"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { CalendarBoard } from "./CalendarBoard";
import { CalendarEditor, type CalendarDraft } from "./CalendarEditor";
import {
  getCalendarRange,
  getLocalDateKey,
  type CalendarView,
} from "./calendar-utils";
import { staffApiRequest, type GetStaffToken } from "./staff-api";
import {
  isCalendarEvent,
  type CalendarEvent,
  type StaffMembership,
} from "./staff-types";

function subscribeToLocalDate(onChange: () => void) {
  const now = new Date();
  const nextMidnight = new Date(now);
  nextMidnight.setHours(24, 0, 0, 0);
  const timer = window.setTimeout(
    onChange,
    nextMidnight.getTime() - now.getTime() + 50,
  );
  return () => window.clearTimeout(timer);
}

function getTodayDateKey(): string {
  return getLocalDateKey(new Date());
}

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
  const [selectedDate, setSelectedDate] = useState("");
  const today = useSyncExternalStore(subscribeToLocalDate, getTodayDateKey, () => "");
  const activeDate = selectedDate || today;
  const [view, setView] = useState<CalendarView>("month");
  const [refreshVersion, setRefreshVersion] = useState(0);
  const isManager = membership.role === "owner" || membership.role === "manager";
  const canCreate = membership.permissions.includes("calendar:create");
  const range = useMemo(
    () => (activeDate ? getCalendarRange(activeDate, view) : null),
    [activeDate, view],
  );
  const rangeStart = range?.start.toISOString() ?? "";
  const rangeEnd = range?.end.toISOString() ?? "";

  const loadEvents = useCallback(
    async (from: string, to: string, signal: AbortSignal) => {
      const query = new URLSearchParams({ from, to });
      try {
        const response = await staffApiRequest(
          getToken,
          `/api/staff/calendar?${query.toString()}`,
          { signal },
        );
        const result: unknown = await response.json();
        if (!isEventList(result)) {
          throw new Error("The calendar service returned invalid data.");
        }
        if (signal.aborted) return;
        setError("");
        setEvents(result.events);
      } catch (loadError) {
        if (
          signal.aborted ||
          (loadError instanceof DOMException && loadError.name === "AbortError")
        ) {
          return;
        }
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Calendar entries could not be loaded.",
        );
      }
    },
    [getToken],
  );

  useEffect(() => {
    if (!rangeStart || !rangeEnd) return;
    const controller = new AbortController();
    void Promise.resolve()
      .then(() => loadEvents(rangeStart, rangeEnd, controller.signal))
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [loadEvents, rangeEnd, rangeStart, refreshVersion]);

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
    setSelectedDate(getLocalDateKey(new Date(draft.startsAt)));
    setLoading(true);
    setRefreshVersion((current) => current + 1);
  }

  async function archiveEvent(event: CalendarEvent) {
    if (!window.confirm(`Remove “${event.title}” from the calendar? It will be archived.`)) {
      return;
    }
    try {
      await staffApiRequest(
        getToken,
        `/api/staff/calendar/${encodeURIComponent(event.id)}`,
        { method: "DELETE" },
      );
      setLoading(true);
      setRefreshVersion((current) => current + 1);
    } catch (archiveError) {
      setError(
        archiveError instanceof Error
          ? archiveError.message
          : "The calendar entry could not be removed.",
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
          <p className="mt-2">
            Choose a date and switch between day, week, and month views. Multiple
            events can be scheduled on the same day.
          </p>
        </div>
      </div>

      {showEditor && activeDate && (
        <div className="mt-6">
          <CalendarEditor
            departmentKey={membership.departmentKey}
            initialDate={activeDate}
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
      {loading && activeDate && (
      <p className="mt-5" role="status">Loading calendar entries…</p>
      )}
      {!activeDate ? (
      <p className="mt-5" role="status">Preparing the calendar…</p>
      ) : (
      <CalendarBoard
        canCreate={canCreate}
        currentUserId={currentUserId}
        events={events}
        isManager={isManager}
        onArchive={archiveEvent}
        onCreateEvent={(dateKey) => {
          setLoading(true);
          setSelectedDate(dateKey);
          setEditing(null);
          setShowEditor(true);
        }}
        onEdit={(selectedEvent) => {
          setLoading(true);
          setSelectedDate(getLocalDateKey(new Date(selectedEvent.startsAt)));
          setEditing(selectedEvent);
          setShowEditor(true);
        }}
        onSelectedDateChange={(dateKey) => {
          setLoading(true);
          setSelectedDate(dateKey);
        }}
        onViewChange={(nextView) => {
          setLoading(true);
          setView(nextView);
        }}
        selectedDate={activeDate}
        view={view}
      />
      )}
    </section>
  );
}
