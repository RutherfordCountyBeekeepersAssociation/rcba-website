#!/usr/bin/env node
// Fetches Bee School 2027 registrations from Jotform and writes a seat-count
// summary to public/bee-school-seats.json. Run from the repo root.
//
// Required env:
//   JOTFORM_API_KEY   Jotform API key (Settings → API in Jotform)
//
// Counting rules: a submission whose selected product name contains "family"
// (case-insensitive) counts as 2 seats; anything else counts as 1. If a
// submission can't be classified, it defaults to 1 seat and a warning is logged
// so you can inspect the Action run.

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

const url = new URL(`https://api.jotform.com/form/${FORM_ID}/submissions`);
url.searchParams.set("apiKey", apiKey);
url.searchParams.set("limit", "1000");
// Only count paid, non-deleted registrations.
url.searchParams.set("filter", JSON.stringify({ status: "ACTIVE" }));

const response = await fetch(url);
if (!response.ok) {
  console.error(`Jotform API ${response.status}: ${await response.text()}`);
  process.exit(1);
}
const payload = await response.json();
const submissions = payload.content ?? [];

let used = 0;
let individuals = 0;
let families = 0;
let unclassified = 0;

for (const sub of submissions) {
  const productText = extractProductText(sub).toLowerCase();
  if (productText.includes("family")) {
    families += 1;
    used += 2;
  } else if (productText.includes("individual")) {
    individuals += 1;
    used += 1;
  } else {
    unclassified += 1;
    used += 1;
    console.warn(`Could not classify submission ${sub.id}; defaulting to 1 seat. Product text: ${productText || "(empty)"}`);
  }
}

const data = {
  used,
  total: MAX_SEATS,
  remaining: Math.max(0, MAX_SEATS - used),
  individuals,
  families,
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

function extractProductText(submission) {
  // Jotform payment-field answers are nested and the exact shape varies by form
  // type. Flatten everything to a string and let the caller substring-match.
  const parts = [];
  const walk = (value) => {
    if (value == null) return;
    if (typeof value === "string" || typeof value === "number") {
      parts.push(String(value));
      return;
    }
    if (Array.isArray(value)) {
      value.forEach(walk);
      return;
    }
    if (typeof value === "object") {
      Object.values(value).forEach(walk);
    }
  };
  for (const answer of Object.values(submission.answers ?? {})) {
    if (answer?.type?.startsWith("control_payment") || answer?.answer?.paymentArray || answer?.answer?.products) {
      walk(answer.answer);
    }
  }
  return parts.join(" ");
}

function stripUpdatedAt(text) {
  return text.replace(/"updatedAt":\s*"[^"]*",?\s*/g, "");
}
