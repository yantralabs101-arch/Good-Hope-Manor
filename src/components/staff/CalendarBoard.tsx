"use client";

import { CalendarDayColumn } from "./CalendarDayColumn";
import { CalendarEventCard } from "./CalendarEventCard";
import {
  formatCalendarDate,
  formatCalendarPeriod,
  getCalendarDays,
  getLocalDateKey,
  parseCalendarDateKey,
  shiftCalendarDate,
  type CalendarView,
} from "./calendar-utils";
import type { CalendarEvent } from "./staff-types";

type CalendarBoardProps = {
  canCreate: boolean;
  currentUserId: string;
  events: CalendarEvent[];
  isManager: boolean;
  onArchive: (event: CalendarEvent) => void;
  onCreateEvent: (dateKey: string) => void;
  onEdit: (event: CalendarEvent) => void;
  onSelectedDateChange: (dateKey: string) => void;
  onViewChange: (view: CalendarView) => void;
  selectedDate: string;
  view: CalendarView;
};

const views: { key: CalendarView; label: string }[] = [
  { key: "day", label: "Day" },
  { key: "week", label: "Week" },
  { key: "month", label: "Month" },
];

const weekdayNames = Array.from({ length: 7 }, (_, index) =>
  formatCalendarDate(new Date(2027, 0, index + 3), { weekday: "short" }),
);

function isSameMonth(first: Date, second: Date): boolean {
  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth()
  );
}

