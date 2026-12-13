// Builds a .ics calendar file (the format Google Calendar, Outlook and Apple Calendar import)
// Each event is a whole-day event: { date, title, description, url }

const pad = (n) => String(n).padStart(2, "0");
const day = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
// Commas, semicolons and new lines must be escaped in .ics text
const esc = (text = "") => String(text).replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\n/g, "\\n");

export function buildIcs(events) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ApplyBoard//EN", "CALSCALE:GREGORIAN"];
  for (const e of events) {
    const start = new Date(e.date);
    const end = new Date(start);
    end.setDate(end.getDate() + 1); // whole-day event: ends the next day
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.id}@applyboard`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${day(start)}`,
      `DTEND;VALUE=DATE:${day(end)}`,
      `SUMMARY:${esc(e.title)}`,
      `DESCRIPTION:${esc(e.description)}`,
      ...(e.url ? [`URL:${e.url}`] : []),
      "END:VEVENT"
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n"); // .ics files use Windows-style line breaks
}

// Makes the browser download a text file
export function downloadFile(name, content, type = "text/calendar") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  URL.revokeObjectURL(url);
}
