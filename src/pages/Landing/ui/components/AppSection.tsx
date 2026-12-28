import { useMemo } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";

import { Band, SectionHeading } from "./landingUi";

import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/shared/config/stores";

const phones = [
  { img: "/app/screens/splash.webp", key: "splash" },
  { img: "/app/screens/home.webp", key: "home" },
  { img: "/app/screens/games.webp", key: "games" },
  { img: "/app/screens/lessons.webp", key: "lessons" },
  { img: "/app/screens/home-girl.webp", key: "homeGirl" },
  { img: "/app/screens/lessons-girl.webp", key: "lessonsGirl" },
];

/** A screenshot of the app in a plain phone body. */
function Phone({ img, alt }: { img: string; alt: string }) {
  return (
    <div className="rounded-[26px] bg-ink p-[5px] lg:rounded-[30px]">
      <img
        alt={alt}
        className="aspect-[23/50] h-auto w-full rounded-[21px] object-cover lg:rounded-[25px]"
        decoding="async"
        height={957}
        loading="lazy"
        src={img}
        width={440}
      />
    </div>
  );
}

const STORE_BADGE =
  "block h-12 cursor-pointer overflow-hidden rounded-xl transition-transform duration-200 outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-95 md:h-14";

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
      <Band className="py-16 md:py-24" tone="peri">
        <SectionHeading
          className="mb-8 md:mb-10"
          eyebrow={t("landing.nav.app")}
          subtitle={t("landing.app.subtitle")}
          title={t("landing.app.title")}
          tone="band"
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
        <div className="mx-auto hidden max-w-[1008px] grid-cols-6 gap-3 md:grid lg:gap-4">
          {phones.map((phone) => (
            <Phone
              key={phone.key}
              alt={t(`landing.app.screens.${phone.key}`)}
              img={phone.img}
            />
          ))}
        </div>

        {/* Mobile: Embla carousel (autoplay unless reduced motion) */}
        <div
          ref={emblaRef}
          className="-mx-5 overflow-hidden sm:-mx-8 md:hidden"
        >
          <div className="flex">
            {phones.map((phone) => (
              <div key={phone.key} className="w-[11.75rem] shrink-0 pl-3">
                <Phone
                  alt={t(`landing.app.screens.${phone.key}`)}
                  img={phone.img}
                />
              </div>
            ))}
          </div>
        </div>
      </Band>
    </section>
  );
}
