import { MapPin, Phone } from "lucide-react";
import { useTranslation } from "react-i18next";

import { FooterShip } from "../ocean/FooterShip";
import { SeaFloor } from "../ocean/SeaFloor";

import { useBranches } from "@/shared/services/branches/useBranches";
import { displayPhone } from "@/shared/lib/phone";
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/shared/config/stores";

const FOOTER_LINK =
  "-mx-2 rounded-lg px-2 py-1 font-semibold text-ink transition-colors outline-none hover:text-primary hover:underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-primary/60";

const STORE_BADGE =
  "block h-10 cursor-pointer transition-transform duration-200 outline-none focus-visible:ring-2 focus-visible:ring-primary/60 rounded-lg motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-95";

export function LandingFooter() {
  const { t } = useTranslation();
  // Real contacts come from the branches in the admin panel (the footer used
  // to show a template Dubai address and non-clickable WhatsApp/Email labels).
  const { data: branchesData } = useBranches(undefined, { isPublic: true });
  const branches = (branchesData?.results ?? []).filter(
    (b) => b.address || b.phone_number,
  );

  return (
    <footer className="relative isolate overflow-hidden pt-8 text-white">
      {/* The footer is written on the hull of a ship */}
      <FooterShip>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:gap-10">
          <div className="max-w-sm">
            <p className="mb-5 text-base font-semibold leading-relaxed text-ink md:text-lg">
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
          <nav className="flex shrink-0 flex-col gap-1 text-base">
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
        </div>
        {branches.length > 0 && (
          <div className="mt-8 border-t-2 border-dashed border-primary/25 pt-6">
            <span className="text-lg font-bold text-primary">
              {t("landing.footer.contacts")}
            </span>
            <div className="mt-3 grid gap-5 md:grid-cols-3">
              {branches.map((b) => (
                <div key={b.id} className="flex flex-col gap-1.5 text-sm">
                  {b.name && <span className="font-bold">{b.name}</span>}
                  {b.address && (
                    <span className="inline-flex items-start gap-2">
                      <MapPin
                        aria-hidden="true"
                        className="mt-0.5 shrink-0 text-primary"
                        size={14}
                      />
                      {[b.city, b.address].filter(Boolean).join(", ")}
                    </span>
                  )}
                  {b.phone_number && (
                    <a
                      className="-my-1 inline-flex items-center gap-2 rounded py-1.5 font-semibold transition-colors outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/60"
                      href={`tel:${b.phone_number.replace(/[^\d+]/g, "")}`}
                    >
                      <Phone
                        aria-hidden="true"
                        className="shrink-0 text-primary"
                        size={14}
                      />
                      {displayPhone(b.phone_number)}
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </FooterShip>

      {/* The sea floor: the chest, the starfish and the shell answer a tap */}
      <SeaFloor className="-mt-[11.75rem] md:-mt-[15.25rem]" />
      <div className="pointer-events-none relative -mt-12 px-5 pb-5 text-center sm:px-8 md:-mt-14 md:px-16">
        <span className="text-xs font-semibold text-[#7a4b00]">
          {t("landing.footer.copyright")}
        </span>
      </div>
    </footer>
  );
}
