import type { CalendarEvent } from "./staff-types";

type CalendarEventCardProps = {
  canManage: boolean;
  compact?: boolean;
  currentUserId: string;
  event: CalendarEvent;
  onArchive: (event: CalendarEvent) => void;
  onEdit: (event: CalendarEvent) => void;
};

function formatEventDate(value: string): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatEventTime(value: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeStyle: "short",
  }).format(new Date(value));
}

export function CalendarEventCard({
  canManage,
  compact = false,
  currentUserId,
  event,
  onArchive,
  onEdit,
}: CalendarEventCardProps) {
  const canEdit =
    canManage ||
    (event.createdBy === currentUserId && event.status === "draft");

  return (
    <li className="min-w-0">
      <details
        className={`rounded-md border-l-4 border-brand-secondary bg-brand-secondary-tint ${
          compact ? "px-1" : "px-2"
        }`}
      >
        <summary
          className={`flex min-h-11 cursor-pointer items-center gap-1 font-semibold ${
            compact ? "text-base" : "text-lg"
          }`}
        >
          {compact ? (
            <span className="min-w-0 truncate">{event.title}</span>
          ) : (
            <>
              <span className="shrink-0">{formatEventTime(event.startsAt)}</span>
              <span className="min-w-0 truncate">{event.title}</span>
            </>
          )}
        </summary>
        <div className="grid gap-3 border-t border-brand-secondary py-3">
          <p>
            {formatEventDate(event.startsAt)} – {formatEventTime(event.endsAt)}
          </p>
          <p>{event.departmentLabel}</p>
          {event.description && <p>{event.description}</p>}
          <p>
            {event.status === "published" ? "Published" : "Draft"} ·{" "}
            {event.visibility === "public" ? "Public" : "Staff only"}
          </p>
          {(canEdit || canManage) && (
            <div className="flex flex-wrap gap-2">
              {canEdit && (
                <button
                  className="min-h-11 rounded-lg border-2 border-brand-secondary px-3 font-semibold"
                  onClick={() => onEdit(event)}
                  type="button"
                >
                  Edit
                </button>
              )}
              {canManage && (
                <button
                  className="min-h-11 rounded-lg border-2 border-brand-secondary px-3 font-semibold"
                  onClick={() => onArchive(event)}
                  type="button"
                >
                  Remove from calendar
                </button>
              )}
            </div>
          )}
        </div>
      </details>
    </li>
  );
}
