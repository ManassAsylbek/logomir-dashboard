import type { CSSProperties } from "react";

import { cn } from "@heroui/theme";
import { useTranslation } from "react-i18next";

import { Reveal, SeaHeading } from "../ocean/Ocean";

import { INNER, SECTION, btn } from "./landingUi";

import { Dolphin } from "@/shared/ui/brand";

export const steps = [
  { num: "01", img: "specialist", key: "step1" },
  { num: "02", img: "time", key: "step2" },
  { num: "03", img: "consult", key: "step3" },
  { num: "04", img: "plan", key: "step4" },
] as const;

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/** A curved arrow from one step to the next. */
const Arrow = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="#fff"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeOpacity=".8"
    strokeWidth="3"
    viewBox="0 0 60 40"
  >
    <path d="M4 30C18 6 38 4 52 16" strokeDasharray="1 7" />
    <path d="M44 8l9 8-11 4" />
  </svg>
);

/** Claude-drawn picture for the call to book: calendar, clock, dolphin. */
function ConsultScene() {
  const days = Array.from({ length: 15 }, (_, i) => i);

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto aspect-[5/4] w-full max-w-md"
    >
      <span className="absolute inset-[10%] rounded-full bg-white/50 blur-2xl" />

      {/* Calendar */}
      <div className="absolute left-[4%] top-[8%] w-[52%] -rotate-6 overflow-hidden rounded-[22px] bg-white shadow-[0_20px_40px_-18px_rgba(120,70,0,0.55)]">
        <div className="flex h-9 items-center gap-2 bg-[linear-gradient(180deg,#ffa8b8,#e8577a)] px-4">
          <span className="h-2 w-2 rounded-full bg-white/80" />
          <span className="h-2 w-10 rounded-full bg-white/70" />
        </div>
        <div className="grid grid-cols-5 gap-1.5 p-3">
          {days.map((d) => (
            <span
              key={d}
              className={cn(
                "flex aspect-square items-center justify-center rounded-lg text-[10px] font-black",
                d === 8
                  ? "bg-[linear-gradient(180deg,#8be3a8,#2e9e5b)] text-white shadow-[0_4px_10px_-4px_rgba(46,158,91,0.9)]"
                  : "bg-[#eef5fd]",
              )}
            >
              {d === 8 ? "✓" : ""}
            </span>
          ))}
        </div>
      </div>

      {/* Clock */}
      <div className="ocean-float absolute left-[42%] top-[2%] flex h-[24%] w-[19%] items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff,#e6f1fb)] shadow-[0_14px_28px_-12px_rgba(120,70,0,0.6)] ring-[5px] ring-[#ffc94d]">
        <span className="absolute bottom-1/2 left-1/2 h-[30%] w-[5%] -translate-x-1/2 origin-bottom rounded-full bg-[#12304d]" />
        <span className="absolute bottom-1/2 left-1/2 h-[22%] w-[5%] -translate-x-1/2 origin-bottom rotate-[110deg] rounded-full bg-[#e8577a]" />
        <span className="h-[12%] w-[12%] rounded-full bg-[#12304d]" />
      </div>

      {/* Dolphin with a speech bubble */}
      <div className="absolute bottom-[2%] right-[2%] w-[56%]">
        <div className="relative motion-safe:animate-bob">
          <Dolphin className="w-full" />
          <span className="absolute -left-[18%] top-[2%] flex h-[26%] w-[34%] items-center justify-center rounded-[40%] bg-white text-2xl text-[#ff6b8b] shadow-[0_10px_20px_-10px_rgba(120,70,0,0.6)] after:absolute after:-bottom-2 after:right-4 after:h-4 after:w-4 after:rotate-45 after:bg-white">
            ♥
          </span>
        </div>
      </div>

      {/* Bubbles */}
      {[
        { l: 8, t: 72, s: 18, d: 0 },
        { l: 18, t: 84, s: 10, d: -1 },
        { l: 30, t: 76, s: 13, d: -2 },
      ].map((b) => (
        <span
          key={b.l}
          className="ocean-float absolute rounded-full bg-white/70 ring-1 ring-white"
          style={
            {
              left: `${b.l}%`,
              top: `${b.t}%`,
              width: b.s,
              height: b.s,
              "--t": "4.5s",
              "--delay": `${b.d}s`,
            } as Vars
          }
        />
      ))}
    </div>
  );
}

