import { cn } from "@heroui/theme";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, Settings, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
  isLinkActive,
  SidebarLink,
  useSidebarSections,
} from "@/widgets/Sidebar/model/constants";
import {
  getRouteAuth,
  getRouteMain,
  getRouteSettings,
} from "@/shared/const/router";
import { logout, getStaffRoleLabelKey } from "@/shared/lib/session";
import { getSectionTone, PASTEL } from "@/shared/ui/brand";
import { UserAvatar } from "@/shared/ui/UserAvatar";
import useUser from "@/shared/services/user/useUser";
import { useAccess } from "@/shared/services/user/useAccess";
import { useConsultationStats } from "@/shared/services/consultations/useConsultationStats";
import { useSupportUnread } from "@/shared/services/support/useSupport";

interface SidebarProps {
  /** Mobile drawer: called after a link is clicked so the drawer closes. */
  onNavigate?: () => void;
  /** Mobile drawer: shows the close button. */
  onClose?: () => void;
}

const LANGUAGES = ["ru", "kg"] as const;

const NavItem = ({
  link,
  active,
  badge,
  onNavigate,
}: {
  link: Pick<SidebarLink, "href" | "icon" | "label">;
  active: boolean;
  badge?: number;
  onNavigate?: () => void;
}) => (
  <Link
    aria-current={active ? "page" : undefined}
    className={cn(
      "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[14px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand-500",
      active
        ? cn("font-bold", PASTEL[getSectionTone(link.href)])
        : "font-medium text-gray-600 hover:bg-brand-50 hover:text-ink",
    )}
    to={link.href}
    onClick={onNavigate}
  >
    {link.icon}
    <span className="flex-1 truncate">{link.label}</span>
    {badge ? (
      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1.5 text-[11px] font-bold text-white tabular-nums">
        {badge > 99 ? "99+" : badge}
      </span>
    ) : null}
  </Link>
);

const Sidebar = ({ onNavigate, onClose }: SidebarProps) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { t, i18n } = useTranslation();
  const sections = useSidebarSections();
  const { data: user } = useUser();

  // Live counters for the menu badges.
  const { data: consultationStats } = useConsultationStats();
  const { canAnswerSupport } = useAccess();
  const { data: supportUnread } = useSupportUnread(canAnswerSupport);
  const badges = {
    newConsultations: consultationStats?.new ?? 0,
    supportUnread: supportUnread?.messages ?? 0,
  };

  const handleLogout = () => {
    logout(queryClient);
    navigate(getRouteAuth(), { replace: true });
  };

  const displayName = user?.full_name || user?.username || "";

  return (
    <aside className="flex h-full w-72 flex-col rounded-[28px] bg-white text-ink shadow-[0_16px_40px_-20px_rgba(0,62,113,0.4)] lg:w-64">
      {/* Brand */}
      <div className="flex items-center justify-between px-5 pt-5 pb-4">
        <Link
          className="flex items-center gap-2.5 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          to={getRouteMain()}
          onClick={onNavigate}
        >
          <img
            alt=""
            className="object-contain"
            height={46}
            src="/logo-dolphin.png"
            width={46}
          />
          <span className="flex flex-col leading-tight">
            <span className="text-[17px] font-extrabold tracking-tight">
              Логомир
            </span>
            <span className="text-xs text-gray-500">{t("nav.adminPanel")}</span>
          </span>
        </Link>
        {onClose && (
          <button
            aria-label={t("common.close")}
            className="-mr-2 rounded-xl p-2 text-gray-500 hover:bg-brand-50 hover:text-ink"
            type="button"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 pb-4 flex flex-col gap-5">
        {sections.map((section) => (
          <div key={section.id} className="flex flex-col gap-0.5">
            <div className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-gray-400">
              {section.title}
            </div>
            {section.links.map((link) => (
              <NavItem
                key={link.id}
                active={isLinkActive(pathname, link.href)}
                badge={link.badge ? badges[link.badge] : undefined}
                link={link}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ))}
      </nav>

      {/* Footer: settings, language, user */}
      <div className="flex flex-col gap-2 border-t border-black/[0.05] p-3">
        <NavItem
          active={isLinkActive(pathname, getRouteSettings())}
          link={{
            href: getRouteSettings(),
            icon: <Settings size={18} strokeWidth={1.75} />,
            label: t("nav.settings"),
          }}
          onNavigate={onNavigate}
        />

        <div className="flex items-center gap-3 rounded-[20px] bg-canvas px-3 py-2.5">
          <UserAvatar name={displayName} size="sm" src={user?.avatar} />
          <div className="flex-1 min-w-0">
            <div className="truncate text-sm font-bold">
              {displayName || "—"}
            </div>
            <div className="truncate text-xs text-gray-500">
              {t(getStaffRoleLabelKey(user))}
            </div>
          </div>
          <button
            aria-label={t("nav.logout")}
            className="-mr-1 rounded-xl p-2 text-gray-500 transition-colors hover:bg-white hover:text-ink"
            title={t("nav.logout")}
            type="button"
            onClick={handleLogout}
          >
            <LogOut size={16} />
          </button>
        </div>

        <div className="flex items-center justify-center gap-1 pt-1">
          {LANGUAGES.map((lang) => (
            <button
              key={lang}
              className={cn(
                "rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors",
                i18n.language === lang
                  ? "bg-pastel-sky text-deep-sky"
                  : "text-gray-500 hover:text-ink",
              )}
              type="button"
              onClick={() => i18n.changeLanguage(lang)}
            >
              {lang.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
