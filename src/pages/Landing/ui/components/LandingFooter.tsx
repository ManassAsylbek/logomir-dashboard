import { MapPin, Phone } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useBranches } from "@/shared/services/branches/useBranches";
import { displayPhone } from "@/shared/lib/phone";
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/shared/config/stores";

const FOOTER_LINK =
  "-mx-2 rounded-lg px-2 py-1 text-green-50 transition-colors outline-none hover:text-white hover:underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-white/70";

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
    <footer className="mx-auto w-full max-w-6xl rounded-t-[32px] bg-[#3a7d44] px-5 pt-12 pb-7 text-white sm:px-8 md:rounded-t-[48px] md:px-16 md:pt-16">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col justify-between gap-10 md:flex-row">
          <div className="max-w-sm">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#CFF2E8] shadow-sm ring-1 ring-black/5">
              <img
                alt="Logomir"
                className="h-15 w-auto"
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
              <div className="flex max-w-xs flex-col gap-4 text-green-50">
                <span className="text-sm font-semibold uppercase tracking-wider text-white">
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
        <div className="flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 md:flex-row">
          <span className="text-xs text-green-50">
            {t("landing.footer.copyright")}
          </span>
        </div>
      </div>
    </footer>
  );
}
