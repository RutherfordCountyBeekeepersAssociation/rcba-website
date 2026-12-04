#!/usr/bin/env node
// Fetches Bee School 2027 registrations from Jotform and writes a seat-count
// summary to public/bee-school-seats.json. Run from the repo root.
//
// Required env:
//   JOTFORM_API_KEY   Jotform API key (Settings → API in Jotform)
//
// Counting rules:
//   * Products are classified by name: anything matching /family|2 ?people/i
//     counts as 2 seats per purchase, everything else as 1.
//   * A submission is counted only if its payment field has a paymentArray
//     with an order status of PAID (Jotform decrements its own stock on the
//     same signal, so our count tracks Jotform's stock).
//   * ACTIVE-only filter — manually deleted submissions in Jotform drop off.

import { writeFile, readFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const FORM_ID = "263347062995063";
const MAX_SEATS = 40;
const OUT_PATH = resolve(fileURLToPath(import.meta.url), "../../public/bee-school-seats.json");

const apiKey = process.env.JOTFORM_API_KEY;
if (!apiKey) {
  console.error("JOTFORM_API_KEY is not set");
  process.exit(1);
}

const paymentInfo = await jotform(`form/${FORM_ID}/payment-info`);
const paymentQid = String(paymentInfo.question_id);
const seatsPerPid = new Map();
for (const product of paymentInfo.products ?? []) {
  const isFamily = /family|2 ?people|two/i.test(product.name ?? "");
  seatsPerPid.set(String(product.pid), { name: product.name, seats: isFamily ? 2 : 1 });
}
console.log("Product → seats map:", Object.fromEntries(seatsPerPid));

const submissionsResp = await jotform(`form/${FORM_ID}/submissions`, { limit: "1000", filter: JSON.stringify({ status: "ACTIVE" }) });
const submissions = submissionsResp ?? [];

let used = 0;
let paid = 0;
let skippedUnpaid = 0;
let unclassified = 0;

for (const sub of submissions) {
  const field = sub.answers?.[paymentQid];
  const answer = field?.answer;
  const orderStatus = answer?.paymentArray ? safeJson(answer.paymentArray)?.order?.status : null;
  if (orderStatus !== "PAID") {
    skippedUnpaid += 1;
    continue;
  }
  const selected = safeJson(answer?.["0"]);
  const pid = selected?.id ? String(selected.id) : null;
  const product = pid ? seatsPerPid.get(pid) : null;
  if (!product) {
    unclassified += 1;
    used += 1;
    console.warn(`Could not classify paid submission ${sub.id} (pid=${pid}); defaulting to 1 seat.`);
    continue;
  }
  paid += 1;
  used += product.seats;
}

const data = {
  used,
  total: MAX_SEATS,
  remaining: Math.max(0, MAX_SEATS - used),
  paid,
  skippedUnpaid,
  unclassified,
  updatedAt: new Date().toISOString(),
};

console.log(JSON.stringify(data, null, 2));

await mkdir(dirname(OUT_PATH), { recursive: true });
const next = JSON.stringify(data, null, 2) + "\n";
const prev = await readFile(OUT_PATH, "utf8").catch(() => "");
// Ignore updatedAt when deciding if the file changed, so we don't churn commits
// on identical seat counts.
if (stripUpdatedAt(prev) === stripUpdatedAt(next)) {
  console.log("No change in seat counts; leaving file untouched.");
  process.exit(0);
}
await writeFile(OUT_PATH, next);
console.log(`Wrote ${OUT_PATH}`);

async function jotform(path, params = {}) {
  const url = new URL(`https://api.jotform.com/${path}`);
  url.searchParams.set("apiKey", apiKey);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const response = await fetch(url);
  if (!response.ok) {
    console.error(`Jotform ${path} -> ${response.status}: ${await response.text()}`);
    process.exit(1);
  }
  const payload = await response.json();
  return payload.content;
}

function safeJson(value) {
  if (typeof value !== "string") return null;
  try { return JSON.parse(value); } catch { return null; }
}

function stripUpdatedAt(text) {
  return text.replace(/"updatedAt":\s*"[^"]*",?\s*/g, "");
}
