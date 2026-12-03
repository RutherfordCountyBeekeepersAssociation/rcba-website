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
    <section aria-label="2027 Bee School announcement" className="border-b border-primary/30 bg-primary/15 py-7 md:py-9">
      <div className="container mx-auto px-4 grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center xl:grid-cols-[minmax(0,1fr)_auto_auto] xl:gap-10">
        <div className="flex-1 min-w-0">
          <p className="text-secondary mb-2 text-sm font-semibold">{countdown.hasStarted ? "Now in Session" : "Registration Open"}</p>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground leading-tight">
            2027 Certified Beekeepers School
          </h2>
        </div>
          {!countdown.hasStarted && (
            <div role="timer" aria-label="Class starts in" aria-live="off" className="w-full max-w-xs md:w-72">
              <p className="text-xs font-semibold uppercase mb-3">Class starts in</p>
              <div className="grid grid-cols-4 gap-3 tabular-nums">
                {(["days", "hours", "minutes", "seconds"] as const).map((unit) => (
                  <div key={unit} className="min-w-0 text-center">
                    <div className="text-3xl font-bold leading-none">{String(countdown[unit]).padStart(2, "0")}</div>
                    <div className="mt-2 text-xs capitalize">{unit}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <Button asChild className="h-auto min-h-11 whitespace-normal text-center justify-self-start md:col-span-2 xl:col-span-1" size="lg">
            <Link to="/bee-school-2027">Learn More & Register <ArrowRight className="shrink-0" aria-hidden="true" /></Link>
          </Button>
      </div>
    </section>
  );
};