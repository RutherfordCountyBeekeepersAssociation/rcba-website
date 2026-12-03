import { describe, expect, test } from "bun:test";
import { getJotformHeight, getSchoolCountdown, SCHOOL_2027 } from "./bee-school-2027";

describe("2027 school rules", () => {
  test("classes are at the requested ICC address", () => {
    expect(SCHOOL_2027.address).toBe("286 ICC Loop Rd, Spindale, NC 28160");
  });
  test("maps use the full building address with spaced I C C", () => {
    expect(SCHOOL_2027.mapAddress).toBe("Engineering Technology & Workforce Development Building, 286 I C C Loop Rd, Spindale, NC 28160");
  });
  test("classes meet in the requested building and room", () => {
    expect(SCHOOL_2027.building).toBe("Engineering Technology & Workforce Development Building");
    expect(SCHOOL_2027.room).toBe("215A");
  });
  test("mail-in forms go to last year's registration address", () => {
    expect(SCHOOL_2027.mailingAddress).toBe("459 Railroad Ave., Rutherfordton, NC 28139");
  });
  test("starts at 8 AM Eastern on January 16", () => {
    expect(SCHOOL_2027.startsAt).toBe("2027-01-16T13:00:00Z");
    expect(new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "numeric" }).format(new Date(SCHOOL_2027.startsAt))).toBe("8:00 AM");
  });
  test("counts down the four time units", () => {
    const now = Date.parse(SCHOOL_2027.startsAt) - (86400 + 2 * 3600 + 3 * 60 + 4) * 1000;
    expect(getSchoolCountdown(now)).toEqual({ hasStarted: false, days: 1, hours: 2, minutes: 3, seconds: 4 });
  });
  test("does not start early during the final second", () => {
    expect(getSchoolCountdown(Date.parse(SCHOOL_2027.startsAt) - 1)).toEqual({ hasStarted: false, days: 0, hours: 0, minutes: 0, seconds: 1 });
  });
  test("changes to in-session at the exact start", () => {
    expect(getSchoolCountdown(Date.parse(SCHOOL_2027.startsAt))).toEqual({ hasStarted: true, days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
  test("never shows negative units after the start", () => {
    expect(getSchoolCountdown(Date.parse(SCHOOL_2027.startsAt) + 100000)).toEqual({ hasStarted: true, days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
  test("individual tuition is $75", () => { expect(SCHOOL_2027.individualPrice).toBe(75); });
  test("family tuition is $140 for two people", () => {
    expect(SCHOOL_2027.familyPrice).toBe(140);
    expect(SCHOOL_2027.familySize).toBe(2);
  });
  test("has the four requested Saturdays", () => {
    expect(SCHOOL_2027.dates).toEqual(["January 16, 2027", "January 23, 2027", "January 30, 2027", "February 6, 2027"]);
  });
  test("make-up date is February 13", () => { expect(SCHOOL_2027.makeupDate).toBe("February 13, 2027"); });
  test("classroom schedule is 8 AM to Noon for 16 hours", () => {
    expect(SCHOOL_2027.time).toBe("8 AM to Noon");
    expect(SCHOOL_2027.classroomHours).toBe(16);
  });
  test("accepts Jotform height messages, not scripts or other forms", () => {
    expect(getJotformHeight("setHeight:2140:263347062995063")).toBe(2140);
    expect(getJotformHeight("setHeight:1800")).toBe(1800);
    expect(getJotformHeight("setHeight:2100:9999")).toBeNull();
    expect(getJotformHeight("loadScript:https://example.com")).toBeNull();
    expect(getJotformHeight("setHeight:-10")).toBeNull();
    expect(getJotformHeight({ height: 1800 })).toBeNull();
  });
});