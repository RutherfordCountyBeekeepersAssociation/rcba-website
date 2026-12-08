import type { Env } from "./index";
import { json } from "./index";
import { SCHOOL_2027_PRICING, type RegistrationType } from "./pricing";

interface Attendee {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address1: string;
  address2?: string;
  city: string;
  state: string;
  postal: string;
}

interface SubmitPayload {
  registrationType: RegistrationType;
  attendees: Attendee[];
  referral: string[];
  cardToken: string;
  idempotencyKey: string;
}

export async function handleSubmit(req: Request, env: Env): Promise<Response> {
  let payload: SubmitPayload;
  try {
    payload = (await req.json()) as SubmitPayload;
  } catch {
    return json({ error: "invalid json" }, 400);
  }

  const err = validate(payload);
  if (err) return json({ error: err }, 400);

  // Server-side price — never trust the client.
  const amountCents = SCHOOL_2027_PRICING[payload.registrationType];

  const charge = await chargeSquare(env, {
    token: payload.cardToken,
    amountCents,
    idempotencyKey: payload.idempotencyKey,
    buyerEmail: payload.attendees[0].email,
    note: `Bee School 2027 — ${payload.registrationType}`,
  });
  if (!charge.ok) return json({ error: "payment_failed", detail: charge.detail }, 402);

  // TODO: append row to Google Sheet (env.GOOGLE_SHEET_ID).
  // TODO: send confirmation email (Resend) once account is set up.

  return json({ ok: true, paymentId: charge.paymentId });
}

function validate(p: SubmitPayload): string | null {
  if (p.registrationType !== "individual" && p.registrationType !== "family") return "bad registrationType";
  const expectedAttendees = p.registrationType === "family" ? 2 : 1;
  if (!Array.isArray(p.attendees) || p.attendees.length !== expectedAttendees) return "bad attendees length";
  for (const a of p.attendees) {
    if (!a.firstName || !a.lastName || !a.email || !a.phone) return "attendee missing field";
    if (!a.address1 || !a.city || !a.state || !a.postal) return "attendee missing address";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email)) return "invalid email";
  }
  if (typeof p.cardToken !== "string" || !p.cardToken) return "missing cardToken";
  if (typeof p.idempotencyKey !== "string" || p.idempotencyKey.length < 8) return "bad idempotencyKey";
  return null;
}

interface ChargeInput {
  token: string;
  amountCents: number;
  idempotencyKey: string;
  buyerEmail: string;
  note: string;
}

async function chargeSquare(env: Env, input: ChargeInput) {
  const base = env.SQUARE_ENV === "production" ? "https://connect.squareup.com" : "https://connect.squareupsandbox.com";
  const res = await fetch(`${base}/v2/payments`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.SQUARE_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
      "Square-Version": "2024-10-17",
    },
    body: JSON.stringify({
      source_id: input.token,
      idempotency_key: input.idempotencyKey,
      amount_money: { amount: input.amountCents, currency: "USD" },
      location_id: env.SQUARE_LOCATION_ID,
      buyer_email_address: input.buyerEmail,
      note: input.note,
    }),
  });
  const body: any = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false as const, detail: body.errors ?? body };
  return { ok: true as const, paymentId: body.payment?.id as string };
}
