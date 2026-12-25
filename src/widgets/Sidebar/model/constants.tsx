import type { ReactNode } from "react";

import {
  LayoutDashboard,
  Users,
  CalendarClock,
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
  MessageCircle,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import {
  getRouteMain,
  getRouteStudents,
  getRouteScheduledLessons,
  getRouteSchedule,
  getRouteClientBooking,
  getRouteAchievements,
  getRouteConsultations,
  getRoutePaymentRequests,
  getRouteTherapists,
  getRouteNews,
  getRoutePresentations,
  getRouteGames,
  getRouteStaff,
  getRouteSupport,
} from "@/shared/const/router";
import { useAccess } from "@/shared/services/user/useAccess";

export interface SidebarLink {
  id: string;
  label: string;
  icon: ReactNode;
  href: string;
  /** Key of a live counter shown as a badge (see Sidebar). */
  badge?: "newConsultations" | "supportUnread";
  /** Admin / manager only: money and staff (the server checks it too). */
  seesAllOnly?: boolean;
  /** Staff who may answer clients (`can_answer_support`). */
  supportOnly?: boolean;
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
  const { seesAll, canAnswerSupport } = useAccess();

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
          id: "support",
          label: t("nav.support"),
          icon: <MessageCircle {...ICON} />,
          href: getRouteSupport(),
          badge: "supportUnread",
          supportOnly: true,
        },
        {
          id: "clientBooking",
          label: t("nav.clientBooking"),
          icon: <UserPlus {...ICON} />,
          href: getRouteClientBooking(),
          seesAllOnly: true,
        },
        {
          id: "scheduledLessons",
          label: t("nav.scheduledLessons"),
          icon: <CalendarDays {...ICON} />,
          href: getRouteScheduledLessons(),
        },
        {
          id: "schedule",
          label: t("nav.schedule"),
          icon: <CalendarClock {...ICON} />,
          href: getRouteSchedule(),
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
          seesAllOnly: true,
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
          seesAllOnly: true,
        },
      ],
    },
  ];

  return sections
    .map((section) => ({
      ...section,
      links: section.links.filter(
        (link) =>
          (!link.seesAllOnly || seesAll) &&
          (!link.supportOnly || canAnswerSupport),
      ),
    }))
    .filter((section) => section.links.length > 0);
};

/** Active for the page itself and its children (/students/42 → Ученики). */
export const isLinkActive = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);
