import type { Env } from "./index";
import { json } from "./index";
import { SCHOOL_2027_PRICING, type RegistrationType } from "./pricing";
import { appendRow } from "./sheets";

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
  referral: string;
  cardToken: string;
  idempotencyKey: string;
}

export async function handleSubmit(req: Request, env: Env): Promise<Response> {
  const started = Date.now();
  let payload: SubmitPayload;
  try {
    payload = (await req.json()) as SubmitPayload;
  } catch {
    console.log(JSON.stringify({ event: "submit", ok: false, stage: "parse_json" }));
    return json({ error: "invalid json" }, 400);
  }

  const err = validate(payload);
  if (err) {
    console.log(JSON.stringify({ event: "submit", ok: false, stage: "validate", reason: err, type: payload.registrationType, email: payload.attendees?.[0]?.email }));
    return json({ error: err }, 400);
  }

  // Server-side price — never trust the client.
  const amountCents = SCHOOL_2027_PRICING[payload.registrationType];

  const a1 = payload.attendees[0];
  const a2 = payload.attendees[1];
  const lineItemName =
    payload.registrationType === "family"
      ? "Family Registration (2 people)"
      : "Individual Registration";
  const noteParts = [
    `Bee School 2027`,
    `${a1.firstName} ${a1.lastName} <${a1.email}>`,
  ];
  if (a2) noteParts.push(`+ ${a2.firstName} ${a2.lastName} <${a2.email}>`);
  const note = noteParts.join(" — ");

  const order = await createOrder(env, {
    lineItemName,
    amountCents,
    idempotencyKey: `${payload.idempotencyKey}-order`,
    note,
  });
  if (!order.ok) {
    console.log(JSON.stringify({ event: "submit", ok: false, stage: "square_order", type: payload.registrationType, email: a1.email, amountCents, detail: order.detail, ms: Date.now() - started }));
    return json({ error: "order_failed", detail: order.detail }, 502);
  }

  const charge = await chargeSquare(env, {
    token: payload.cardToken,
    amountCents,
    orderId: order.orderId,
    idempotencyKey: `${payload.idempotencyKey}-payment`,
    buyerEmail: a1.email,
    note,
  });
  if (!charge.ok) {
    console.log(JSON.stringify({ event: "submit", ok: false, stage: "square_charge", type: payload.registrationType, email: a1.email, amountCents, detail: charge.detail, ms: Date.now() - started }));
    return json({ error: "payment_failed", detail: charge.detail }, 402);
  }

  // Charge succeeded — never fail the response on a Sheets error, or the
  // caller might retry and the idempotency key change could re-charge.
  let sheetsWarning: string | null = null;
  try {
    await appendRow(env, buildRow(payload, amountCents, charge.paymentId));
  } catch (e: unknown) {
    sheetsWarning = e instanceof Error ? e.message : "sheets append failed";
  }

  let emailWarning: string | null = null;
  if (charge.receiptUrl) {
    try {
      emailWarning = await sendReceiptEmail(env, {
        to: a1.email,
        firstName: a1.firstName,
        receiptUrl: charge.receiptUrl,
        registrationType: payload.registrationType,
      });
    } catch (e: unknown) {
      emailWarning = e instanceof Error ? e.message : "email send failed";
    }
  } else {
    emailWarning = "no receipt_url from square";
  }

  console.log(JSON.stringify({
    event: "submit",
    ok: true,
    type: payload.registrationType,
    email: a1.email,
    amountCents,
    paymentId: charge.paymentId,
    sheetsWarning,
    emailWarning,
    ms: Date.now() - started,
  }));

  return json({ ok: true, paymentId: charge.paymentId, receiptUrl: charge.receiptUrl, sheetsWarning, emailWarning });
}

