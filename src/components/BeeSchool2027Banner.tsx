import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSchoolCountdown } from "@/lib/bee-school-2027";
import { getSeatsMessage, useBeeSchoolSeats } from "@/lib/bee-school-seats";

export const BeeSchool2027Banner = () => {
  const [countdown, setCountdown] = useState(() => getSchoolCountdown(Date.now()));
  const seats = useBeeSchoolSeats();
  const seatsMessage = getSeatsMessage(seats);

  useEffect(() => {
    if (countdown.hasStarted) return;
    const timer = window.setInterval(() => setCountdown(getSchoolCountdown(Date.now())), 1000);
    return () => window.clearInterval(timer);
  }, [countdown.hasStarted]);

  return (
    <section aria-label="2027 Bee School announcement" className="border-b border-primary/30 bg-primary/15 py-4 md:py-6 lg:py-7">
      <div className="container mx-auto px-3 sm:px-4 flex flex-nowrap items-center gap-2 sm:gap-5 md:gap-8">
        <div className="flex-1 min-w-0">
          <h2 className="text-base md:text-xl lg:text-2xl font-bold text-foreground leading-snug">
            2027 Bee School
          </h2>
          <p className="mt-1 text-xs md:text-sm text-muted-foreground leading-relaxed">Four Saturdays to start your beekeeping journey.</p>
          <p className={`mt-1 text-xs md:text-sm font-semibold leading-relaxed ${seatsMessage.tone === "urgent" ? "text-secondary" : "text-foreground/80"}`}>
            {seatsMessage.text}
          </p>
        </div>
          {!countdown.hasStarted && (
            <div role="timer" aria-label="Class starts in" aria-live="off" className="w-28 md:w-auto shrink-0">
              <p className="text-xs md:text-sm md:font-semibold md:uppercase text-muted-foreground mb-1 md:mb-2 text-center">Starts in</p>
              <div className="grid grid-cols-4 gap-1 md:gap-4 tabular-nums">
                {(["days", "hours", "minutes", "seconds"] as const).map((unit) => (
                  <div key={unit} className="min-w-0 md:min-w-[3rem] text-center">
                    <div className="text-base md:text-2xl lg:text-3xl font-semibold md:font-bold leading-tight md:leading-none">{String(countdown[unit]).padStart(2, "0")}</div>
                    <div className="text-xs md:mt-1 text-muted-foreground md:capitalize" aria-label={unit}>
                      <span className="md:hidden">{({ days: "d", hours: "h", minutes: "m", seconds: "s" })[unit]}</span>
                      <span className="hidden md:inline">{unit}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {countdown.hasStarted && <p className="text-xs md:text-sm font-semibold text-secondary shrink-0">In session</p>}
          <Button asChild size="lg" className="h-9 md:h-11 w-9 sm:w-auto px-2 sm:px-3 md:px-5 shrink-0 text-xs md:text-sm">
            <Link to="/bee-school-2027" aria-label="Learn More & Register" title="Learn More & Register"><span className="hidden sm:inline">Learn More & Register</span><ArrowRight className="shrink-0" aria-hidden="true" /></Link>
          </Button>
      </div>
    </section>
  );
};