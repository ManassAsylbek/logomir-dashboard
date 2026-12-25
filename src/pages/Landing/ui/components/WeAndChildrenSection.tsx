import type { CSSProperties } from "react";

import { useState } from "react";
import { cn } from "@heroui/theme";
import { useTranslation } from "react-i18next";

import { Reveal, SeaHeading } from "../ocean/Ocean";

import { INNER, SECTION, btn } from "./landingUi";

const INITIAL_VISIBLE = 6;

// Порядок показа: первые 6 (вертикальные кадры) — в свёрнутом виде,
// горизонтальные (5, 6, 9) открываются по кнопке.
const photos = [1, 2, 3, 4, 7, 8, 11, 5, 6, 9];

/** Each photo is a polaroid taped at a slight angle. */
const TILTS = [-3, 2.5, -1.5, 3, -2.5, 1.5, -2, 2.5, -1, 2];
const TAPES = ["#ffe08a", "#ffb3c6", "#a8e6c1", "#c7b5ff", "#9bd3ff"];

export function WeAndChildrenSection() {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  const visiblePhotos = expanded ? photos : photos.slice(0, INITIAL_VISIBLE);

  return (
    <section className={cn(SECTION, "scroll-mt-24")} id="we-and-children">
      <div className={INNER}>
        <SeaHeading
          eyebrow={t("landing.weAndChildren.eyebrow", "Галерея")}
          subtitle={t("landing.weAndChildren.subtitle")}
          title={t("landing.weAndChildren.title")}
        />

        <div
          className={cn(
            "columns-2 gap-4 px-1 sm:gap-6 md:columns-3 [&>*]:mb-6 sm:[&>*]:mb-8",
            !expanded &&
              "[mask-image:linear-gradient(to_bottom,#000_70%,transparent)]",
          )}
        >
          {visiblePhotos.map((n, i) => (
            <Reveal
              key={n}
              className="break-inside-avoid"
              delay={(i % 3) * 0.08}
            >
              <figure
                className="group relative rounded-[10px] bg-white p-2 pb-8 shadow-[0_22px_40px_-20px_rgba(2,16,50,0.9)] transition-transform duration-500 ease-out [transform:rotate(var(--tilt))] hover:z-10 hover:[transform:rotate(0deg)_scale(1.04)] motion-reduce:transition-none sm:p-3 sm:pb-10"
                style={
                  { "--tilt": `${TILTS[i % TILTS.length]}deg` } as CSSProperties
                }
              >
                <span
                  aria-hidden="true"
                  className="absolute -top-3 left-1/2 h-6 w-16 -translate-x-1/2 rotate-[-4deg] rounded-sm opacity-85 shadow-sm"
                  style={{ background: TAPES[i % TAPES.length] }}
                />
                <img
                  alt={t("landing.weAndChildren.title")}
                  className="h-auto w-full rounded-[4px] object-cover"
                  decoding="async"
                  loading="lazy"
                  src={`/we_and_child/${n}.webp`}
                />
              </figure>
            </Reveal>
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <button
            aria-expanded={expanded}
            className={btn("secondary", "md")}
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