export function CalendarBoard({
  canCreate,
  currentUserId,
  events,
  isManager,
  onArchive,
  onCreateEvent,
  onEdit,
  onSelectedDateChange,
  onViewChange,
  selectedDate,
  view,
}: CalendarBoardProps) {
  const days = getCalendarDays(selectedDate, view);
  const miniDays = getCalendarDays(selectedDate, "month");
  const selectedDateParts = parseCalendarDateKey(selectedDate);
  const visibleEvents = events.filter((event) => {
    const eventDate = getLocalDateKey(new Date(event.startsAt));
    return days.some((date) => getLocalDateKey(date) === eventDate);
  });
  const selectedEvents = events.filter(
    (event) => getLocalDateKey(new Date(event.startsAt)) === selectedDate,
  );
  const mobileDays =
    view === "month"
      ? days.filter((date) => {
          const dateKey = getLocalDateKey(date);
          return (
            isSameMonth(date, selectedDateParts) &&
            (dateKey === selectedDate ||
              events.some(
                (event) =>
                  getLocalDateKey(new Date(event.startsAt)) === dateKey,
              ))
          );
        })
      : days;
  const gridClass =
    view === "day"
      ? "grid grid-cols-1"
      : "grid grid-cols-7";
  const periodName = formatCalendarPeriod(selectedDate, view);

  function movePeriod(amount: number) {
    onSelectedDateChange(shiftCalendarDate(selectedDate, view, amount));
  }

  function renderEvent(event: CalendarEvent, compact: boolean) {
    return (
      <CalendarEventCard
        canManage={isManager}
        compact={compact}
        currentUserId={currentUserId}
        event={event}
        key={event.id}
        onArchive={onArchive}
        onEdit={onEdit}
      />
    );
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[21rem_minmax(0,1fr)]">
      <aside aria-label="Calendar navigation" className="grid content-start gap-5">
        {canCreate && (
          <button
            aria-label="Schedule event"
            className="min-h-12 rounded-lg bg-brand-primary px-5 text-left font-semibold text-neutral-surface"
            onClick={() => onCreateEvent(selectedDate)}
            type="button"
          >
            <span aria-hidden="true" className="mr-2 text-xl">
              +
            </span>
            Schedule event
          </button>
        )}
        <section
          aria-label="Quick date picker"
          className="hidden rounded-xl border-2 border-brand-secondary bg-neutral-surface p-3 lg:block"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="font-semibold">
              {formatCalendarDate(selectedDateParts, {
                month: "long",
                year: "numeric",
              })}
            </h3>
            <div className="flex gap-1">
              <button
                aria-label="Previous month in date picker"
                className="min-h-11 min-w-11 rounded-lg border-2 border-brand-secondary"
                onClick={() =>
                  onSelectedDateChange(
                    shiftCalendarDate(selectedDate, "month", -1),
                  )
                }
                type="button"
              >
                ‹
              </button>
              <button
                aria-label="Next month in date picker"
                className="min-h-11 min-w-11 rounded-lg border-2 border-brand-secondary"
                onClick={() =>
                  onSelectedDateChange(
                    shiftCalendarDate(selectedDate, "month", 1),
                  )
                }
                type="button"
              >
                ›
              </button>
            </div>
          </div>
          <div
            aria-hidden="true"
            className="mb-1 grid grid-cols-7 text-center text-base font-semibold"
          >
            {weekdayNames.map((day) => (
              <span className="py-2" key={day}>
                {day.slice(0, 1)}
              </span>
            ))}
          </div>
          <ol className="grid grid-cols-7 text-center">
            {miniDays.map((date) => {
              const dateKey = getLocalDateKey(date);
              const isSelected = dateKey === selectedDate;
              const isToday = dateKey === getLocalDateKey(new Date());
              return (
                <li key={dateKey}>
                  <button
                    aria-current={isToday ? "date" : undefined}
                    aria-label={`Select ${formatCalendarDate(date, {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}`}
                    aria-pressed={isSelected}
                    className={`min-h-11 w-full rounded-full font-semibold hover:bg-brand-secondary-tint ${
                      isSelected
                        ? "bg-brand-primary"
                        : isToday
                          ? "border-2 border-brand-secondary"
                          : ""
                    } ${
                      isSelected
                        ? "text-neutral-surface"
                        : isSameMonth(date, selectedDateParts)
                          ? "text-typography-primary"
                          : "text-typography-muted"
                    }`}
                    onClick={() => onSelectedDateChange(dateKey)}
                    type="button"
                  >
                    {date.getDate()}
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
        <label className="grid gap-2">
          <span className="font-semibold">Select date</span>
          <input
            className="min-h-11 rounded-lg border-2 border-typography-muted bg-neutral-surface px-3"
            onChange={(event) => {
              if (event.target.value) onSelectedDateChange(event.target.value);
            }}
            type="date"
            value={selectedDate}
          />
        </label>
      </aside>

      <section aria-label="Calendar schedule" className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <h3
              aria-live="polite"
              className="min-w-52 font-heading text-2xl text-brand-primary"
            >
              {periodName}
            </h3>
            <div className="flex flex-wrap gap-2">
              <button
                className="min-h-11 rounded-lg border-2 border-brand-secondary px-3 font-semibold"
                onClick={() => movePeriod(-1)}
                type="button"
              >
                Previous {view}
              </button>
              <button
                className="min-h-11 rounded-lg border-2 border-brand-secondary px-3 font-semibold"
                onClick={() => onSelectedDateChange(getLocalDateKey(new Date()))}
                type="button"
              >
                Today
              </button>
              <button
                className="min-h-11 rounded-lg border-2 border-brand-secondary px-3 font-semibold"
                onClick={() => movePeriod(1)}
                type="button"
              >
                Next {view}
              </button>
            </div>
          </div>
          <div aria-label="Calendar view" className="flex flex-wrap gap-2" role="group">
            {views.map(({ key, label }) => (
              <button
                aria-pressed={view === key}
                className={`min-h-11 rounded-lg border-2 px-4 font-semibold ${
                  view === key
                    ? "border-brand-primary bg-brand-primary text-neutral-surface"
                    : "border-brand-secondary bg-neutral-surface"
                }`}
                key={key}
                onClick={() => onViewChange(key)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-3" role="status">
          {visibleEvents.length}{" "}
          {visibleEvents.length === 1 ? "event" : "events"} in this view.
        </p>

        <div
          aria-label={`${view} calendar`}
          className="mt-3 hidden sm:block"
          role="region"
        >
          {view !== "day" && (
            <div
              aria-hidden="true"
              className="grid grid-cols-7 border-b-2 border-brand-secondary text-center font-semibold"
            >
              {weekdayNames.map((day) => (
                <span className="py-3" key={day}>
                  {day}
                </span>
              ))}
            </div>
          )}
          <ol className={`${gridClass} border-l-2 border-brand-secondary`}>
            {days.map((date) => {
              const dateKey = getLocalDateKey(date);
              return (
                <CalendarDayColumn
                  currentMonth={selectedDateParts.getMonth()}
                  currentYear={selectedDateParts.getFullYear()}
                  date={date}
                  events={events.filter(
                    (event) =>
                      getLocalDateKey(new Date(event.startsAt)) === dateKey,
                  )}
                  key={dateKey}
                  onSelectDate={onSelectedDateChange}
                  selectedDate={selectedDate}
                  view={view}
                  renderEvent={renderEvent}
                />
              );
            })}
          </ol>
        </div>

        <section aria-label="Calendar agenda" className="mt-3 sm:hidden">
          {view === "month" && (
            <p className="mb-3">
              Showing days with events and your selected date. Use the date
              picker to jump to another day.
            </p>
          )}
          <ol className="grid gap-3">
            {mobileDays.map((date) => {
              const dateKey = getLocalDateKey(date);
              const dayEvents = events.filter(
                (event) =>
                  getLocalDateKey(new Date(event.startsAt)) === dateKey,
              );
              return (
                <li
                  className="rounded-lg border-2 border-brand-secondary bg-neutral-surface p-3"
                  key={dateKey}
                >
                  <h4>
                    <button
                      aria-pressed={dateKey === selectedDate}
                      className="min-h-11 rounded-lg px-2 font-semibold hover:bg-brand-secondary-tint"
                      onClick={() => onSelectedDateChange(dateKey)}
                      type="button"
                    >
                      {formatCalendarDate(date, {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                      })}
                    </button>
                  </h4>
                  {dayEvents.length ? (
                    <ol className="mt-2 grid gap-2">
                      {dayEvents.map((event) => renderEvent(event, false))}
                    </ol>
                  ) : (
                    <p className="px-2 py-2">No events scheduled.</p>
                  )}
                </li>
              );
            })}
          </ol>
          {view === "month" && selectedEvents.length === 0 && (
            <p className="sr-only">
              The selected day has no calendar events. Use the date picker to
              choose another date or schedule an event.
            </p>
          )}
        </section>
      </section>
    </div>
  );
}
