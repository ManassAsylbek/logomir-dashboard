import { MapPin, Phone } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useBranches } from "@/shared/services/branches/useBranches";
import { displayPhone } from "@/shared/lib/phone";
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/shared/config/stores";
import { Fish, Wave } from "@/shared/ui/brand";

const FOOTER_LINK =
  "-mx-2 rounded-lg px-2 py-1 text-white/90 transition-colors outline-none hover:text-white hover:underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-white/70";

const STORE_BADGE =
  "block h-10 cursor-pointer transition-transform duration-200 outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded-lg motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-95";

export function LandingFooter() {
  const { t } = useTranslation();
  // Real contacts come from the branches in the admin panel (the footer used
  // to show a template Dubai address and non-clickable WhatsApp/Email labels).
  const { data: branchesData } = useBranches(undefined, { isPublic: true });
  const branches = (branchesData?.results ?? []).filter(
    (b) => b.address || b.phone_number,
  );

  return (
    <footer className="relative isolate overflow-hidden pt-28 text-white md:pt-40">
      {/* The sea of the app's start screen; the text stands on its dark part. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <Wave className="h-full" color="#80dcfb" crest={30} period={620} />
        <Wave
          className="h-[calc(100%-1.75rem)]"
          color="#45c6f6"
          crest={36}
          period={480}
        />
        <Wave
          className="h-[calc(100%-3.5rem)] md:h-[calc(100%-4.5rem)]"
          color="#1391e6"
          crest={32}
          period={700}
        />
        <Wave
          className="h-[calc(100%-5.5rem)] md:h-[calc(100%-7.5rem)]"
          color="#0b5fb8"
          crest={28}
          period={560}
        />
        <Fish className="absolute right-[12%] top-14 w-14 motion-safe:animate-drift md:top-20 md:w-20" />
        <Fish
          className="absolute left-[9%] top-20 w-10 -scale-x-100 motion-safe:animate-drift md:top-28 md:w-14"
          color="#ff5c9a"
          fin="#e22f77"
        />
      </div>
      <div className="mx-auto max-w-6xl px-5 pb-7 sm:px-8 md:px-16">
        <div className="mb-10 flex flex-col justify-between gap-10 md:flex-row">
          <div className="max-w-sm">
            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-[26px] bg-white">
              <img
                alt="Logomir"
                className="h-16 w-auto"
                decoding="async"
                loading="lazy"
                src="/logo-dolphin.png"
              />
            </div>
            <p className="mb-5 text-base leading-relaxed text-white">
              {t("landing.footer.desc")}
            </p>
            <div className="flex gap-3">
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
          </div>
          <div className="flex flex-col gap-10 text-base sm:flex-row sm:gap-16">
            <nav className="flex flex-col gap-1">
              <a className={FOOTER_LINK} href="#app">
                {t("landing.footer.appMobile")}
              </a>
              <a className={FOOTER_LINK} href="#formats">
                {t("landing.footer.tariffs")}
              </a>
              <a className={FOOTER_LINK} href="#why">
                {t("landing.footer.whyUs")}
              </a>
            </nav>
            {branches.length > 0 && (
              <div className="flex max-w-xs flex-col gap-4 text-white/90">
                <span className="text-lg font-bold text-white">
                  {t("landing.footer.contacts")}
                </span>
                {branches.map((b) => (
                  <div key={b.id} className="flex flex-col gap-1.5 text-sm">
                    {b.name && (
                      <span className="font-semibold text-white">{b.name}</span>
                    )}
                    {b.address && (
                      <span className="inline-flex items-start gap-2">
                        <MapPin
                          aria-hidden="true"
                          className="mt-0.5 shrink-0"
                          size={14}
                        />
                        {[b.city, b.address].filter(Boolean).join(", ")}
                      </span>
                    )}
                    {b.phone_number && (
                      <a
                        className="inline-flex items-center gap-2 rounded transition-colors outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-white/70 -my-1 py-1.5"
                        href={`tel:${b.phone_number.replace(/[^\d+]/g, "")}`}
                      >
                        <Phone
                          aria-hidden="true"
                          className="shrink-0"
                          size={14}
                        />
                        {displayPhone(b.phone_number)}
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-col items-start justify-between gap-4 border-t border-white/20 pt-6 md:flex-row">
          <span className="text-xs text-white/90">
            {t("landing.footer.copyright")}
          </span>
        </div>
      </div>
    </footer>
  );
}
