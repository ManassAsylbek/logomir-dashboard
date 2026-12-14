import type { ReactNode } from "react";

import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Wallet,
  Stethoscope,
  Newspaper,
  Presentation,
  Gamepad2,
  UserPlus,
  Trophy,
  PhoneCall,
  UserCog,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import {
  getRouteMain,
  getRouteStudents,
  getRouteScheduledLessons,
  getRouteClientBooking,
  getRouteAchievements,
  getRouteConsultations,
  getRoutePaymentRequests,
  getRouteTherapists,
  getRouteNews,
  getRoutePresentations,
  getRouteGames,
  getRouteStaff,
} from "@/shared/const/router";
import { isAdminUser } from "@/shared/lib/session";
import useUser from "@/shared/services/user/useUser";

export interface SidebarLink {
  id: string;
  label: string;
  icon: ReactNode;
  href: string;
  /** Key of a live counter shown as a badge (see Sidebar). */
  badge?: "newConsultations";
  /** Only for admins and managers (server checks it too). */
  adminOnly?: boolean;
}

export interface SidebarSection {
  id: string;
  title: string;
  links: SidebarLink[];
}

const ICON = { size: 18, strokeWidth: 1.75 } as const;

/**
 * Nav is grouped by what the admin is doing: daily work with clients first,
 * then content for the mobile app, then the team.
 */
export const useSidebarSections = (): SidebarSection[] => {
  const { t } = useTranslation();
  const { data: me } = useUser();
  const isAdmin = isAdminUser(me);

  const sections: SidebarSection[] = [
    {
      id: "work",
      title: t("nav.sectionWork"),
      links: [
        {
          id: "main",
          label: t("nav.main"),
          icon: <LayoutDashboard {...ICON} />,
          href: getRouteMain(),
        },
        {
          id: "consultations",
          label: t("nav.consultations"),
          icon: <PhoneCall {...ICON} />,
          href: getRouteConsultations(),
          badge: "newConsultations",
        },
        {
          id: "clientBooking",
          label: t("nav.clientBooking"),
          icon: <UserPlus {...ICON} />,
          href: getRouteClientBooking(),
        },
        {
          id: "scheduledLessons",
          label: t("nav.scheduledLessons"),
          icon: <CalendarDays {...ICON} />,
          href: getRouteScheduledLessons(),
        },
        {
          id: "students",
          label: t("nav.students"),
          icon: <Users {...ICON} />,
          href: getRouteStudents(),
        },
        {
          id: "paymentRequests",
          label: t("nav.paymentRequests"),
          icon: <Wallet {...ICON} />,
          href: getRoutePaymentRequests(),
        },
      ],
    },
    {
      id: "content",
      title: t("nav.sectionContent"),
      links: [
        {
          id: "achievements",
          label: t("nav.achievements"),
          icon: <Trophy {...ICON} />,
          href: getRouteAchievements(),
        },
        {
          id: "news",
          label: t("nav.news"),
          icon: <Newspaper {...ICON} />,
          href: getRouteNews(),
        },
        {
          id: "presentations",
          label: t("nav.presentations"),
          icon: <Presentation {...ICON} />,
          href: getRoutePresentations(),
        },
        {
          id: "games",
          label: t("nav.games"),
          icon: <Gamepad2 {...ICON} />,
          href: getRouteGames(),
        },
      ],
    },
    {
      id: "team",
      title: t("nav.sectionTeam"),
      links: [
        {
          id: "therapists",
          label: t("nav.therapists"),
          icon: <Stethoscope {...ICON} />,
          href: getRouteTherapists(),
        },
        {
          id: "staff",
          label: t("nav.staff"),
          icon: <UserCog {...ICON} />,
          href: getRouteStaff(),
          adminOnly: true,
        },
      ],
    },
  ];

  return sections
    .map((section) => ({
      ...section,
      links: section.links.filter((link) => !link.adminOnly || isAdmin),
    }))
    .filter((section) => section.links.length > 0);
};

/** Active for the page itself and its children (/students/42 → Ученики). */
export const isLinkActive = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);
