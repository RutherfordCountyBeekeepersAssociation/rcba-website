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

// Trigger a "running low" message well before the class is full so people
// still have time to register.
const LOW_THRESHOLD = 10;

export const useBeeSchoolSeats = (): SeatsState => {
  const [state, setState] = useState<SeatsState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    fetch("/bee-school-seats.json", { signal: controller.signal, cache: "no-cache" })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((data: BeeSchoolSeats) => setState({ status: "loaded", seats: data }))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setState({ status: "error" });
      });
    return () => controller.abort();
  }, []);

  return state;
};

export const getSeatsMessage = (state: SeatsState): { text: string; tone: "urgent" | "warm" | "neutral" } => {
  if (state.status !== "loaded") return { text: "Seats are limited — register early", tone: "warm" };
  const { remaining, total } = state.seats;
  if (remaining <= 0) return { text: "Class is full — join the waitlist by email", tone: "urgent" };
  if (remaining <= LOW_THRESHOLD) return { text: `Only ${remaining} of ${total} seats left`, tone: "urgent" };
  return { text: `${remaining} of ${total} seats available`, tone: "neutral" };
};
