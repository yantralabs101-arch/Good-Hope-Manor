export type CalendarView = "day" | "week" | "month";

export function getLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseCalendarDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function getCalendarDays(
  dateKey: string,
  view: CalendarView,
): Date[] {
  const selectedDate = parseCalendarDateKey(dateKey);
  if (view === "day") return [selectedDate];

  if (view === "week") {
    const firstDay = new Date(selectedDate);
    firstDay.setDate(firstDay.getDate() - firstDay.getDay());
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(firstDay);
      date.setDate(firstDay.getDate() + index);
      return date;
    });
  }

  const firstOfMonth = new Date(
    selectedDate.getFullYear(),
    selectedDate.getMonth(),
    1,
  );
  const firstVisibleDay = new Date(firstOfMonth);
  firstVisibleDay.setDate(firstVisibleDay.getDate() - firstVisibleDay.getDay());
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(firstVisibleDay);
    date.setDate(firstVisibleDay.getDate() + index);
    return date;
  });
}

export function getCalendarRange(
  dateKey: string,
  view: CalendarView,
): { start: Date; end: Date } {
  const days = getCalendarDays(dateKey, view);
  const start = new Date(days[0]);
  start.setHours(0, 0, 0, 0);
  const end = new Date(days[days.length - 1]);
  end.setDate(end.getDate() + 1);
  end.setHours(0, 0, 0, 0);
  return { start, end };
}

export function shiftCalendarDate(
  dateKey: string,
  view: CalendarView,
  amount: number,
): string {
  const date = parseCalendarDateKey(dateKey);
  if (view === "day") {
    date.setDate(date.getDate() + amount);
  } else if (view === "week") {
    date.setDate(date.getDate() + amount * 7);
  } else {
    const dayOfMonth = date.getDate();
    date.setDate(1);
    date.setMonth(date.getMonth() + amount);
    const lastDayOfMonth = new Date(
      date.getFullYear(),
      date.getMonth() + 1,
      0,
    ).getDate();
    date.setDate(Math.min(dayOfMonth, lastDayOfMonth));
  }
  return getLocalDateKey(date);
}

export function formatCalendarDate(
  date: Date,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat("en-US", options).format(date);
}

export function formatCalendarPeriod(
  dateKey: string,
  view: CalendarView,
): string {
  const days = getCalendarDays(dateKey, view);
  if (view === "month") {
    return formatCalendarDate(parseCalendarDateKey(dateKey), {
      month: "long",
      year: "numeric",
    });
  }
  if (view === "day") {
    return formatCalendarDate(days[0], {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }
  return `${formatCalendarDate(days[0], { month: "short", day: "numeric" })} – ${formatCalendarDate(days[6], { month: "short", day: "numeric", year: "numeric" })}`;
}
