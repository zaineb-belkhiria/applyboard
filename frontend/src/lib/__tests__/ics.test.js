import { describe, expect, it } from "vitest";
import { buildIcs } from "../ics";

describe(".ics calendar export", () => {
  const ics = buildIcs([
    { id: "a1-interview", date: new Date(2026, 11, 16), title: "Interview: Acme, Inc.", description: "Backend Intern\nRoom 2; floor 3", url: "https://example.com/a1" },
  ]);
  const lines = ics.split("\r\n");

  it("is a valid calendar with one event", () => {
    expect(lines[0]).toBe("BEGIN:VCALENDAR");
    expect(lines.at(-1)).toBe("END:VCALENDAR");
    expect(lines.filter((l) => l === "BEGIN:VEVENT")).toHaveLength(1);
    expect(ics).toContain("\r\n"); // the format needs Windows line breaks
  });

  it("makes a whole-day event (ends the next day)", () => {
    expect(lines).toContain("DTSTART;VALUE=DATE:20261216");
    expect(lines).toContain("DTEND;VALUE=DATE:20261217");
  });

  it("escapes commas, semicolons and new lines", () => {
    expect(lines).toContain("SUMMARY:Interview: Acme\\, Inc.");
    expect(lines).toContain("DESCRIPTION:Backend Intern\\nRoom 2\\; floor 3");
  });

  it("goes to the next month and year correctly", () => {
    const nye = buildIcs([{ id: "x", date: new Date(2026, 11, 31), title: "Deadline", description: "" }]);
    expect(nye).toContain("DTEND;VALUE=DATE:20270101");
  });
});
