import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSchoolCountdown } from "@/lib/bee-school-2027";

export const BeeSchool2027Banner = () => {
  const [countdown, setCountdown] = useState(() => getSchoolCountdown(Date.now()));

  useEffect(() => {
    if (countdown.hasStarted) return;
    const timer = window.setInterval(() => setCountdown(getSchoolCountdown(Date.now())), 1000);
    return () => window.clearInterval(timer);
  }, [countdown.hasStarted]);

  return (
    <section aria-label="2027 Bee School announcement" className="border-b border-primary/30 bg-primary/15 py-4">
      <div className="container mx-auto px-3 sm:px-4 flex flex-nowrap items-center gap-2 sm:gap-5">
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-bold text-foreground leading-snug">
            2027 Bee School
          </h2>
          <p className="mt-1 text-xs text-muted-foreground leading-relaxed">Four Saturdays to start your beekeeping journey.</p>
        </div>
          {!countdown.hasStarted && (
            <div role="timer" aria-label="Class starts in" aria-live="off" className="w-28 shrink-0">
              <p className="text-xs text-muted-foreground mb-1 text-center">Starts in</p>
              <div className="grid grid-cols-4 gap-1 tabular-nums">
                {(["days", "hours", "minutes", "seconds"] as const).map((unit) => (
                  <div key={unit} className="min-w-0 text-center">
                    <div className="text-base font-semibold leading-tight">{String(countdown[unit]).padStart(2, "0")}</div>
                    <div className="text-xs text-muted-foreground" aria-label={unit}>{({ days: "d", hours: "h", minutes: "m", seconds: "s" })[unit]}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {countdown.hasStarted && <p className="text-xs font-semibold text-secondary shrink-0">In session</p>}
          <Button asChild className="h-9 w-9 sm:w-auto px-2 sm:px-3 shrink-0 text-xs">
            <Link to="/bee-school-2027" aria-label="Learn More & Register" title="Learn More & Register"><span className="hidden sm:inline">Learn More & Register</span><ArrowRight className="shrink-0" aria-hidden="true" /></Link>
          </Button>
      </div>
    </section>
  );
};