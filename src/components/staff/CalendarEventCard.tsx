import type { CalendarEvent } from "./staff-types";

type CalendarEventCardProps = {
  canManage: boolean;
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

export function CalendarEventCard({
  canManage,
  currentUserId,
  event,
  onArchive,
  onEdit,
}: CalendarEventCardProps) {
  const canEdit =
    canManage ||
    (event.createdBy === currentUserId && event.status === "draft");

  return (
    <li className="rounded-xl border-2 border-brand-secondary bg-neutral-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-heading text-2xl text-brand-primary">
            {event.title}
          </h3>
          <p className="mt-2">
            {formatEventDate(event.startsAt)} – {formatEventDate(event.endsAt)}
          </p>
          <p className="mt-2 text-base">{event.departmentLabel}</p>
        </div>
        <div className="flex flex-wrap gap-2 text-base font-semibold">
          <span className="rounded-lg bg-brand-secondary-tint px-3 py-1">
            {event.status === "published" ? "Published" : "Draft"}
          </span>
          <span className="rounded-lg bg-brand-accent-tint px-3 py-1">
            {event.visibility === "public" ? "Public" : "Staff only"}
          </span>
        </div>
      </div>
      {event.description && <p className="mt-4">{event.description}</p>}
      {(canEdit || canManage) && (
        <div className="mt-4 flex flex-wrap gap-3">
          {canEdit && (
            <button
              className="min-h-11 rounded-lg border-2 border-brand-secondary px-4 font-semibold"
              onClick={() => onEdit(event)}
              type="button"
            >
              Edit
            </button>
          )}
          {canManage && (
            <button
              className="min-h-11 rounded-lg border-2 border-brand-secondary px-4 font-semibold"
              onClick={() => onArchive(event)}
              type="button"
            >
              Archive
            </button>
          )}
        </div>
      )}
    </li>
  );
}
