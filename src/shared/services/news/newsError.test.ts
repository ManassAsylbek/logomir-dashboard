import { describe, expect, it } from "vitest";

import { parseNewsError } from "./newsError";

const httpError = (data: unknown) => ({ response: { status: 400, data } });

describe("parseNewsError", () => {
  it("shows the empty_request text as a toast", () => {
    const detail =
      "Данные формы не дошли до сервера. Обновите страницу и попробуйте ещё раз.";

    expect(
      parseNewsError(httpError({ detail, code: "empty_request" }), "—"),
    ).toEqual({ fields: {}, message: detail });
  });

  it("puts name and description errors under their fields, without a toast", () => {
    expect(
      parseNewsError(
        httpError({
          detail: "Укажите заголовок.",
          name: ["Укажите заголовок."],
          description: "Укажите текст.",
        }),
        "—",
      ),
    ).toEqual({
      fields: { name: "Укажите заголовок.", decription: "Укажите текст." },
      message: null,
    });
  });

  it("still toasts an error of a field that has no place in the form", () => {
    expect(
      parseNewsError(
        httpError({ name: ["Пусто."], image: ["Файл слишком большой."] }),
        "—",
      ),
    ).toEqual({ fields: { name: "Пусто." }, message: "Файл слишком большой." });
  });

  it("falls back when there is no usable body", () => {
    expect(parseNewsError(new Error("Network Error"), "Ошибка")).toEqual({
      fields: {},
      message: "Ошибка",
    });
    expect(parseNewsError(httpError("<html>413</html>"), "Ошибка")).toEqual({
      fields: {},
      message: "Ошибка",
    });
  });
});
