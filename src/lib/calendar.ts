import type { Wedding, WeddingEvent } from "./types";
import { coupleLine, venueOf } from "./format";

export type CalendarInput = {
  id: string;
  title: string;
  date: string; // yyyy-mm-dd
  /** start time in IST, "HH:MM" */
  start: string;
  /** length of the calendar block in hours (events run "onwards", so this is a gentle estimate) */
  hours: number;
  details: string;
  location: string;
};

export function fromEvent(e: WeddingEvent, w: Wedding): CalendarInput {
  const v = venueOf(w, e.venue);
  return {
    id: `${w.slug.replace(/\//g, "-")}-${e.id}`,
    title: `${e.title} — ${coupleLine(w)}`,
    date: e.date,
    start: e.start,
    hours: 4,
    details: `${e.description}\n\n${e.time} · ${w.hashtag}`,
    location: v.address.startsWith(v.name) ? v.address : `${v.name}, ${v.address}`,
  };
}

/** IST date + time → UTC stamp like 20270227T130000Z (works in every calendar app). */
function utcStamp(date: string, time: string, addHours = 0) {
  const d = new Date(`${date}T${time}:00+05:30`);
  d.setTime(d.getTime() + addHours * 3_600_000);
  return d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
}

export function googleCalendarUrl(c: CalendarInput) {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: c.title,
    dates: `${utcStamp(c.date, c.start)}/${utcStamp(c.date, c.start, c.hours)}`,
    details: c.details,
    location: c.location,
    ctz: "Asia/Kolkata",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");

export function icsContent(items: CalendarInput[]) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Softmond Weddings//Wedding Invitation//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    ...items.flatMap((c) => [
      "BEGIN:VEVENT",
      `UID:${c.id}@softmond-weddings`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${utcStamp(c.date, c.start)}`,
      `DTEND:${utcStamp(c.date, c.start, c.hours)}`,
      `SUMMARY:${esc(c.title)}`,
      `DESCRIPTION:${esc(c.details)}`,
      `LOCATION:${esc(c.location)}`,
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
  ];
  return lines.join("\r\n");
}

export function downloadIcs(items: CalendarInput[], filename: string) {
  const blob = new Blob([icsContent(items)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
