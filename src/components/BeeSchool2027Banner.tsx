import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSchoolCountdown, SCHOOL_2027 } from "@/lib/bee-school-2027";

export const BeeSchool2027Banner = () => {
  const [countdown, setCountdown] = useState(() => getSchoolCountdown(Date.now()));

  useEffect(() => {
    if (countdown.hasStarted) return;
    const timer = window.setInterval(() => setCountdown(getSchoolCountdown(Date.now())), 1000);
    return () => window.clearInterval(timer);
  }, [countdown.hasStarted]);

  return (
    <section aria-label="2027 Bee School announcement" className="border-b border-primary/30 bg-primary/15 py-7 md:py-9">
      <div className="container mx-auto px-4 flex flex-col xl:flex-row xl:items-center gap-6 xl:gap-10">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 text-foreground mb-3 text-sm font-semibold">
            <CalendarDays className="h-4 w-4 text-secondary" aria-hidden="true" />
            <span>Learn with your local beekeeping community</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground leading-tight">
            2027 Certified Beekeepers School: {countdown.hasStarted ? "Now in Session" : "Registration Open"}
          </h2>
          <p className="mt-3 text-foreground leading-relaxed max-w-3xl">
            4 Saturdays, Jan. 16 to Feb. 6, 8 AM to Noon, at {SCHOOL_2027.location}. ${SCHOOL_2027.individualPrice} per person or ${SCHOOL_2027.familyPrice} per {SCHOOL_2027.familySize}-person family.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row xl:flex-col sm:items-center xl:items-start gap-5 shrink-0">
          {!countdown.hasStarted && (
            <div role="timer" aria-label="Class starts in" aria-live="off">
              <p className="text-xs font-semibold uppercase mb-2">Class starts in</p>
              <div className="grid grid-cols-4 gap-4 tabular-nums">
                {(["days", "hours", "minutes", "seconds"] as const).map((unit) => (
                  <div key={unit} className="min-w-10 text-center">
                    <div className="text-2xl font-bold leading-none">{String(countdown[unit]).padStart(2, "0")}</div>
                    <div className="mt-1 text-xs">{unit}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <Button asChild className="h-auto min-h-11 whitespace-normal text-center" size="lg">
            <Link to="/bee-school-2027">Learn More and Register <ArrowRight aria-hidden="true" /></Link>
          </Button>
        </div>
      </div>
    </section>
  );
};