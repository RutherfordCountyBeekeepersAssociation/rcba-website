import { useEffect, useState } from "react";

export type BeeSchoolSeats = {
  used: number;
  total: number;
  remaining: number;
  updatedAt: string;
};

export type SeatsState =
  | { status: "loading" }
  | { status: "loaded"; seats: BeeSchoolSeats }
  | { status: "error" };

// Seat-count tiers, picked top-down. First tier whose `when` matches wins.
// Tones: "urgent" renders in the accent color, anything else stays neutral.
type Tone = "urgent" | "neutral";
type Tier = { when: (remaining: number, total: number) => boolean; text: (remaining: number, total: number) => string; tone: Tone };

const TIERS: Tier[] = [
  { when: (r) => r <= 0, tone: "urgent", text: () => "Class is full — email for the waitlist" },
  { when: (r) => r <= 3, tone: "urgent", text: (r) => `Last chance — ${r} ${seat(r)} ${remain(r)}` },
  { when: (r) => r <= 7, tone: "urgent", text: (r) => `Only ${r} ${seat(r)} left — register today` },
  { when: (r) => r <= 15, tone: "neutral", text: (r, t) => `Filling up — ${r} of ${t} seats left` },
  { when: (r) => r <= 30, tone: "neutral", text: (r, t) => `${r} of ${t} seats available` },
  { when: () => true, tone: "neutral", text: (r, t) => `Registration is open — ${r} of ${t} seats` },
];

const seat = (n: number) => (n === 1 ? "seat" : "seats");
const remain = (n: number) => (n === 1 ? "remains" : "remain");

// Live counts straight from the Worker, which reads the Native tab of the
// registrations Sheet. On fetch failure the hook returns "error" and
// callers should close registration rather than guess at availability.
const SEATS_URL = "/api/seats";

const fetchSeats = async (url: string, signal: AbortSignal): Promise<BeeSchoolSeats> => {
  const res = await fetch(url, { signal, cache: "no-cache" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

export const useBeeSchoolSeats = (): SeatsState => {
  const [state, setState] = useState<SeatsState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    fetchSeats(SEATS_URL, controller.signal)
      .then((data: BeeSchoolSeats) => setState({ status: "loaded", seats: data }))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setState({ status: "error" });
      });
    return () => controller.abort();
  }, []);

  return state;
};

export const getSeatsMessage = (state: SeatsState): { text: string; tone: Tone } => {
  if (state.status !== "loaded") return { text: "Seats are limited — register early", tone: "neutral" };
  const { remaining, total } = state.seats;
  const tier = TIERS.find((t) => t.when(remaining, total))!;
  return { text: tier.text(remaining, total), tone: tier.tone };
};