function buildRow(p: SubmitPayload, amountCents: number, paymentId: string): string[] {
  const a1 = p.attendees[0];
  const a2 = p.attendees[1];
  const dollars = (amountCents / 100).toFixed(2);
  const product =
    p.registrationType === "family"
      ? `Family Registration (2 people) ($${dollars})`
      : `Individual Registration ($${dollars})`;
  const blank = (s: string | undefined) => s ?? "";
  return [
    product,                                    // A: Registration Type: Products
    "Paid",                                     // B: Registration Type: Payer Info
    a1.firstName,                               // C: Name - First Name
    a1.lastName,                                // D: Name - Last Name
    a1.email,                                   // E: Email
    a1.address1,                                // F: Address - Street Address
    blank(a1.address2),                         // G: Address - Street Address Line 2
    a1.city,                                    // H: Address - City
    a1.state,                                   // I: Address - State / Province
    a1.postal,                                  // J: Address - Postal / Zip Code
    a1.phone,                                   // K: Phone Number
    blank(a2?.firstName),                       // L: Add'l First Name
    blank(a2?.lastName),                        // M: Add'l Last Name
    blank(a2?.email),                           // N: Add'l Email
    blank(a2?.address1),                        // O: Add'l Street Address
    blank(a2?.address2),                        // P: Add'l Street Address Line 2
    blank(a2?.city),                            // Q: Add'l City
    blank(a2?.state),                           // R: Add'l State / Province
    blank(a2?.postal),                          // S: Add'l Postal / Zip
    blank(a2?.phone),                           // T: Add'l Phone
    p.referral,                                 // U: How did you hear
    paymentId,                                  // V: Submission ID (Square payment ID)
  ];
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

function squareBase(env: Env): string {
  return env.SQUARE_ENV === "production"
    ? "https://connect.squareup.com"
    : "https://connect.squareupsandbox.com";
}

function squareHeaders(env: Env): HeadersInit {
  return {
    Authorization: `Bearer ${env.SQUARE_ACCESS_TOKEN}`,
    "Content-Type": "application/json",
    "Square-Version": "2024-10-17",
  };
}

interface CreateOrderInput {
  lineItemName: string;
  amountCents: number;
  idempotencyKey: string;
  note: string;
}

async function createOrder(env: Env, input: CreateOrderInput) {
  const res = await fetch(`${squareBase(env)}/v2/orders`, {
    method: "POST",
    headers: squareHeaders(env),
    body: JSON.stringify({
      idempotency_key: input.idempotencyKey,
      order: {
        location_id: env.SQUARE_LOCATION_ID,
        line_items: [
          {
            name: input.lineItemName,
            quantity: "1",
            base_price_money: { amount: input.amountCents, currency: "USD" },
            note: input.note,
          },
        ],
      },
    }),
  });
  const body: any = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false as const, detail: body.errors ?? body };
  return { ok: true as const, orderId: body.order?.id as string };
}

interface ChargeInput {
  token: string;
  amountCents: number;
  orderId: string;
  idempotencyKey: string;
  buyerEmail: string;
  note: string;
}

async function chargeSquare(env: Env, input: ChargeInput) {
  const res = await fetch(`${squareBase(env)}/v2/payments`, {
    method: "POST",
    headers: squareHeaders(env),
    body: JSON.stringify({
      source_id: input.token,
      idempotency_key: input.idempotencyKey,
      amount_money: { amount: input.amountCents, currency: "USD" },
      location_id: env.SQUARE_LOCATION_ID,
      order_id: input.orderId,
      buyer_email_address: input.buyerEmail,
      note: input.note,
    }),
  });
  const body: any = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false as const, detail: body.errors ?? body };
  return {
    ok: true as const,
    paymentId: body.payment?.id as string,
    receiptUrl: body.payment?.receipt_url as string | undefined,
  };
}

interface ReceiptEmailInput {
  to: string;
  firstName: string;
  receiptUrl: string;
  registrationType: RegistrationType;
}

async function sendReceiptEmail(env: Env, input: ReceiptEmailInput): Promise<string | null> {
  if (!env.RESEND_API_KEY || !env.RESEND_FROM_EMAIL) return "resend not configured";
  const regLabel = input.registrationType === "family" ? "Family" : "Individual";
  const subject = "Your Bee School 2027 receipt";
  const text = `Hi ${input.firstName},

Thanks for registering for Rutherford County Beekeepers Association's Bee School 2027 (${regLabel} registration). Your payment went through — here's your Square receipt:

${input.receiptUrl}

Classes begin Saturday, January 16, 2027 at Isothermal Community College. We'll be in touch with more details before then.

Questions? Email rutherfordcountyncbeekeepers@gmail.com. (Replies to this message are not monitored.)

— Rutherford County Beekeepers Association`;
  const html = `<p>Hi ${escapeHtml(input.firstName)},</p>
<p>Thanks for registering for Rutherford County Beekeepers Association's Bee School 2027 (${regLabel} registration). Your payment went through — here's your Square receipt:</p>
<p><a href="${escapeAttr(input.receiptUrl)}">View your Square receipt</a></p>
<p>Classes begin Saturday, January 16, 2027 at Isothermal Community College. We'll be in touch with more details before then.</p>
<p>Questions? Email <a href="mailto:rutherfordcountyncbeekeepers@gmail.com">rutherfordcountyncbeekeepers@gmail.com</a>. <em>(Replies to this message are not monitored.)</em></p>
<p>— Rutherford County Beekeepers Association</p>`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.RESEND_FROM_EMAIL,
      to: [input.to],
      subject,
      text,
      html,
    }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    return `resend ${res.status}: ${detail.slice(0, 200)}`;
  }
  return null;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeAttr(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}
