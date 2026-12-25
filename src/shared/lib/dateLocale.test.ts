import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.restoreAllMocks();
  vi.resetModules();
});

describe("getDateLocale", () => {
  const load = async (supported: string[]) => {
    vi.resetModules();
    vi.spyOn(Intl.DateTimeFormat, "supportedLocalesOf").mockReturnValue(
      supported,
    );
    const { default: i18n } = await import("@/shared/config/i18n");
    const { getDateLocale } = await import("./date");

    await i18n.changeLanguage("kg");
    const kg = getDateLocale();

    await i18n.changeLanguage("ru");

    return [kg, getDateLocale()];
  };

  it("uses Kyrgyz where the browser knows it, Russian otherwise", async () => {
    expect(await load(["ky-KG"])).toEqual(["ky-KG", "ru-RU"]);
    expect(await load([])).toEqual(["ru-RU", "ru-RU"]);
  });
});
