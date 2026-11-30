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

export function HeroSection({ onBook }: HeroSectionProps) {
  const { t } = useTranslation();

  return (
    <section
      className="relative overflow-hidden text-white min-h-[calc(71vw+19rem)] md:min-h-[calc(71vw+5rem)] lg:min-h-[calc(66vw+1rem)]"
      style={{
        background: "#5BA16A",
      }}
    >
      {/* <div className="relative z-10 h-[300px] w-full bg-[#3BB96A]" /> */}

      {/* Иллюстрация как абсолютный фон — прибита к низу, на всю ширину */}
      <motion.img
        alt=""
        animate={{ opacity: 1, y: 0 }}
        aria-hidden="true"
        className="absolute bottom-0 left-0 w-full object-contain object-bottom pointer-events-none"
        initial={{ opacity: 0, y: 30 }}
        src="/hero/hero.webp"
        transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
      />

      {/* Текст поверх фона */}
      <div className="relative z-10 text-center px-6 pt-24 md:pt-24 pb-6">
        <motion.h1
          {...fadeUp(0.1)}
          className="mx-auto mb-4 max-w-4xl text-3xl font-bold leading-[1.1] tracking-tight text-balance drop-shadow-[0_2px_12px_rgba(0,0,0,0.12)] md:text-6xl"
        >
          {t("landing.hero.title")}
        </motion.h1>

        <motion.p
          {...fadeUp(0.25)}
          className="md:hidden mx-auto mb-6 max-w-md text-base leading-relaxed text-white/95 text-pretty"
        >
          {t("landing.hero.subtitle")}
        </motion.p>

        {/* Mobile only: on wider screens the illustration fills the hero and
            the fixed navbar carries the "Записаться" CTA. */}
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
    </section>
  );
}
