import type { LessonTypeShare } from "@/shared/api/analytics/types";

import { cn } from "@heroui/theme";
import { useTranslation } from "react-i18next";

const RADIUS = 80;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Segment colours as tokens: `stroke` for the ring, `fill` for legend dots/bars. */
const PALETTE = [
  { stroke: "stroke-brand-500", fill: "bg-brand-500" },
  { stroke: "stroke-pastel-cyan", fill: "bg-pastel-cyan" },
  { stroke: "stroke-pastel-yellow", fill: "bg-pastel-yellow" },
  { stroke: "stroke-pastel-peri", fill: "bg-pastel-peri" },
  { stroke: "stroke-pastel-peach", fill: "bg-pastel-peach" },
];

const colorAt = (i: number) => PALETTE[i % PALETTE.length];

interface DonutChartProps {
  segments: LessonTypeShare[];
  successRate: number;
}

/** Ring chart of lesson types with the success rate in the middle + legend. */
export function DonutChart({ segments, successRate }: DonutChartProps) {
  const { t } = useTranslation();

  // Each segment starts where the previous one ended.
  const arcs = segments.reduce<{ dash: number; offset: number }[]>(
    (acc, seg) => {
      const prev = acc[acc.length - 1];
      const offset = prev ? prev.offset + prev.dash : 0;

      acc.push({ dash: (seg.percent / 100) * CIRCUMFERENCE, offset });

      return acc;
    },
    [],
  );

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row lg:flex-col">
      <div className="relative h-44 w-44 shrink-0">
        <svg
          aria-hidden
          className="h-full w-full -rotate-90"
          viewBox="0 0 220 220"
        >
          <circle
            className="stroke-gray-100"
            cx="110"
            cy="110"
            fill="none"
            r={RADIUS}
            strokeWidth="28"
          />
          {segments.map((seg, i) => (
            <circle
              key={seg.label}
              className={cn("transition-opacity", colorAt(i).stroke)}
              cx="110"
              cy="110"
              fill="none"
              r={RADIUS}
              strokeDasharray={`${arcs[i].dash} ${CIRCUMFERENCE}`}
              strokeDashoffset={-arcs[i].offset}
              strokeLinecap="butt"
              strokeWidth="28"
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[28px] font-bold leading-none tracking-tight text-ink tabular-nums">
            {successRate}%
          </span>
          <span className="mt-1 max-w-[96px] text-[11px] leading-tight text-gray-500">
            {t("dashboard.successRate")}
          </span>
        </div>
      </div>

      {segments.length > 0 && (
        <ul className="flex w-full min-w-0 flex-col gap-3">
          {segments.map((seg, i) => (
            <li key={seg.label} className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2 text-sm">
                <span
                  className={cn(
                    "h-2.5 w-2.5 shrink-0 rounded-full",
                    colorAt(i).fill,
                  )}
                />
                <span className="min-w-0 flex-1 truncate text-gray-600">
                  {seg.label}
                </span>
                <span className="font-semibold text-ink tabular-nums">
                  {seg.percent}%
                </span>
              </div>
              <div className="h-1 overflow-hidden rounded-full bg-gray-100">
                <div
                  className={cn("h-full rounded-full", colorAt(i).fill)}
                  style={{
                    width: `${Math.min(100, Math.max(0, seg.percent))}%`,
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
