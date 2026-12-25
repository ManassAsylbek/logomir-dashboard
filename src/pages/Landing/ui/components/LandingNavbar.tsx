import { useEffect, useId, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar, NavbarBrand, NavbarContent, NavbarItem } from "@heroui/navbar";
import { Button } from "@heroui/button";
import { cn } from "@heroui/theme";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Heart,
  LayoutDashboard,
  LogIn,
  LogOut,
  Newspaper,
  Smartphone,
  Tag,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import { FOCUS_RING, btn } from "./landingUi";

import { getAccessToken } from "@/shared/api/axios";
import { getRouteMain } from "@/shared/const/router";
import {
  getRememberedRole,
  getStaffRoleLabelKey,
  getUserRole,
  logout,
} from "@/shared/lib/session";
import useUser from "@/shared/services/user/useUser";

interface LandingNavbarProps {
  /** Opens the login modal. */
  onOpenModal: () => void;
  /** Opens the booking wizard; when set, a primary "Записаться" CTA is shown. */
  onBook?: () => void;
}

const LANGS = ["ru", "kg"] as const;

/** RU / KG pill switcher, used in the header (sm+) and in the mobile menu. */
function LanguageSwitch({ className }: { className?: string }) {
  const { i18n } = useTranslation();

  return (
    <div className={cn("flex rounded-full bg-gray-100 p-0.5", className)}>
      {LANGS.map((lang) => (
        <button
          key={lang}
          aria-pressed={i18n.language === lang}
          className={cn(
            "h-8 min-w-9 rounded-full px-2.5 text-xs font-semibold transition-colors",
            FOCUS_RING,
            i18n.language === lang
              ? "bg-ink text-white shadow-sm"
              : "text-ink/70 hover:text-ink",
          )}
          type="button"
          onClick={() => i18n.changeLanguage(lang)}
        >
          {lang.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

/** Two bars that fold into a cross. */
function BurgerIcon({ open }: { open: boolean }) {
  const bar =
    "absolute left-1/2 h-[2px] w-[18px] -translate-x-1/2 rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(.65,0,.35,1)] motion-reduce:transition-none";

  return (
    <span aria-hidden="true" className="relative block h-5 w-5">
      <span
        className={cn(
          bar,
          "top-1/2",
          open ? "-translate-y-1/2 rotate-45" : "-translate-y-[4px]",
        )}
      />
      <span
        className={cn(
          bar,
          "top-1/2",
          open ? "-translate-y-1/2 -rotate-45" : "translate-y-[2px]",
        )}
      />
    </span>
  );
}

/**
 * Smooth-scrolls to a landing section. Images above it keep loading while the
 * page moves, which pushes the section down, so the position is corrected once
 * the scroll settles.
 */
const scrollToSection = (hash: string) => {
  const el = document.querySelector<HTMLElement>(hash);

  if (!el) return;
  const reduce = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const behavior: ScrollBehavior = reduce ? "auto" : "smooth";

  el.scrollIntoView({ behavior });
  if (reduce) return;

  const settle = () => {
    const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;

    if (Math.abs(el.getBoundingClientRect().top - margin) > 8) {
      el.scrollIntoView({ behavior });
    }
  };

  if ("onscrollend" in window) {
    window.addEventListener("scrollend", settle, { once: true });
  } else {
    setTimeout(settle, 900);
  }
};

export function LandingNavbar({ onOpenModal, onBook }: LandingNavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isLoggedIn = Boolean(getAccessToken());
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Staff who come back to the landing get a way into the admin panel.
  // The profile decides; the role remembered at login covers the first paint.
  const { data: me } = useUser();
  const role = isLoggedIn ? (me ? getUserRole(me) : getRememberedRole()) : null;
  const isStaff = role === "therapist";
  const adminHref = getRouteMain();
  // "Айгуль · Логопед"; one word when the name is the role itself.
  const staffLine = [
    ...new Set([me?.full_name?.trim(), t(getStaffRoleLabelKey(me))]),
  ]
    .filter(Boolean)
    .join(" · ");

  const menuItems = [
    // "Занятия" is the student cabinet; staff have the admin link instead.
    ...(isStaff
      ? []
      : [
          { label: t("landing.nav.lessons"), href: "/lessons", icon: BookOpen },
        ]),
    { label: t("landing.nav.whyUs"), href: "#why", icon: Heart },
    { label: t("landing.nav.app"), href: "#app", icon: Smartphone },
    { label: t("landing.nav.news"), href: "#news", icon: Newspaper },
    { label: t("landing.nav.tariffs"), href: "#formats", icon: Tag },
  ];

  const closeMenu = (restoreFocus = true) => {
    setIsMenuOpen(false);
    if (restoreFocus) toggleRef.current?.focus();
  };

  // While the menu is open: lock page scroll, close on Esc, close when the
  // window grows to the desktop layout (the toggle disappears there).
  useEffect(() => {
    if (!isMenuOpen) return;

    const prevOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>("a, button")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onDesktop = () => desktop.matches && closeMenu(false);

    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onDesktop);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [isMenuOpen]);

  const handleLogout = () => {
    logout(queryClient);
    setIsMenuOpen(false);
    navigate("/");
  };

  // Section picked in the mobile menu; scrolled to once the menu has closed
  // and the page is unlocked (a smooth scroll on a locked body stops short).
  const pendingHash = useRef<string | null>(null);

  useEffect(() => {
    if (isMenuOpen || !pendingHash.current) return;
    const hash = pendingHash.current;

    pendingHash.current = null;
    scrollToSection(hash);
  }, [isMenuOpen]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    e.preventDefault();
    if (href.startsWith("#")) {
      if (window.location.pathname !== "/") {
        navigate("/");
        setTimeout(() => scrollToSection(href), 300);
      } else if (isMenuOpen) {
        pendingHash.current = href;
      } else {
        scrollToSection(href);
      }
    } else if (href === "/lessons" && !isLoggedIn) {
      onOpenModal();
    } else {
      navigate(href);
    }
  };

  const panelMotion = reduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: -10, scale: 0.97 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: -8, scale: 0.98 },
      };

  return (
    <>
      <Navbar
        className="fixed top-3 left-0 right-0 z-40 bg-transparent"
        classNames={{
          base: "shadow-none bg-transparent backdrop-blur-none backdrop-saturate-100",
          wrapper:
            "bg-white/95 backdrop-blur-md rounded-2xl ring-1 ring-black/5 shadow-[0_10px_30px_-12px_rgba(16,24,40,0.28)] px-3 sm:px-4 md:px-5 mx-3 sm:mx-4 md:mx-auto max-w-6xl h-14 gap-2",
        }}
        maxWidth="xl"
        position="sticky"
      >
        {/* Mobile toggle */}
        <NavbarContent className="lg:!hidden" justify="start">
          <button
            ref={toggleRef}
            aria-controls={menuId}
            aria-expanded={isMenuOpen}
            aria-label={
              isMenuOpen
                ? t("landing.nav.closeMenu")
                : t("landing.nav.openMenu")
            }
            className={cn(
              "-ml-1 flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors",
              FOCUS_RING,
              isMenuOpen
                ? "bg-ink text-white"
                : "bg-gray-100 hover:bg-gray-200",
            )}
            type="button"
            onClick={() => setIsMenuOpen((v) => !v)}
          >
            <BurgerIcon open={isMenuOpen} />
          </button>
        </NavbarContent>

        <NavbarBrand>
          <a
            className="rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#15803d]"
            href="/"
          >
            <img alt="Logomir" className="h-14 w-auto" src="/logo-dolphin.png" />
          </a>
        </NavbarBrand>

        {/* Desktop nav links */}
        {/* lg+: at 768–1023px links + language + both buttons don't fit. */}
        <NavbarContent
          className="hidden lg:flex gap-1 xl:gap-2"
          justify="center"
        >
          {menuItems.map((item) => (
            <NavbarItem key={item.href}>
              <Link
                className="rounded-full px-3 py-2 text-[15px] font-medium text-ink/80 transition-colors outline-none hover:bg-[#f0fdf4] hover:text-[#15803d] focus-visible:ring-2 focus-visible:ring-[#15803d] lg:text-base"
                to={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
              >
                {item.label}
              </Link>
            </NavbarItem>
          ))}
        </NavbarContent>

        <NavbarContent justify="end">
          {/* On phones the language switch lives in the menu. */}
          <NavbarItem className="hidden sm:flex">
            <LanguageSwitch />
          </NavbarItem>

          {onBook && (
            <NavbarItem>
              <Button
                disableRipple
                className={btn(
                  "primary",
                  "sm",
                  "h-10 min-w-0 px-4 md:px-5 data-[hover=true]:opacity-100",
                )}
                onPress={onBook}
              >
                {t("landing.nav.book")}
              </Button>
            </NavbarItem>
          )}
          <NavbarItem
            className={cn(
              onBook ? "hidden lg:flex" : undefined,
              isStaff && "items-center gap-1.5",
            )}
          >
            {isStaff ? (
              <>
                <Link
                  className={btn("secondary", "sm", "h-10 min-w-0 px-4")}
                  to={adminHref}
                >
                  <LayoutDashboard aria-hidden="true" size={16} />
                  {t("landing.nav.admin", "Админ-панель")}
                </Link>
                <button
                  aria-label={t("landing.nav.logout")}
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-ink",
                    FOCUS_RING,
                  )}
                  title={t("landing.nav.logout")}
                  type="button"
                  onClick={handleLogout}
                >
                  <LogOut aria-hidden="true" size={17} />
                </button>
              </>
            ) : isLoggedIn ? (
              <Button
                disableRipple
                className={btn(
                  "secondary",
                  "sm",
                  "h-10 min-w-0 data-[hover=true]:opacity-100",
                )}
                endContent={<LogOut size={16} />}
                onPress={handleLogout}
              >
                {t("landing.nav.logout")}
              </Button>
            ) : (
              <Button
                disableRipple
                className={btn(
                  onBook ? "secondary" : "primary",
                  "sm",
                  "h-10 min-w-0 data-[hover=true]:opacity-100",
                )}
                endContent={<LogIn size={16} />}
                onPress={onOpenModal}
              >
                {t("landing.nav.login")}
              </Button>
            )}
          </NavbarItem>
        </NavbarContent>
      </Navbar>

      {/* Mobile menu: a card that drops from the header over a dimmed page. */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              key="menu-backdrop"
              animate={{ opacity: 1 }}
              aria-hidden="true"
              className="fixed inset-0 z-30 bg-ink/25 backdrop-blur-[2px] lg:hidden"
              exit={{ opacity: 0 }}
              initial={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => closeMenu(false)}
            />
            <motion.div
              key="menu-panel"
              ref={panelRef}
              {...panelMotion}
              className="fixed inset-x-3 top-[76px] z-40 max-h-[calc(100dvh-88px)] origin-top overflow-y-auto rounded-3xl bg-white p-2 shadow-[0_24px_48px_-16px_rgba(16,24,40,0.35)] ring-1 ring-black/5 sm:inset-x-4 lg:hidden"
              id={menuId}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {isStaff && (
                <Link
                  className={cn(
                    "group mb-1 flex items-center gap-3 rounded-2xl bg-ink p-3 text-white transition-colors hover:bg-ink-soft",
                    FOCUS_RING,
                    "focus-visible:ring-offset-0",
                  )}
                  to={adminHref}
                  onClick={() => closeMenu(false)}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#4ade80]">
                    <LayoutDashboard
                      aria-hidden="true"
                      size={19}
                      strokeWidth={2}
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[16px] font-semibold">
                      {t("landing.nav.admin", "Админ-панель")}
                    </span>
                    <span className="block truncate text-xs text-white/60">
                      {staffLine}
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    className="shrink-0 text-white/70 transition-transform group-hover:translate-x-0.5"
                    size={18}
                  />
                </Link>
              )}

              <nav aria-label={t("landing.nav.menu", "Меню")}>
                <ul className="flex flex-col">
                  {menuItems.map(({ href, label, icon: Icon }, i) => (
                    <motion.li
                      key={href}
                      animate={{ opacity: 1, y: 0 }}
                      initial={reduceMotion ? false : { opacity: 0, y: -4 }}
                      transition={{ delay: 0.04 + i * 0.035, duration: 0.2 }}
                    >
                      <a
                        className={cn(
                          "group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[17px] font-semibold text-ink transition-colors hover:bg-[#f0fdf4] active:bg-[#dcfce7]",
                          FOCUS_RING,
                          "focus-visible:ring-offset-0",
                        )}
                        href={href}
                        onClick={(e) => {
                          closeMenu(false);
                          handleNavClick(e, href);
                        }}
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f0fdf4] text-[#15803d] ring-1 ring-inset ring-[#15803d]/10 transition-colors group-hover:bg-white">
                          <Icon aria-hidden="true" size={19} strokeWidth={2} />
                        </span>
                        <span className="min-w-0 flex-1 truncate">{label}</span>
                        <ChevronRight
                          aria-hidden="true"
                          className="shrink-0 text-gray-300 transition-[color,transform] group-hover:translate-x-0.5 group-hover:text-[#15803d]"
                          size={18}
                        />
                      </a>
                    </motion.li>
                  ))}
                </ul>
              </nav>

              <div className="mx-1 mt-2 flex items-center gap-2 rounded-2xl bg-gray-50 p-2">
                <LanguageSwitch className="shrink-0 bg-white ring-1 ring-inset ring-black/5" />
                {isLoggedIn ? (
                  <Button
                    disableRipple
                    className={btn(
                      "ghost",
                      "sm",
                      "ml-auto h-10 min-w-0 bg-white text-gray-700 ring-1 ring-inset ring-black/5 hover:bg-gray-100 data-[hover=true]:opacity-100",
                    )}
                    endContent={<LogOut size={16} />}
                    onPress={() => {
                      closeMenu(false);
                      handleLogout();
                    }}
                  >
                    {t("landing.nav.logout")}
                  </Button>
                ) : (
                  <Button
                    disableRipple
                    className={btn(
                      onBook ? "secondary" : "primary",
                      "sm",
                      "ml-auto h-10 min-w-0 data-[hover=true]:opacity-100",
                    )}
                    endContent={<LogIn size={16} />}
                    onPress={() => {
                      closeMenu(false);
                      onOpenModal();
                    }}
                  >
                    {t("landing.nav.login")}
                  </Button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
