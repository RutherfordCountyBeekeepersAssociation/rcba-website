// Public Square identifiers. Safe to commit; the access token stays
// server-side in the Cloudflare Worker.
//
// Fill these in after creating the Square sandbox application + location.
// Prod values are swapped in at build time via VITE_SQUARE_* env vars.

export const SQUARE_APP_ID = import.meta.env.VITE_SQUARE_APP_ID ?? "sandbox-sq0idb-PLACEHOLDER";
export const SQUARE_LOCATION_ID = import.meta.env.VITE_SQUARE_LOCATION_ID ?? "PLACEHOLDER";
export const SQUARE_SDK_URL =
  import.meta.env.VITE_SQUARE_ENV === "production"
    ? "https://web.squarecdn.com/v1/square.js"
    : "https://sandbox.web.squarecdn.com/v1/square.js";

export const WORKER_SUBMIT_URL = import.meta.env.VITE_WORKER_SUBMIT_URL ?? "/api/submit";
