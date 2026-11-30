import type { ReactNode } from "react";

import { ArrowLeft } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router-dom";

interface PageHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Buttons on the right (wrap under the title on narrow screens). */
  actions?: ReactNode;
  /** Optional back link shown above the title. */
  back?: { to: string; label: ReactNode };
}

/** One header style for every admin page. */
export const PageHeader = ({
  title,
  subtitle,
  actions,
  back,
}: PageHeaderProps) => {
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
    <div className="flex flex-col gap-4 animate-fade-up sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {back && (
          <Link
            className="mb-2 inline-flex items-center gap-1.5 text-sm text-gray-500 transition-colors hover:text-ink"
            to={back.to}
          >
            <ArrowLeft size={15} />
            {back.label}
          </Link>
        )}
        <h1 className="text-[26px] font-bold leading-tight tracking-tight text-ink md:text-[30px]">
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
};
