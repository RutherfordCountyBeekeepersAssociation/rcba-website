export const SCHOOL_2027 = {
  startsAt: "2027-01-16T13:00:00Z",
  dates: ["January 16, 2027", "January 23, 2027", "January 30, 2027", "February 6, 2027"],
  makeupDate: "February 13, 2027",
  time: "8 AM to Noon",
  classroomHours: 16,
  location: "Isothermal Community College",
  building: "Engineering Technology & Workforce Development Building",
  room: "215A",
  address: "286 ICC Loop Rd, Spindale, NC 28160",
  mapAddress: "Engineering Technology & Workforce Development Building, 286 I C C Loop Rd, Spindale, NC 28160",
  mailingAddress: "459 Railroad Ave., Rutherfordton, NC 28139",
  individualPrice: 75,
  familyPrice: 140,
  familySize: 2,
  maxSeats: 40,
} as const;

export function getSchoolCountdown(now: number) {
  const remaining = Math.max(0, Math.ceil((Date.parse(SCHOOL_2027.startsAt) - now) / 1000));
  return {
    hasStarted: now >= Date.parse(SCHOOL_2027.startsAt),
    days: Math.floor(remaining / 86400),
    hours: Math.floor((remaining % 86400) / 3600),
    minutes: Math.floor((remaining % 3600) / 60),
    seconds: remaining % 60,
  };
}