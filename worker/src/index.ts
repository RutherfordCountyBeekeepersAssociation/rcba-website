import { handleSubmit } from "./submit";
import { readSeats } from "./seats";
import { BUILD_SHA, BUILD_TIME } from "./build-info";

export interface Env {
  SQUARE_ENV: "sandbox" | "production";
  SQUARE_LOCATION_ID: string;
  SQUARE_ACCESS_TOKEN: string;
  GOOGLE_SHEET_ID: string;
  GOOGLE_SA_EMAIL: string;
  GOOGLE_SA_PRIVATE_KEY: string;
  RESEND_API_KEY: string;
  RESEND_FROM_EMAIL: string;
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === "/api/submit" && req.method === "POST") {
      return handleSubmit(req, env);
    }
    if (url.pathname === "/api/seats" && req.method === "GET") {
      try {
        const seats = await readSeats(env);
        return json(seats);
      } catch (e: unknown) {
        return json({ error: e instanceof Error ? e.message : "seats read failed" }, 500);
      }
    }
    if (url.pathname === "/api/health") return json({ ok: true, sha: BUILD_SHA, builtAt: BUILD_TIME });
    return json({ error: "not found" }, 404);
  },
};

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}
