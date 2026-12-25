import type { CSSProperties } from "react";

import { useMemo } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";

import { Reveal, SeaHeading } from "../ocean/Ocean";

import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/shared/config/stores";

const phones = [
  { img: "/app/screens/splash.webp", key: "splash" },
  { img: "/app/screens/home.webp", key: "home" },
  { img: "/app/screens/games.webp", key: "games" },
  { img: "/app/screens/lessons.webp", key: "lessons" },
  { img: "/app/screens/home-girl.webp", key: "homeGirl" },
  { img: "/app/screens/lessons-girl.webp", key: "lessonsGirl" },
];

/** Fan of phones on wide screens: turn and drop of each one. */
const FAN = [
  { r: -11, y: 54 },
  { r: -6.5, y: 18 },
  { r: -2, y: 0 },
  { r: 2, y: 0 },
  { r: 6.5, y: 18 },
  { r: 11, y: 54 },
];

/** A screenshot of the app in a plain phone body. */
function Phone({ img, alt }: { img: string; alt: string }) {
  return (
    <div className="rounded-[26px] bg-ink p-[5px] shadow-[0_30px_50px_-20px_rgba(2,16,50,0.85)] lg:rounded-[30px]">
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
  "block h-12 cursor-pointer overflow-hidden rounded-xl ring-1 ring-white/30 transition-transform duration-200 outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-95 md:h-14";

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
    // min-w-0: this section is a grid item, and the carousel track below is
    // wider than a phone screen; without it the grid stretches the page.
    <section className="relative min-w-0 scroll-mt-24" id="app">
      {/* A soft light behind the phones */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[70%] w-[90%] -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(94_200_255_/_0.3),transparent)]"
      />
      <SeaHeading
        className="mb-8 md:mb-10"
        eyebrow={t("landing.nav.app")}
        subtitle={t("landing.app.subtitle")}
        title={t("landing.app.title")}
      />
      <Reveal className="mb-12 flex justify-center gap-3 md:mb-16 md:gap-4">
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
      </Reveal>

      {/* Desktop: a fan of phones; each one straightens up on hover */}
      <ul className="mx-auto hidden max-w-[1008px] grid-cols-6 gap-3 pb-14 md:grid lg:gap-4">
        {phones.map((phone, i) => (
          <Reveal key={phone.key} as="li" delay={i * 0.06} y={60}>
            <div
              className="transition-transform duration-500 ease-out [transform:translateY(var(--y))_rotate(var(--r))] hover:[transform:translateY(-14px)_rotate(0deg)_scale(1.04)] motion-reduce:transition-none"
              style={
                {
                  "--r": `${FAN[i].r}deg`,
                  "--y": `${FAN[i].y}px`,
                } as CSSProperties
              }
            >
              <Phone
                alt={t(`landing.app.screens.${phone.key}`)}
                img={phone.img}
              />
            </div>
          </Reveal>
        ))}
      </ul>

      {/* Mobile: Embla carousel (autoplay unless reduced motion) */}
      {/* pb-16 leaves room for the phone shadows, which overflow-hidden would cut */}
      <div
        ref={emblaRef}
        className="-mx-5 -mb-8 overflow-hidden sm:-mx-8 md:hidden"
      >
        <div className="flex pb-16">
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
    </section>
  );
}
