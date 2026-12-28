import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import ruTranslations from "./locales/ru.json";
import kgTranslations from "./locales/kg.json";

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      ru: {
        translation: ruTranslations,
      },
      kg: {
        translation: kgTranslations,
      },
    },
    fallbackLng: "ru",
    // Only our two languages: an English browser used to end up with
    // i18n.language === "en-US", so no language button looked selected.
    supportedLngs: ["ru", "kg"],
    load: "languageOnly",
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"],
      // A Russian browser says "ru-RU", which passes as supported and stays
      // as it is; the voice files and the RU button know only "ru".
      convertDetectedLanguage: (lng) => lng.split("-")[0],
    },
    interpolation: {
      escapeValue: false,
    },
  });

// Keep <html lang> in sync for screen readers, hyphenation and SEO.
const syncHtmlLang = (lng: string) => {
  document.documentElement.lang = lng === "kg" ? "ky" : "ru";
};

syncHtmlLang(i18n.language);
i18n.on("languageChanged", syncHtmlLang);

export default i18n;
