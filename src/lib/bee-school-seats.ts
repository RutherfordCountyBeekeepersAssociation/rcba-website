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

// Pull the live JSON straight from GitHub so cron-committed seat updates
// show up without waiting for a site redeploy. Falls back to the copy
// bundled with the build if the raw fetch fails (offline, CORS hiccup, etc).
const LIVE_URL = "https://raw.githubusercontent.com/RutherfordCountyBeekeepersAssociation/rcba-website/main/public/bee-school-seats.json";
const FALLBACK_URL = "/bee-school-seats.json";

const fetchSeats = async (url: string, signal: AbortSignal): Promise<BeeSchoolSeats> => {
  const res = await fetch(url, { signal, cache: "no-cache" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

export const useBeeSchoolSeats = (): SeatsState => {
  const [state, setState] = useState<SeatsState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    fetchSeats(LIVE_URL, controller.signal)
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") throw error;
        return fetchSeats(FALLBACK_URL, controller.signal);
      })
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