export function HowItWorksSection({
  onOpenModal,
}: {
  onOpenModal: () => void;
}) {
  const { t } = useTranslation();

  return (
    <section className={cn(SECTION, "scroll-mt-24")} id="how">
      <div className={cn(INNER, "grid grid-cols-1 gap-20 md:gap-28")}>
        <div>
          <SeaHeading
            eyebrow={t("landing.howItWorks.eyebrow", "4 простых шага")}
            title={t("landing.howItWorks.title")}
          />
          <ol className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-4 md:pb-12">
            {steps.map((item, i) => (
              <Reveal
                key={item.num}
                as="li"
                className={cn(
                  "relative pt-10",
                  i % 2 === 1 && "md:translate-y-12",
                )}
                delay={i * 0.1}
              >
                <span
                  aria-hidden="true"
                  className="absolute -top-2 left-3 text-[64px] font-black leading-none text-transparent [-webkit-text-stroke:2px_rgb(255_255_255_/_0.8)] md:text-[80px]"
                >
                  {Number(item.num)}
                </span>
                {i < steps.length - 1 && (
                  <Arrow
                    className={cn(
                      "absolute -right-9 top-1/3 z-10 hidden w-14 md:block",
                      i % 2 === 1 && "-scale-y-100",
                    )}
                  />
                )}
                <div className="group relative flex h-full flex-col items-center rounded-[30px] bg-white px-3 pb-5 pt-4 text-center shadow-[0_26px_48px_-26px_rgba(2,24,70,0.85)] transition-transform duration-300 motion-safe:hover:-translate-y-1.5 md:px-4">
                  <img
                    alt=""
                    aria-hidden="true"
                    className="ocean-jelly h-28 w-28 object-contain md:h-36 md:w-36"
                    decoding="async"
                    loading="lazy"
                    src={`/illustrations/how/${item.img}.svg`}
                  />
                  <p className="mt-2 text-base font-extrabold leading-snug text-ink md:text-lg">
                    {t(`landing.howItWorks.${item.key}`)}
                  </p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>

        {/* Consultation call: a sunny card on the blue water */}
        <Reveal className="relative grid items-center gap-8 overflow-hidden rounded-[36px] bg-[linear-gradient(135deg,#fff6d1,#ffd76a)] p-7 shadow-[0_34px_70px_-30px_rgba(2,24,70,0.9)] sm:p-10 md:grid-cols-2 md:gap-6 md:rounded-[48px] md:p-14">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/50 blur-3xl"
          />
          <div className="relative flex flex-col items-center gap-5 text-center md:items-start md:text-left">
            <h2 className="text-[32px] font-black leading-[1.08] tracking-tight text-ink text-balance md:text-5xl">
              {t("landing.howItWorks.consultTitle")}
            </h2>
            <p className="max-w-md text-base font-semibold leading-relaxed text-[#7a4b00] md:text-lg">
              {t("landing.howItWorks.consultDesc")}
            </p>
            <button
              className={btn(
                "primary",
                "lg",
                "group relative mt-2 pr-4 md:pr-5",
              )}
              type="button"
              onClick={onOpenModal}
            >
              {t("landing.howItWorks.consultBtn")}
              <span className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-white/20">
                <Dolphin className="h-8 w-8" />
                {[0, 1, 2].map((n) => (
                  <span
                    key={n}
                    aria-hidden="true"
                    className="ocean-pop absolute bottom-6 left-4 hidden h-1.5 w-1.5 rounded-full bg-white group-hover:block"
                    style={
                      {
                        "--delay": `${n * -0.45}s`,
                        "--dx": `${(n - 1) * 8}px`,
                      } as Vars
                    }
                  />
                ))}
              </span>
            </button>
          </div>
          <ConsultScene />
        </Reveal>
      </div>
    </section>
  );
}
