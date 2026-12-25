export enum AppRoutes {
  LANDING = "landing",
  MAIN = "main",
  AUTH = "auth",
  SETTINGS = "settings",
  STUDENTS = "students",
  STUDENT_PROFILE = "student-profile",
  SCHEDULED_LESSONS = "scheduled-lessons",
  SCHEDULE = "schedule",
  CLIENT_BOOKING = "client-booking",
  ACHIEVEMENTS = "achievements",
  CONSULTATIONS = "consultations",
  PAYMENT_REQUESTS = "payment-requests",
  THERAPISTS = "therapists",
  STAFF = "staff",
  SUPPORT = "support",
  NEWS = "news",
  PRESENTATIONS = "presentations",
  GAMES = "games",
  LESSONS = "lessons",
  // FORBIDDEN = "forbidden",
}

export const getRouteLanding = () => "/";
export const getRouteMain = () => "/dashboard";
export const getRouteAuth = () => "/auth";
export const getRouteSettings = () => "/settings";
export const getRouteStudents = () => "/students";
export const getRouteStudentProfile = (id: string = ":id") => `/students/${id}`;
export const getRouteScheduledLessons = () => "/scheduled-lessons";
export const getRouteSchedule = () => "/schedule";
export const getRouteClientBooking = () => "/client-booking";
export const getRouteAchievements = () => "/achievements";
export const getRouteConsultations = () => "/consultation-requests";
export const getRoutePaymentRequests = () => "/payment-requests";
export const getRouteTherapists = () => "/therapists";
export const getRouteStaff = () => "/staff";
export const getRouteSupport = () => "/support";
export const getRouteNews = () => "/news";
export const getRoutePresentations = () => "/presentations";
export const getRouteGames = () => "/games";
export const getRouteLessons = () => "/lessons";

// export const getRouteForbidden = () => "/forbidden";

export const AppRouteByPathPattern: Record<string, AppRoutes> = {
  [getRouteLanding()]: AppRoutes.LANDING,
  [getRouteMain()]: AppRoutes.MAIN,
  [getRouteAuth()]: AppRoutes.AUTH,
  [getRouteSettings()]: AppRoutes.SETTINGS,
  [getRouteStudents()]: AppRoutes.STUDENTS,
  [getRouteStudentProfile()]: AppRoutes.STUDENT_PROFILE,
  [getRouteScheduledLessons()]: AppRoutes.SCHEDULED_LESSONS,
  [getRouteSchedule()]: AppRoutes.SCHEDULE,
  [getRouteClientBooking()]: AppRoutes.CLIENT_BOOKING,
  [getRouteAchievements()]: AppRoutes.ACHIEVEMENTS,
  [getRouteConsultations()]: AppRoutes.CONSULTATIONS,
  [getRoutePaymentRequests()]: AppRoutes.PAYMENT_REQUESTS,
  [getRouteTherapists()]: AppRoutes.THERAPISTS,
  [getRouteStaff()]: AppRoutes.STAFF,
  [getRouteSupport()]: AppRoutes.SUPPORT,
  [getRouteNews()]: AppRoutes.NEWS,
  [getRoutePresentations()]: AppRoutes.PRESENTATIONS,
  [getRouteGames()]: AppRoutes.GAMES,
  [getRouteLessons()]: AppRoutes.LESSONS,
  // [getRouteForbidden()]: AppRoutes.FORBIDDEN,
};
