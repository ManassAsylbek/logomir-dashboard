import { useEffect, useRef, useState } from "react";
import { Menu } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

import Sidebar from "@/widgets/Sidebar/ui/Sidebar";

/**
 * Staff shell: a floating menu on desktop, a top bar + slide-in drawer on
 * phones and tablets. The page scrolls under the menu, so the coloured strip of
 * PageHeader runs across the whole window.
 */
const DefaultLayout = ({ children }: { children: React.ReactNode }) => {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  // The page scrolls inside <main>, not the window, so the browser doesn't
  // reset it between routes: a new page used to open scrolled halfway down.
  // Only on path changes — filters in the query string keep the position.
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  // Close the drawer on navigation and on Escape.
  useEffect(() => setIsDrawerOpen(false), [pathname]);
  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && setIsDrawerOpen(false);

    document.addEventListener("keydown", onKey);

    return () => document.removeEventListener("keydown", onKey);
  }, [isDrawerOpen]);

  return (
    <div className="relative h-dvh bg-canvas">
      {/* Desktop sidebar */}
      <div className="absolute inset-y-3 left-3 z-20 hidden lg:block">
        <Sidebar />
      </div>

      {/* Mobile drawer */}
      {isDrawerOpen && (
        <div
          aria-modal="true"
          className="lg:hidden fixed inset-0 z-50 flex"
          role="dialog"
        >
          <button
            aria-label={t("common.close")}
            className="absolute inset-0 bg-deep-sky/40 backdrop-blur-[1px]"
            type="button"
            onClick={() => setIsDrawerOpen(false)}
          />
          <div className="relative h-full p-2 animate-[slideIn_.2s_ease-out]">
            <Sidebar
              onClose={() => setIsDrawerOpen(false)}
              onNavigate={() => setIsDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="flex h-full min-w-0 flex-col">
        {/* Mobile top bar */}
        <header className="lg:hidden z-30 flex h-14 shrink-0 items-center gap-3 rounded-b-[22px] bg-white px-4 shadow-[0_8px_20px_-12px_rgba(0,62,113,0.35)]">
          <button
            aria-label={t("nav.menu")}
            className="-ml-2 rounded-xl p-2 text-ink hover:bg-brand-50"
            type="button"
            onClick={() => setIsDrawerOpen(true)}
          >
            <Menu size={22} />
          </button>
          <img
            alt="Логомир"
            className="object-contain"
            height={32}
            src="/logo-dolphin.png"
            width={32}
          />
          <span className="text-[17px] font-bold text-ink">Логомир</span>
        </header>

        <main
          ref={mainRef}
          className="-mt-4 flex-1 overflow-y-auto pt-4 lg:mt-0 lg:pt-0"
        >
          {/* `clip`, not `hidden`: no scroll container of its own. */}
          <div className="min-h-full overflow-x-clip lg:pl-[17.5rem]">
            <div className="mx-auto w-full max-w-[1440px] p-4 md:p-6 lg:p-8">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DefaultLayout;
