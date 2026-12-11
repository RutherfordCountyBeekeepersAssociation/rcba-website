import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import registrationPdf from "@/assets/2027-bee-school-registration.pdf.asset.json";
import { SCHOOL_2027 } from "@/lib/bee-school-2027";
import { getSeatsMessage, useBeeSchoolSeats } from "@/lib/bee-school-seats";
import { useSquareCard } from "@/lib/use-square-card";
import { WORKER_SUBMIT_URL } from "@/lib/square-config";

type RegistrationType = "individual" | "family";

interface Attendee {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  postal: string;
}

const emptyAttendee = (): Attendee => ({
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address1: "",
  address2: "",
  city: "",
  state: "",
  postal: "",
});

const REFERRAL_OPTIONS = [
  "RCBA website",
  "Social media",
  "Friend or family",
  "Beekeeping club or association",
  "Community event",
  "Search engine",
  "Other",
] as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatPhone(raw: string): string {
  const d = raw.replace(/\D/g, "").slice(0, 10);
  if (d.length === 0) return "";
  if (d.length <= 3) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

function digitsOnly(raw: string): string {
  return raw.replace(/\D/g, "");
}

function zipFormat(raw: string): string {
  return digitsOnly(raw).slice(0, 5);
}

function validateZip(v: string): string | null {
  return v.length === 5 ? null : "Enter a 5-digit ZIP";
}

function validateEmail(v: string): string | null {
  return EMAIL_RE.test(v) ? null : "Enter a valid email";
}

function validatePhone(v: string): string | null {
  return digitsOnly(v).length === 10 ? null : "Enter a 10-digit phone number";
}

function newIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export const BeeSchoolRegistrationForm = () => {
  const seats = useBeeSchoolSeats();
  const seatsMessage = getSeatsMessage(seats);

  const [registrationType, setRegistrationType] = useState<RegistrationType>("individual");
  const [attendees, setAttendees] = useState<Attendee[]>([emptyAttendee(), emptyAttendee()]);
  const [referral, setReferral] = useState<string>("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [forceShowErrors, setForceShowErrors] = useState(false);
  const idempotencyKey = useMemo(() => newIdempotencyKey(), []);

  const canFamily = seats.status === "loaded" && seats.seats.remaining >= 2;
  const canIndividual = seats.status === "loaded" && seats.seats.remaining >= 1;
  const closedReason: string | null =
    seats.status === "error"
      ? "Online registration is temporarily unavailable. Please try again shortly or email rutherfordcountyncbeekeepers@gmail.com to register by mail."
      : seats.status === "loaded" && !canIndividual
        ? "This class is full. Email rutherfordcountyncbeekeepers@gmail.com to join the waitlist."
        : null;
  const isLoadingSeats = seats.status === "loading";

  useEffect(() => {
    if (!canFamily && registrationType === "family") setRegistrationType("individual");
  }, [canFamily, registrationType]);

  const { ready: cardReady, loadError: cardLoadError, tokenize } = useSquareCard(
    "card-container",
    closedReason !== null || isLoadingSeats,
  );

  const activeCount = registrationType === "family" ? 2 : 1;
  const totalDollars = registrationType === "family" ? SCHOOL_2027.familyPrice : SCHOOL_2027.individualPrice;

  const updateAttendee = (idx: number, field: keyof Attendee, value: string) => {
    setAttendees((prev) => prev.map((a, i) => (i === idx ? { ...a, [field]: value } : a)));
  };

  const validate = (): string | null => {
    for (let i = 0; i < activeCount; i++) {
      const a = attendees[i];
      if (!a.firstName.trim() || !a.lastName.trim()) return `Attendee ${i + 1}: name is required`;
      if (!EMAIL_RE.test(a.email)) return `Attendee ${i + 1}: valid email is required`;
      if (digitsOnly(a.phone).length !== 10) return `Attendee ${i + 1}: 10-digit phone is required`;
      if (!a.address1.trim() || !a.city.trim() || !a.state.trim() || !a.postal.trim()) {
        return `Attendee ${i + 1}: full address is required`;
      }
    }
    if (!cardReady) return "Card form is not ready yet — please wait a moment.";
    return null;
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setForceShowErrors(true);
    const validationErr = validate();
    if (validationErr) {
      setErrorMsg(validationErr);
      setStatus("error");
      return;
    }
    setStatus("submitting");
    try {
      const cardToken = await tokenize();
      const res = await fetch(WORKER_SUBMIT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationType,
          attendees: attendees.slice(0, activeCount),
          referral,
          cardToken,
          idempotencyKey,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string; receiptUrl?: string };
      if (!res.ok) {
        setErrorMsg(body.error ?? `Submission failed (${res.status})`);
        setStatus("error");
        return;
      }
      try {
        if (body.receiptUrl) sessionStorage.setItem("beeSchoolReceiptUrl", body.receiptUrl);
        sessionStorage.setItem("beeSchoolEmail", attendees[0].email);
      } catch {
        // Safari private mode / storage disabled — receipt still goes via email.
      }
      setStatus("success");
      window.location.assign("/thank-you?type=bee-school");
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Unexpected error");
      setStatus("error");
    }
  };

  return (
    <section id="registration" className="scroll-mt-24 border-t border-border py-12 md:py-16">
      <div className="container mx-auto px-4 max-w-5xl">
        <h2 className="text-3xl md:text-4xl font-bold mb-5">Register and Pay Online</h2>
        <p className={`mb-3 font-semibold ${seatsMessage.tone === "urgent" ? "text-secondary" : "text-foreground/80"}`}>
          {seatsMessage.text}
        </p>
        <p className="font-semibold text-foreground mb-3">
          Online registration and payment are preferred—convenient and available at no extra cost.
        </p>
        <p className="text-lg text-muted-foreground leading-relaxed mb-8 max-w-3xl">
          Choose Individual (${SCHOOL_2027.individualPrice}) or Family (${SCHOOL_2027.familyPrice} for two immediate family members).
          Payment is processed securely by Square. Your spot is confirmed once payment is complete.
        </p>

        {isLoadingSeats && (
          <p className="text-muted-foreground mb-8">Checking current availability…</p>
        )}

        {closedReason && (
          <div role="alert" className="mb-10 rounded-lg border border-border bg-card p-6">
            <p className="font-semibold text-foreground">{closedReason}</p>
          </div>
        )}

        {!isLoadingSeats && !closedReason && (
        <form onSubmit={onSubmit} className="space-y-10" noValidate>
          <fieldset className="space-y-4">
            <legend className="text-xl font-semibold mb-2">Registration type</legend>
            <RadioGroup
              value={registrationType}
              onValueChange={(v) => setRegistrationType(v as RegistrationType)}
              className="grid gap-3 sm:grid-cols-2"
            >
              <Label className="flex items-start gap-3 rounded-lg border border-border p-4 cursor-pointer has-[[data-state=checked]]:border-secondary">
                <RadioGroupItem value="individual" className="mt-1" />
                <span>
                  <span className="block font-semibold">Individual — ${SCHOOL_2027.individualPrice}</span>
                  <span className="block text-sm text-muted-foreground">One person</span>
                </span>
              </Label>
              <Label
                className={`flex items-start gap-3 rounded-lg border border-border p-4 has-[[data-state=checked]]:border-secondary ${
                  canFamily ? "cursor-pointer" : "cursor-not-allowed opacity-60"
                }`}
              >
                <RadioGroupItem value="family" className="mt-1" disabled={!canFamily} />
                <span>
                  <span className="block font-semibold">Family — ${SCHOOL_2027.familyPrice}</span>
                  <span className="block text-sm text-muted-foreground">
                    {canFamily
                      ? "Two immediate family members"
                      : "Not enough seats remain for a family registration"}
                  </span>
                </span>
              </Label>
            </RadioGroup>
          </fieldset>

          {Array.from({ length: activeCount }).map((_, idx) => (
            <AttendeeFields
              key={idx}
              index={idx}
              attendee={attendees[idx]}
              onChange={(field, value) => updateAttendee(idx, field, value)}
              forceShowErrors={forceShowErrors}
            />
          ))}

          <fieldset className="space-y-3">
            <legend className="text-xl font-semibold mb-2">How did you hear about us?</legend>
            <RadioGroup
              value={referral}
              onValueChange={setReferral}
              className="grid gap-3 sm:grid-cols-2"
            >
              {REFERRAL_OPTIONS.map((opt) => (
                <Label key={opt} className="flex items-center gap-3 cursor-pointer">
                  <RadioGroupItem value={opt} />
                  <span>{opt}</span>
                </Label>
              ))}
            </RadioGroup>
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="text-xl font-semibold mb-2">Total</legend>
            <p className="text-3xl font-bold text-foreground">${totalDollars}.00</p>
            <div id="card-container" className="rounded-lg border border-border p-3 min-h-[90px]" />
            {cardLoadError && <p className="text-sm text-destructive">{cardLoadError}</p>}
            <p className="text-xs text-muted-foreground">Secured by Square</p>
          </fieldset>

          {errorMsg && (
            <p role="alert" className="text-sm text-destructive">{errorMsg}</p>
          )}

          <Button type="submit" size="lg" disabled={status === "submitting" || !cardReady}>
            {status === "submitting" ? "Processing…" : "Confirm and pay"}
          </Button>
        </form>
        )}

        <div className="mt-14 border-t border-border pt-8">
          <h3 className="text-xl font-semibold mb-3">Mail-in registration</h3>
          <p className="text-muted-foreground leading-relaxed max-w-3xl">
            If you prefer to register by mail, download and print the form, complete all fields, and mail it with a check payable to RCBA.
          </p>
          <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-10">
            <Button asChild variant="outline" className="self-start h-auto min-h-11 whitespace-normal">
              <a
                href={registrationPdf.url}
                target="_blank"
                rel="noopener noreferrer"
                download="2027_Bee_School_Registration_Form_website.pdf"
              >
                <Download className="shrink-0" aria-hidden="true" />
                Download Registration PDF
              </a>
            </Button>
            <address className="not-italic leading-relaxed">
              <span className="font-semibold">Mail form and check to:</span>
              <br />
              RCBA
              <br />
              {SCHOOL_2027.mailingAddress}
            </address>
          </div>
        </div>
      </div>
    </section>
  );
};

interface AttendeeFieldsProps {
  index: number;
  attendee: Attendee;
  onChange: (field: keyof Attendee, value: string) => void;
  forceShowErrors: boolean;
}

const AttendeeFields = ({ index, attendee, onChange, forceShowErrors }: AttendeeFieldsProps) => {
  const prefix = `att-${index}`;
  const heading = index === 0 ? "Attendee 1" : "Attendee 2";
  return (
    <fieldset className="space-y-4">
      <legend className="text-xl font-semibold mb-2">{heading}</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={`${prefix}-first`} label="First name" value={attendee.firstName} onChange={(v) => onChange("firstName", v)} required forceShowErrors={forceShowErrors} />
        <Field id={`${prefix}-last`} label="Last name" value={attendee.lastName} onChange={(v) => onChange("lastName", v)} required forceShowErrors={forceShowErrors} />
        <Field id={`${prefix}-email`} label="Email" type="email" inputMode="email" value={attendee.email} onChange={(v) => onChange("email", v)} validate={validateEmail} required forceShowErrors={forceShowErrors} />
        <Field id={`${prefix}-phone`} label="Phone" type="tel" inputMode="tel" value={attendee.phone} onChange={(v) => onChange("phone", v)} format={formatPhone} validate={validatePhone} required forceShowErrors={forceShowErrors} />
      </div>
      <Field id={`${prefix}-address1`} label="Street address" value={attendee.address1} onChange={(v) => onChange("address1", v)} required forceShowErrors={forceShowErrors} />
      <Field id={`${prefix}-address2`} label="Address line 2" value={attendee.address2} onChange={(v) => onChange("address2", v)} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Field id={`${prefix}-city`} label="City" value={attendee.city} onChange={(v) => onChange("city", v)} required forceShowErrors={forceShowErrors} />
        <Field id={`${prefix}-state`} label="State" value={attendee.state} onChange={(v) => onChange("state", v)} required forceShowErrors={forceShowErrors} />
        <Field id={`${prefix}-postal`} label="ZIP" inputMode="numeric" value={attendee.postal} onChange={(v) => onChange("postal", v)} format={zipFormat} validate={validateZip} required forceShowErrors={forceShowErrors} />
      </div>
    </fieldset>
  );
};

interface FieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  inputMode?: "text" | "numeric" | "tel" | "email" | "url" | "search" | "decimal" | "none";
  required?: boolean;
  format?: (raw: string) => string;
  validate?: (value: string) => string | null;
  forceShowErrors?: boolean;
}

const Field = ({ id, label, value, onChange, type = "text", inputMode, required, format, validate, forceShowErrors }: FieldProps) => {
  const [touched, setTouched] = useState(false);
  const show = touched || !!forceShowErrors;
  const error = (() => {
    if (!show) return null;
    if (required && !value.trim()) return "Required";
    if (value && validate) return validate(value);
    return null;
  })();
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>
        {label}
        {required && <span aria-hidden="true" className="text-secondary"> *</span>}
      </Label>
      <Input
        id={id}
        type={type}
        inputMode={inputMode}
        value={value}
        onChange={(e) => onChange(format ? format(e.target.value) : e.target.value)}
        onBlur={() => setTouched(true)}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
};
