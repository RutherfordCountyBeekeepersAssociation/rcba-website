import type { Env } from "./index";
import { getAccessToken } from "./sheets";

// Mirrors SCHOOL_2027.maxSeats in src/lib/bee-school-2027.ts.
const MAX_SEATS = 40;

export interface Seats {
  used: number;
  total: number;
  remaining: number;
  updatedAt: string;
}

export async function readSeats(env: Env): Promise<Seats> {
  const accessToken = await getAccessToken(env);
  const range = "Sheet1!B:B";
  const url =
    `https://sheets.googleapis.com/v4/spreadsheets/${env.GOOGLE_SHEET_ID}` +
    `/values/${encodeURIComponent(range)}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(`Sheets read failed: ${res.status} ${await res.text()}`);
  }
  const body = (await res.json()) as { values?: string[][] };
  const rows = (body.values ?? []).slice(1);
  const used = rows.reduce((sum, row) => {
    const type = (row[0] ?? "").toLowerCase();
    if (type === "family") return sum + 2;
    if (type === "individual") return sum + 1;
    return sum;
  }, 0);
  return {
    used,
    total: MAX_SEATS,
    remaining: Math.max(0, MAX_SEATS - used),
    updatedAt: new Date().toISOString(),
  };
}
