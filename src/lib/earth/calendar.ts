import { TABLE_RUN } from "./table";

/** Twelve month-calendars. October opens the year. September closes it. */
export const CALENDARS = 12;

const MONTHS = [
  "October",
  "November",
  "December",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
] as const;

/** 1 = October … 12 = September. */
export function fiscalMonth(ts: number): number {
  return ((new Date(ts).getMonth() + 3) % 12) + 1;
}

/** The year is named for the September that ends it. */
export function fiscalYear(ts: number): number {
  const d = new Date(ts);
  return d.getMonth() >= 9 ? d.getFullYear() + 1 : d.getFullYear();
}

export function monthNameAt(index: number): string {
  return MONTHS[index - 1] ?? "";
}

/** Fiscal year, then month. October is 01. September is 12. */
export function monthKey(ts: number): string {
  return `${fiscalYear(ts)}-${String(fiscalMonth(ts)).padStart(2, "0")}`;
}

export function formatMonth(key: string): string {
  const [year, month] = key.split("-");
  const name = monthNameAt(Number(month));
  if (!name) return key;
  return `${name} ${year ?? ""}`.trim();
}

export function fiscalMonthName(ts: number): string {
  return monthNameAt(fiscalMonth(ts)) || "September";
}

/** The month's piece of the table: parallel multiple 7n. */
export function monthMultiple(month: number): number {
  return TABLE_RUN * month;
}

/** Sum of the twelve multiples, divided by the twelve calendars. */
export function calendarValueId(): number {
  let sum = 0;
  for (let month = 1; month <= CALENDARS; month++) sum += monthMultiple(month);
  return sum / CALENDARS;
}

export function calendarIdLabel(): string {
  const sum = calendarValueId() * CALENDARS;
  return `${sum} ÷ ${CALENDARS} = ${calendarValueId()}`;
}
