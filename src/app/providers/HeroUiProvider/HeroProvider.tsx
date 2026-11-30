import type { NavigateOptions } from "react-router-dom";

import { HeroUIProvider } from "@heroui/system";
import { useHref, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

declare module "@react-types/shared" {
  interface RouterConfig {
    routerOptions: NavigateOptions;
  }
}

export function HeroProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  // Date pickers & number formatting follow the UI language (дд.мм.гггг
  // instead of the American mm/dd/yyyy).
  const locale = i18n.language === "kg" ? "ky-KG" : "ru-RU";

  return (
    <HeroUIProvider locale={locale} navigate={navigate} useHref={useHref}>
      {children}
    </HeroUIProvider>
  );
}
