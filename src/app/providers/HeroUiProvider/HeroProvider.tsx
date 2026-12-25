import type { NavigateOptions } from "react-router-dom";

import { HeroUIProvider } from "@heroui/system";
import { useHref, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { getDateLocale } from "@/shared/lib/date";

declare module "@react-types/shared" {
  interface RouterConfig {
    routerOptions: NavigateOptions;
  }
}

export function HeroProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();

  // Re-renders when the language changes.
  useTranslation();
  // Date pickers & number formatting follow the UI language (дд.мм.гггг
  // instead of the American mm/dd/yyyy).
  const locale = getDateLocale();

  return (
    <HeroUIProvider locale={locale} navigate={navigate} useHref={useHref}>
      {children}
    </HeroUIProvider>
  );
}
