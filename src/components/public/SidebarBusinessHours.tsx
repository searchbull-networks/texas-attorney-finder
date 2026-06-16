import { Clock } from "lucide-react";
import type { Attorney } from "@/types";
import { buildWeeklyHoursSchedule } from "@/lib/attorney-helpers";

interface SidebarBusinessHoursProps {
  attorney: Attorney;
}

/** Compact weekly hours card for listing sidebar */
export function SidebarBusinessHours({ attorney }: SidebarBusinessHoursProps) {
  const schedule = buildWeeklyHoursSchedule(
    attorney.workday_timing,
    attorney.closed_on,
    attorney.hours,
  );

  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <h3 className="flex items-center gap-2 font-heading font-semibold text-navy">
        <Clock className="size-4 text-gold" />
        Business Hours
      </h3>
      <ul className="mt-4 space-y-2 text-sm">
        {schedule.map(({ day, hours }) => {
          const isClosed = hours.toLowerCase() === "closed";
          return (
            <li key={day} className="flex items-start justify-between gap-3">
              <span className="shrink-0 font-medium text-navy">{day}</span>
              <span
                className={
                  isClosed
                    ? "text-right font-medium text-destructive/80"
                    : "text-right text-muted-foreground"
                }
              >
                {hours}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
