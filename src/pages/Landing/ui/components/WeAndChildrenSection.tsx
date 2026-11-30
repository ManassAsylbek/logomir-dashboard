import { useState } from "react";
import { cn } from "@heroui/theme";
import { useTranslation } from "react-i18next";

import { INNER, SECTION, SectionHeading, btn } from "./landingUi";

const INITIAL_VISIBLE = 6;

// Порядок показа: первые 6 (вертикальные кадры) — в свёрнутом виде,
// горизонтальные (5, 6, 9) открываются по кнопке.
const photos = [1, 2, 3, 4, 7, 8, 11, 5, 6, 9];

export function WeAndChildrenSection() {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  const visiblePhotos = expanded ? photos : photos.slice(0, INITIAL_VISIBLE);

  return (
    <section className={cn(SECTION, "scroll-mt-24")} id="we-and-children">
      <div className={INNER}>
        <SectionHeading
          eyebrow={t("landing.weAndChildren.eyebrow", "Галерея")}
          subtitle={t("landing.weAndChildren.subtitle")}
          title={t("landing.weAndChildren.title")}
        />

        <div className="relative">
          <div className="columns-2 gap-3 sm:gap-4 md:columns-3 [&>*]:mb-3 sm:[&>*]:mb-4">
            {visiblePhotos.map((n) => (
              <div
                key={n}
                className="group relative break-inside-avoid overflow-hidden rounded-3xl bg-gray-100 shadow-card ring-1 ring-black/5 transition-[transform,box-shadow] duration-300 hover:shadow-xl hover:shadow-[#3cb96a]/15 hover:ring-[#3cb96a]/20 motion-safe:hover:-translate-y-1 motion-reduce:transition-none"
              >
                <img
                  alt={t("landing.weAndChildren.title")}
                  className="w-full h-auto object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.05] motion-reduce:transition-none"
                  decoding="async"
                  loading="lazy"
                  src={`/we_and_child/${n}.webp`}
                />
                <div className="pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-t from-black/30 via-black/0 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </div>
            ))}
          </div>

          {!expanded && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#FFFDF8] via-[#FFFDF8]/80 to-transparent" />
          )}
        </div>

        <div className="mt-8 flex justify-center">
          <button
            aria-expanded={expanded}
            className={btn("secondary", "md", "shadow-sm")}
            type="button"
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded
              ? t("landing.weAndChildren.showLess")
              : t("landing.weAndChildren.showMore")}
            <svg
              aria-hidden="true"
              className={`h-5 w-5 transition-transform duration-300 motion-reduce:transition-none ${
                expanded ? "rotate-180" : ""
              }`}
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
              viewBox="0 0 24 24"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
