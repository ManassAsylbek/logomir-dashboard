import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

import { btn } from "./landingUi";

interface HeroSectionProps {
  /** Opens the booking wizard. */
  onBook: () => void;
}

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.25, 0.46, 0.45, 0.94] },
});

/**
 * Height of the illustration (hero.webp, 7200×5076), as a share of the area
 * under the title. Its top third is flat sky in the section's own colour, so
 * it can slide under the title unseen.
 * - at most 164%: the bear's ears stay just below the title, and the bottom
 *   5% of grass tucks under the white sheet of the next section;
 * - 76vw: the picture's width covers the screen with a little to spare;
 * - at least 131%: on narrow screens (phones) the middle of the scene stays
 *   big, and the sides are cropped instead.
 */
const ART_HEIGHT = "clamp(131%, 76.1vw, 164%)";

export function HeroSection({ onBook }: HeroSectionProps) {
  const { t } = useTranslation();

  return (
    // Exactly one screen on any device: the title and the whole scene are
    // visible on load, and the page scrolls up over it from there.
    <section
      className="relative flex h-[100svh] min-h-[36rem] flex-col overflow-hidden text-white"
      style={{ background: "#5BA16A" }}
    >
      <div className="relative z-10 shrink-0 px-6 pb-4 pt-24 text-center">
        <motion.h1
          {...fadeUp(0.1)}
          className="mx-auto max-w-4xl text-3xl font-bold leading-[1.1] tracking-tight text-balance drop-shadow-[0_2px_12px_rgba(0,0,0,0.12)] md:text-5xl lg:max-w-6xl"
        >
          {t("landing.hero.title")}
        </motion.h1>

        <motion.p
          {...fadeUp(0.25)}
          className="md:hidden mx-auto mt-4 mb-6 max-w-md text-base leading-relaxed text-white/95 text-pretty"
        >
          {t("landing.hero.subtitle")}
        </motion.p>

        {/* Mobile only: on wider screens the fixed navbar carries the
            "Записаться" CTA. */}
        <motion.div
          {...fadeUp(0.4)}
          className="md:hidden flex gap-3 justify-center flex-wrap"
        >
          <button
            className={btn(
              "secondary",
              "md",
              "ring-0 shadow-[0_12px_28px_-10px_rgba(0,0,0,0.35)] hover:bg-white hover:shadow-[0_16px_32px_-10px_rgba(0,0,0,0.4)] focus-visible:ring-white focus-visible:ring-offset-[#5BA16A]",
            )}
            type="button"
            onClick={onBook}
          >
            {t("landing.hero.cta")}
          </button>
        </motion.div>
      </div>

      {/* The scene fills what is left of the screen under the title. */}
      <div className="relative min-h-0 flex-1">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-1/2 w-max -translate-x-1/2 translate-y-[5%]"
          style={{ height: ART_HEIGHT }}
        >
          <motion.img
            alt=""
            animate={{ opacity: 1, y: 0 }}
            // Very wide, short screens can leave a strip at the sides: fade
            // the picture's edges into the background instead of a hard cut.
            className="h-full w-auto max-w-none [mask-image:linear-gradient(90deg,transparent,#000_4%,#000_96%,transparent)]"
            initial={{ opacity: 0, y: 30 }}
            src="/hero/hero.webp"
            transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
          />
        </div>
      </div>
    </section>
  );
}
