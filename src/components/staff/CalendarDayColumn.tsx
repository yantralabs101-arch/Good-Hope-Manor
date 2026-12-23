import type { ReactNode } from "react";
import {
  formatCalendarDate,
  getLocalDateKey,
  type CalendarView,
} from "./calendar-utils";
import type { CalendarEvent } from "./staff-types";

type CalendarDayColumnProps = {
  currentMonth: number;
  currentYear: number;
  date: Date;
  events: CalendarEvent[];
  onSelectDate: (dateKey: string) => void;
  renderEvent: (event: CalendarEvent, compact: boolean) => ReactNode;
  selectedDate: string;
  view: CalendarView;
};

export function CalendarDayColumn({
  currentMonth,
  currentYear,
  date,
  events,
  onSelectDate,
  renderEvent,
  selectedDate,
  view,
}: CalendarDayColumnProps) {
  const dateKey = getLocalDateKey(date);
  const label = formatCalendarDate(date, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const isSelected = dateKey === selectedDate;
  const isToday = dateKey === getLocalDateKey(new Date());
  const isCurrentMonth =
    date.getMonth() === currentMonth && date.getFullYear() === currentYear;
  const dayName = formatCalendarDate(date, { weekday: "short" });

  return (
    <li className="min-w-0">
      <section
        aria-labelledby={`calendar-day-${dateKey}`}
        className={`flex h-full flex-col border-b-2 border-r-2 border-brand-secondary ${
          view === "day"
            ? "min-h-96 p-4"
            : view === "week"
              ? "min-h-96 p-2"
              : "min-h-32 p-1 sm:p-2"
        } ${
          isSelected
            ? "bg-brand-secondary-tint"
            : "bg-neutral-surface"
        } ${view === "month" && !isCurrentMonth ? "text-typography-muted" : ""}`}
      >
        <h3 className="mb-1 flex justify-end" id={`calendar-day-${dateKey}`}>
          <button
            aria-current={isToday ? "date" : undefined}
            aria-label={`Select ${label}`}
            aria-pressed={isSelected}
            className={`min-h-11 rounded-full px-3 text-center font-semibold hover:bg-brand-secondary-tint ${
              isSelected
                ? "bg-brand-primary text-neutral-surface"
                : isToday
                  ? "border-2 border-brand-secondary"
                  : ""
            }`}
            onClick={() => onSelectDate(dateKey)}
            type="button"
          >
            {view === "month" ? (
              isCurrentMonth ? (
                date.getDate()
              ) : (
                `${formatCalendarDate(date, { month: "short" })} ${date.getDate()}`
              )
            ) : (
              <>
                <span className="mr-2">{dayName}</span>
                {date.getDate()}
              </>
            )}
          </button>
        </h3>
        {events.length > 0 && (
          <ol className="grid content-start gap-1">
            {events.map((event) => renderEvent(event, view === "month"))}
          </ol>
        )}
      </section>
    </li>
  );
}
