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
    className={`group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] transition-all outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
      active
        ? "bg-gradient-to-r from-brand-500/20 to-brand-500/5 text-white font-medium"
        : "text-white/55 hover:bg-white/[0.06] hover:text-white"
    }`}
    to={link.href}
    onClick={onNavigate}
  >
    {active && (
      <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[3px] rounded-r-full bg-brand-400" />
    )}
    <span
      className={
        active ? "text-brand-400" : "text-white/45 group-hover:text-white/80"
      }
    >
      {link.icon}
    </span>
    <span className="flex-1 truncate">{link.label}</span>
    {badge ? (
      <span className="min-w-5 h-5 px-1.5 rounded-full bg-brand-500 text-[11px] font-semibold text-white flex items-center justify-center shadow-[0_0_0_3px_rgba(34,187,121,0.18)]">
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
    <aside className="h-full w-72 lg:w-64 bg-ink bg-[radial-gradient(120%_60%_at_0%_0%,rgba(34,187,121,0.10),transparent_60%)] flex flex-col text-white">
      {/* Brand */}
      <div className="flex items-center justify-between px-5 pt-5 pb-4">
        <Link
          className="flex items-center gap-2"
          to={getRouteMain()}
          onClick={onNavigate}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint-light">
            <img
              alt="Логомир"
              className="object-contain"
              height={30}
              src="/logo-dolphin.png"
              width={30}
            />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[15px] font-semibold tracking-tight">
              Логомир
            </span>
            <span className="text-[11px] text-white/40">
              {t("nav.adminPanel")}
            </span>
          </span>
        </Link>
        {onClose && (
          <button
            aria-label={t("common.close")}
            className="p-2 -mr-2 rounded-full text-white/60 hover:text-white hover:bg-white/10"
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
            <div className="px-3 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white/25">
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
      <div className="border-t border-white/10 p-3 flex flex-col gap-2">
        <NavItem
          active={isLinkActive(pathname, getRouteSettings())}
          link={{
            href: getRouteSettings(),
            icon: <Settings size={18} strokeWidth={1.75} />,
            label: t("nav.settings"),
          }}
          onNavigate={onNavigate}
        />

        <div className="flex items-center gap-3 rounded-2xl bg-white/[0.06] ring-1 ring-white/[0.06] px-3 py-2.5">
          <UserAvatar name={displayName} size="sm" src={user?.avatar} />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate">
              {displayName || "—"}
            </div>
            <div className="text-[11px] text-white/40 truncate">
              {t(getStaffRoleLabelKey(user))}
            </div>
          </div>
          <button
            aria-label={t("nav.logout")}
            className="p-2 -mr-1 rounded-full text-white/50 hover:text-white hover:bg-white/10 transition-colors"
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
              className={`text-[11px] px-2.5 py-1 rounded-full font-medium transition-colors ${
                i18n.language === lang
                  ? "bg-white text-gray-900"
                  : "text-white/40 hover:text-white"
              }`}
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
