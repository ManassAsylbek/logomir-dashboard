import { useMemo } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";

import { SectionHeading } from "./landingUi";

import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/shared/config/stores";

const phones = [
  { img: "/app/1.png", label: "Логомир" },
  { img: "/app/2.png", label: "Игры" },
  { img: "/app/3.png", label: "Вопрос" },
  { img: "/app/4.png", label: "Презент." },
  { img: "/app/5.png", label: "Профиль" },
  { img: "/app/6.png", label: "Профиль" },
];

const STORE_BADGE =
  "block h-12 cursor-pointer overflow-hidden rounded-xl transition-transform duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[#15803d] focus-visible:ring-offset-2 motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-95 md:h-14";

export function AppSection() {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  // No autoplay for visitors who asked the OS to reduce motion.
  const plugins = useMemo(
    () =>
      reduceMotion ? [] : [Autoplay({ delay: 2000, stopOnInteraction: false })],
    [reduceMotion],
  );
  const [emblaRef] = useEmblaCarousel({ loop: true, align: "center" }, plugins);

  return (
    <section className="scroll-mt-24" id="app">
      <SectionHeading
        eyebrow={t("landing.nav.app")}
        subtitle={t("landing.app.subtitle")}
        title={t("landing.app.title")}
      />
      <div className="mb-10 flex justify-center gap-3 md:mb-14 md:gap-4">
        <a
          className={STORE_BADGE}
          href={APP_STORE_URL}
          rel="noopener noreferrer"
          target="_blank"
        >
          <img
            alt="App Store"
            className="h-full w-auto object-contain"
            decoding="async"
            loading="lazy"
            src="/app/apple.png"
          />
        </a>
        <a
          className={STORE_BADGE}
          href={GOOGLE_PLAY_URL}
          rel="noopener noreferrer"
          target="_blank"
        >
          <img
            alt="Google Play"
            className="h-full w-auto object-contain"
            decoding="async"
            loading="lazy"
            src="/app/google.png"
          />
        </a>
      </div>

      {/* Desktop: static row that scales with the column (no overflow at md) */}
      <div className="mx-auto hidden max-w-[1008px] grid-cols-6 items-end gap-3 md:grid lg:gap-4">
        {phones.map((phone, i) => (
          <img
            key={i}
            alt={phone.label}
            className="h-auto w-full object-contain drop-shadow-[0_18px_24px_rgba(16,42,30,0.12)]"
            decoding="async"
            loading="lazy"
            src={phone.img}
          />
        ))}
      </div>

      {/* Mobile: Embla carousel (autoplay unless reduced motion) */}
      <div ref={emblaRef} className="-mx-5 overflow-hidden sm:-mx-8 md:hidden">
        <div className="flex gap-3">
          {phones.map((phone, i) => (
            <div key={i} className="h-64 shrink-0">
              <img
                alt={phone.label}
                className="mx-auto h-full w-auto object-contain"
                decoding="async"
                loading="lazy"
                src={phone.img}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
