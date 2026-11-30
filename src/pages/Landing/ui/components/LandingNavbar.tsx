import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  NavbarMenuToggle,
  NavbarMenu,
  NavbarMenuItem,
} from "@heroui/navbar";
import { Button } from "@heroui/button";
import { LogIn, LogOut } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import { btn } from "./landingUi";

import { getAccessToken } from "@/shared/api/axios";
import { logout } from "@/shared/lib/session";

interface LandingNavbarProps {
  /** Opens the login modal. */
  onOpenModal: () => void;
  /** Opens the booking wizard; when set, a primary "Записаться" CTA is shown. */
  onBook?: () => void;
}

export function LandingNavbar({ onOpenModal, onBook }: LandingNavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isLoggedIn = Boolean(getAccessToken());
  const { i18n, t } = useTranslation();

  const menuItems = [
    { label: t("landing.nav.lessons"), href: "/lessons" },
    { label: t("landing.nav.whyUs"), href: "#why" },
    { label: t("landing.nav.app"), href: "#app" },
    { label: t("landing.nav.news"), href: "#news" },
    { label: t("landing.nav.tariffs"), href: "#formats" },
  ];

  const handleLogout = () => {
    logout(queryClient);
    setIsMenuOpen(false);
    navigate("/");
  };

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    e.preventDefault();
    if (href.startsWith("#")) {
      const scroll = () => {
        const el = document.querySelector(href);
        const reduce = window.matchMedia?.(
          "(prefers-reduced-motion: reduce)",
        ).matches;

        if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      };

      if (window.location.pathname !== "/") {
        navigate("/");
        setTimeout(scroll, 300);
      } else {
        scroll();
      }
    } else if (href === "/lessons" && !isLoggedIn) {
      onOpenModal();
    } else {
      navigate(href);
    }
  };

  return (
    <Navbar
      className="fixed top-3 left-0 right-0 z-40 bg-transparent"
      classNames={{
        base: "shadow-none bg-transparent backdrop-blur-none backdrop-saturate-100",
        wrapper:
          "bg-white/95 backdrop-blur-md rounded-2xl ring-1 ring-black/5 shadow-[0_10px_30px_-12px_rgba(16,24,40,0.28)] px-3 sm:px-4 md:px-5 mx-3 sm:mx-4 md:mx-auto max-w-6xl h-14 gap-2",
        menu: "bg-white/95 backdrop-blur-md pt-6 px-5 gap-1",
      }}
      isMenuOpen={isMenuOpen}
      maxWidth="xl"
      position="sticky"
      onMenuOpenChange={setIsMenuOpen}
    >
      {/* Mobile toggle */}
      <NavbarContent className="lg:!hidden" justify="start">
        <NavbarMenuToggle
          className="h-11 w-11 -ml-2 rounded-full"
          aria-label={
            isMenuOpen ? t("landing.nav.closeMenu") : t("landing.nav.openMenu")
          }
        />
      </NavbarContent>

      <NavbarBrand>
        <a
          className="rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#15803d]"
          href="/"
        >
          <img alt="Logomir" className="h-14 w-auto" src="/logo.png" />
        </a>
      </NavbarBrand>

      {/* Desktop nav links */}
      {/* lg+: at 768–1023px links + language + both buttons don't fit. */}
      <NavbarContent className="hidden lg:flex gap-1 xl:gap-2" justify="center">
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

      {/* CTA button */}
      <NavbarContent justify="end">
        {/* Language switcher */}
        <NavbarItem>
          <div className="flex rounded-full bg-gray-100 p-0.5">
            {["ru", "kg"].map((lang) => (
              <button
                key={lang}
                aria-pressed={i18n.language === lang}
                className={`h-8 min-w-9 rounded-full px-2.5 text-xs font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#15803d] ${
                  i18n.language === lang
                    ? "bg-ink text-white shadow-sm"
                    : "text-ink/70 hover:text-ink"
                }`}
                type="button"
                onClick={() => i18n.changeLanguage(lang)}
              >
                {lang.toUpperCase()}
              </button>
            ))}
          </div>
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
        <NavbarItem className={onBook ? "hidden lg:flex" : undefined}>
          {isLoggedIn ? (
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

      {/* Mobile menu */}
      <NavbarMenu>
        {menuItems.map((item) => (
          <NavbarMenuItem key={item.href}>
            <a
              className="block w-full rounded-2xl px-4 py-3 text-lg font-semibold text-ink transition-colors hover:bg-[#f0fdf4] hover:text-[#15803d]"
              href={item.href}
              onClick={(e) => {
                handleNavClick(e, item.href);
                setIsMenuOpen(false);
              }}
            >
              {item.label}
            </a>
          </NavbarMenuItem>
        ))}
        <NavbarMenuItem>
          {isLoggedIn ? (
            <Button
              disableRipple
              className={btn(
                "secondary",
                "md",
                "mt-4 w-full data-[hover=true]:opacity-100",
              )}
              endContent={<LogOut size={18} />}
              onPress={() => {
                setIsMenuOpen(false);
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
                "md",
                "mt-4 w-full data-[hover=true]:opacity-100",
              )}
              endContent={<LogIn size={18} />}
              onPress={() => {
                setIsMenuOpen(false);
                onOpenModal();
              }}
            >
              {t("landing.nav.login")}
            </Button>
          )}
        </NavbarMenuItem>
      </NavbarMenu>
    </Navbar>
  );
}
