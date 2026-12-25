import type { ReactNode } from "react";

import { cn } from "@heroui/theme";
import { ArrowLeft } from "lucide-react";
import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

import { getSectionTone, PASTEL_BG, PASTEL_TEXT } from "@/shared/ui/brand";

interface PageHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Buttons on the right (wrap under the title on narrow screens). */
  actions?: ReactNode;
  /** Optional back link shown above the title. */
  back?: { to: string; label: ReactNode };
}

/**
 * One header style for every admin page: a dotted pastel strip with a torn
 * lower edge, in the colour of the section. The strip runs across the whole
 * window under the menu; DefaultLayout cuts what sticks out.
 */
export const PageHeader = ({
  title,
  subtitle,
  actions,
  back,
}: PageHeaderProps) => {
  const tone = getSectionTone(useLocation().pathname);

  // Browser tab shows the page ("Ученики · Логомир") instead of the same
  // landing title everywhere; restored when the page unmounts.
  useEffect(() => {
    if (typeof title !== "string" || !title) return;
    const previous = document.title;

    document.title = `${title} · Логомир`;

    return () => {
      document.title = previous;
    };
  }, [title]);

  return (
    <header className={cn("relative mb-4 md:mb-7", PASTEL_TEXT[tone])}>
      <div
        aria-hidden="true"
        className={cn(
          "dots zigzag-b absolute -inset-x-[100vw] -top-10 -bottom-8 md:-bottom-9",
          PASTEL_BG[tone],
        )}
      />
      <div className="relative flex animate-fade-up flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {back && (
            <Link
              className="mb-2 inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold transition-opacity hover:opacity-70"
              to={back.to}
            >
              <ArrowLeft size={15} />
              {back.label}
            </Link>
          )}
          <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-ink md:text-[34px]">
            {title}
          </h1>
          {subtitle && <p className="mt-1 text-sm font-medium">{subtitle}</p>}
        </div>
        {actions && (
          <div className="flex shrink-0 flex-wrap items-center gap-2 text-ink">
            {actions}
          </div>
        )}
      </div>
    </header>
  );
};
