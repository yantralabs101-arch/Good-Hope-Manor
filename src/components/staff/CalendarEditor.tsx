"use client";

import { useState } from "react";
import { DEPARTMENTS, type CalendarEvent } from "./staff-types";
import { getLocalDateKey, parseCalendarDateKey } from "./calendar-utils";

export type CalendarDraft = {
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
  departmentKey: string;
  visibility: "staff" | "public";
  groupScopeConfirmed: boolean;
};

type CalendarEditorProps = {
  departmentKey: string | null;
  initialDate: string;
  initialEvent: CalendarEvent | null;
  isManager: boolean;
  onCancel: () => void;
  onSubmit: (draft: CalendarDraft) => Promise<void>;
};

function toLocalDateTime(value: string): string {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
}

function defaultDraft(
  departmentKey: string | null,
  initialDate: string,
): CalendarDraft {
  const now = new Date();
  const startsAt = parseCalendarDateKey(initialDate);
  startsAt.setHours(9, 0, 0, 0);
  if (initialDate === getLocalDateKey(now) && startsAt <= now) {
    startsAt.setHours(now.getHours() + 1, 0, 0, 0);
  }
  const endsAt = new Date(startsAt.getTime() + 60 * 60 * 1000);
  return {
    title: "",
    description: "",
    startsAt: toLocalDateTime(startsAt.toISOString()),
    endsAt: toLocalDateTime(endsAt.toISOString()),
    departmentKey: departmentKey ?? DEPARTMENTS[0].key,
    visibility: "staff",
    groupScopeConfirmed: false,
  };
}

export function CalendarEditor({
  departmentKey,
  initialDate,
  initialEvent,
  isManager,
  onCancel,
  onSubmit,
}: CalendarEditorProps) {
  const [draft, setDraft] = useState<CalendarDraft>(
    initialEvent
      ? {
          title: initialEvent.title,
          description: initialEvent.description,
          startsAt: toLocalDateTime(initialEvent.startsAt),
          endsAt: toLocalDateTime(initialEvent.endsAt),
          departmentKey: initialEvent.departmentKey,
          visibility: initialEvent.visibility,
          groupScopeConfirmed: false,
        }
      : defaultDraft(departmentKey, initialDate),
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function update<K extends keyof CalendarDraft>(
    key: K,
    value: CalendarDraft[K],
  ) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSubmit({
        ...draft,
        startsAt: new Date(draft.startsAt).toISOString(),
        endsAt: new Date(draft.endsAt).toISOString(),
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "The calendar entry could not be saved.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      className="grid gap-4 rounded-xl border-2 border-brand-secondary bg-neutral-surface p-5"
      onSubmit={submit}
    >
      <h3 className="font-heading text-2xl text-brand-primary">
        {initialEvent ? "Edit calendar entry" : "Schedule an event"}
      </h3>
      <p className="text-base">
        Add group information only. Do not include an individual resident’s
        health or care details.
      </p>
      <label className="grid gap-2">
        <span className="font-semibold">Title (required)</span>
        <input
          className="min-h-11 rounded-lg border-2 border-typography-muted px-3"
          maxLength={120}
          onChange={(event) => update("title", event.target.value)}
          required
          value={draft.title}
        />
      </label>
      <label className="grid gap-2">
        <span className="font-semibold">Details</span>
        <textarea
          className="min-h-24 rounded-lg border-2 border-typography-muted px-3 py-2"
          maxLength={1000}
          onChange={(event) => update("description", event.target.value)}
          value={draft.description}
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2">
          <span className="font-semibold">Starts (required)</span>
          <input
            className="min-h-11 rounded-lg border-2 border-typography-muted px-3"
            onChange={(event) => update("startsAt", event.target.value)}
            required
            type="datetime-local"
            value={draft.startsAt}
          />
        </label>
        <label className="grid gap-2">
          <span className="font-semibold">Ends (required)</span>
          <input
            className="min-h-11 rounded-lg border-2 border-typography-muted px-3"
            onChange={(event) => update("endsAt", event.target.value)}
            required
            type="datetime-local"
            value={draft.endsAt}
          />
        </label>
      </div>
      <label className="grid gap-2">
        <span className="font-semibold">Department</span>
        <select
          className="min-h-11 rounded-lg border-2 border-typography-muted px-3"
          disabled={!isManager}
          onChange={(event) => update("departmentKey", event.target.value)}
          value={draft.departmentKey}
        >
          {DEPARTMENTS.filter(
            (department) => isManager || department.key === departmentKey,
          ).map((department) => (
            <option key={department.key} value={department.key}>
              {department.label}
            </option>
          ))}
        </select>
      </label>
      {isManager && (
        <label className="grid gap-2">
          <span className="font-semibold">Visibility</span>
          <select
            className="min-h-11 rounded-lg border-2 border-typography-muted px-3"
            onChange={(event) =>
              update("visibility", event.target.value as "staff" | "public")
            }
            value={draft.visibility}
          >
            <option value="staff">Staff only — save as draft</option>
            <option value="public">Public — publish this approved entry</option>
          </select>
        </label>
      )}
      {["medical", "personal_care"].includes(draft.departmentKey) && (
        <label className="flex min-h-11 items-center gap-3">
          <input
            checked={draft.groupScopeConfirmed}
            onChange={(event) =>
              update("groupScopeConfirmed", event.target.checked)
            }
            required
            type="checkbox"
          />
          I confirm this is group information and contains no individual
          resident health or care details.
        </label>
      )}
      {error && (
        <p className="text-status-error" role="alert">
          Error: {error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button
          className="min-h-11 rounded-lg bg-brand-primary px-5 font-semibold text-neutral-surface"
          disabled={saving}
          type="submit"
        >
          {saving
            ? "Saving…"
            : draft.visibility === "public" && isManager
              ? "Publish event"
              : initialEvent
                ? "Save changes"
                : "Schedule event"}
        </button>
        <button
          className="min-h-11 rounded-lg border-2 border-brand-secondary px-5 font-semibold"
          onClick={onCancel}
          type="button"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
