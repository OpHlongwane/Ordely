// Dates are stored as "YYYY-MM-DD" text
export const toDay = (date = new Date()) => date.toLocaleDateString("en-CA");

const rank = { high: 0, medium: 1, low: 2 };

// Order: earliest due date first (so missed leads), then priority
export const byUrgency = (a, b) =>
  (a.due || "9999").localeCompare(b.due || "9999") || rank[a.priority] - rank[b.priority];

// Stacks tasks one after another from your start time, using their hours
export function timeSlots(tasks, start) {
  const [h, m] = start.split(":").map(Number);
  let mins = h * 60 + m;
  const clock = (t) =>
    `${String(Math.floor(t / 60) % 24).padStart(2, "0")}:${String(Math.round(t % 60)).padStart(2, "0")}`;
  return Object.fromEntries(
    tasks.map((t) => {
      const from = mins;
      mins += Number(t.hours || 0) * 60;
      return [t.id, `${clock(from)} to ${clock(mins)}`];
    })
  );
}

// Downloads a calendar file with 4 alerts before the deadline
export function downloadReminder(title, deadline) {
  const stamp = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const name = title.replace(/[\\,;]/g, "\\$&");
  const alarms = ["-P1D", "-PT2H", "-PT1H", "-PT30M"].flatMap((t) => [
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${name}`, `TRIGGER:${t}`, "END:VALARM",
  ]);
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//DontLetMeForget//EN", "BEGIN:VEVENT",
    `UID:${crypto.randomUUID()}`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(new Date(deadline))}`, "DURATION:PT15M", `SUMMARY:Due: ${name}`,
    ...alarms, "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  link.download = "reminder.ics";
  link.click();
  URL.revokeObjectURL(link.href);
}
