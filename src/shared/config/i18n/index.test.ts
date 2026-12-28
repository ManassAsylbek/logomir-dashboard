import { afterEach, describe, expect, it, vi } from "vitest";

/** The language of the site in a browser with these settings. */
const languageFor = async (browser: string[], saved?: string) => {
  vi.resetModules();
  localStorage.clear();
  if (saved) localStorage.setItem("i18nextLng", saved);
  vi.spyOn(navigator, "languages", "get").mockReturnValue(browser);
  vi.spyOn(navigator, "language", "get").mockReturnValue(browser[0]);

  return (await import("./index")).default.language;
};

describe("site language", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("is always one of ours: the voice files lie in /voice/ru and /voice/kg", async () => {
    expect(await languageFor(["ru-RU", "ru", "en-US"])).toBe("ru");
    expect(await languageFor(["ru-KG"])).toBe("ru");
    expect(await languageFor(["en-US"])).toBe("ru");
  });

  it("repairs the code saved by an earlier visit", async () => {
    expect(await languageFor(["en-US"], "ru-RU")).toBe("ru");
  });

  it("keeps the language the visitor chose", async () => {
    expect(await languageFor(["ru-RU"], "kg")).toBe("kg");
  });
});
