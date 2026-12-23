"use client";

import { useState } from "react";
import { CalendarBoard } from "./CalendarBoard";
import { CalendarEditor, type CalendarDraft } from "./CalendarEditor";
import {
  getLocalDateKey,
  type CalendarView,
} from "./calendar-utils";
import { DEPARTMENTS, type CalendarEvent } from "./staff-types";

type StaffPreviewCalendarProps = {
  departmentKey: string | null;
  events: CalendarEvent[];
  isManager: boolean;
  onAdd: (event: CalendarEvent) => void;
  onArchive: (event: CalendarEvent) => void;
  onUpdate: (event: CalendarEvent) => void;
};

const previewUserId = "preview";

export function StaffPreviewCalendar({
  departmentKey,
  events,
  isManager,
  onAdd,
  onArchive,
  onUpdate,
}: StaffPreviewCalendarProps) {
  const [selectedDate, setSelectedDate] = useState("2027-01-15");
  const [view, setView] = useState<CalendarView>("month");
  const [editing, setEditing] = useState<CalendarEvent | null>(null);
  const [showEditor, setShowEditor] = useState(false);

  async function savePreviewEvent(draft: CalendarDraft) {
    const department = DEPARTMENTS.find(
      (item) => item.key === draft.departmentKey,
    );
    const title = draft.title.startsWith("Example:")
      ? draft.title
      : `Example: ${draft.title}`;
    const event: CalendarEvent = {
      id: editing?.id ?? `preview-${Date.now()}`,
      title,
      description:
        draft.description || "Preview-only entry. It is not saved or published.",
      startsAt: draft.startsAt,
      endsAt: draft.endsAt,
      departmentKey: draft.departmentKey,
      departmentLabel: department?.label ?? "Department",
      visibility: draft.visibility,
      status: draft.visibility === "public" ? "published" : "draft",
      createdBy: editing?.createdBy ?? previewUserId,
      updatedAt: new Date().toISOString(),
    };
    if (editing) onUpdate(event);
    else onAdd(event);
    setSelectedDate(getLocalDateKey(new Date(event.startsAt)));
    setShowEditor(false);
    setEditing(null);
  }

  function archivePreviewEvent(event: CalendarEvent) {
    if (window.confirm(`Remove “${event.title}” from the calendar? It will be archived.`)) {
      onArchive(event);
    }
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
        Preview-only calendar. Choose a date, switch views, and try scheduling,
        rescheduling, or removing sample events.
      </p>
      {showEditor && (
        <div className="mt-5">
          <CalendarEditor
            departmentKey={departmentKey}
            initialDate={selectedDate}
            initialEvent={editing}
            isManager={isManager}
            onCancel={() => {
              setShowEditor(false);
              setEditing(null);
            }}
            onSubmit={savePreviewEvent}
          />
        </div>
      )}
      <CalendarBoard
        canCreate
        currentUserId={previewUserId}
        events={events.filter(
          (event) =>
            event.status !== "archived" &&
            (isManager || event.departmentKey === departmentKey),
        )}
        isManager={isManager}
        onArchive={archivePreviewEvent}
        onCreateEvent={(dateKey) => {
          setSelectedDate(dateKey);
          setEditing(null);
          setShowEditor(true);
        }}
        onEdit={(event) => {
          setSelectedDate(getLocalDateKey(new Date(event.startsAt)));
          setEditing(event);
          setShowEditor(true);
        }}
        onSelectedDateChange={setSelectedDate}
        onViewChange={setView}
        selectedDate={selectedDate}
        view={view}
      />
    </section>
  );
}
