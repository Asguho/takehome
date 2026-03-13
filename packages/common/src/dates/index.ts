export type LocalDateString = `${number}-${number}-${number}`;
export type IsoTimestampString = string;

const LOCAL_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY_IN_MS = 86_400_000;

export function isLocalDateString(value: string): value is LocalDateString {
  const match = LOCAL_DATE_RE.exec(value);
  if (!match) return false;

  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function parseLocalDate(value: string): Date {
  if (!isLocalDateString(value)) {
    throw new Error(`Invalid local date: ${value}`);
  }

  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function formatLocalDate(value: Date): LocalDateString {
  const year = value.getUTCFullYear().toString().padStart(4, "0");
  const month = (value.getUTCMonth() + 1).toString().padStart(2, "0");
  const day = value.getUTCDate().toString().padStart(2, "0");

  return `${year}-${month}-${day}` as LocalDateString;
}

export function addUtcDays(value: Date, days: number): Date {
  return new Date(value.getTime() + days * DAY_IN_MS);
}

export function getTodayLocalDate(now = new Date()): LocalDateString {
  const year = now.getUTCFullYear().toString().padStart(4, "0");
  const month = (now.getUTCMonth() + 1).toString().padStart(2, "0");
  const day = now.getUTCDate().toString().padStart(2, "0");

  return `${year}-${month}-${day}` as LocalDateString;
}

export function getTodayUtcDate(now = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}
