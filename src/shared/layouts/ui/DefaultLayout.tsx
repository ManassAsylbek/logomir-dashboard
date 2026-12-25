import { useEffect, useRef, useState } from "react";
import { Menu } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

import Sidebar from "@/widgets/Sidebar/ui/Sidebar";

/**
 * Staff shell: fixed sidebar on desktop, a top bar + slide-in drawer on
 * phones and tablets (the old layout had a 288px sidebar that squeezed the
 * content off-screen on mobile).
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
    <div className="flex h-screen bg-canvas">
      {/* Desktop sidebar */}
      <div className="hidden lg:block shrink-0">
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
            className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
            type="button"
            onClick={() => setIsDrawerOpen(false)}
          />
          <div className="relative h-full shadow-2xl animate-[slideIn_.2s_ease-out]">
            <Sidebar
              onClose={() => setIsDrawerOpen(false)}
              onNavigate={() => setIsDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col h-full">
        {/* Mobile top bar */}
        <header className="lg:hidden sticky top-0 z-30 flex items-center gap-3 px-4 h-14 bg-white/85 backdrop-blur-md border-b border-black/[0.06]">
          <button
            aria-label={t("nav.menu")}
            className="p-2 -ml-2 rounded-full text-gray-700 hover:bg-gray-100"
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
          <span className="font-semibold text-gray-900">Логомир</span>
        </header>

        <main ref={mainRef} className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[1440px] p-4 md:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DefaultLayout;
