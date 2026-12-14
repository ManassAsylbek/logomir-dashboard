import { describe, expect, it } from "vitest";

import { readSocialError } from "./socialErrors";

const t = (_key: string, fallback: string) => fallback;
const err = (status: number, data: unknown) => ({ response: { status, data } });

describe("readSocialError", () => {
  it("asks for an SMS code when the number is unverified", () => {
    expect(
      readSocialError(err(400, { code: "otp_required", detail: "x" }), t),
    ).toEqual({
      kind: "otp_required",
      message: "x",
    });
  });

  it("offers to link an existing client", () => {
    expect(
      readSocialError(err(409, { code: "user_exists", can_link: true }), t)
        .kind,
    ).toBe("can_link");
  });

  it("restarts after the signup token expires", () => {
    expect(
      readSocialError(err(400, { code: "signup_token_expired" }), t).kind,
    ).toBe("restart");
    expect(
      readSocialError(err(400, { code: "signup_token_invalid" }), t).kind,
    ).toBe("restart");
  });

  it("explains a staff number", () => {
    const out = readSocialError(err(403, { code: "permission_denied" }), t);

    expect(out).toMatchObject({ kind: "message" });
    expect(JSON.stringify(out)).toContain("Сотрудники входят по логину");
  });

  it("puts field errors on the fields", () => {
    expect(
      readSocialError(
        err(400, { username: ["Только номера Кыргызстана"], age: ["0–100"] }),
        t,
      ),
    ).toEqual({
      kind: "fields",
      errors: { username: "Только номера Кыргызстана", age: "0–100" },
    });
  });

  it("maps a wrong password to the password field", () => {
    expect(
      readSocialError(err(400, { password: ["Неверный пароль"] }), t),
    ).toEqual({
      kind: "fields",
      errors: { password: "Неверный пароль" },
    });
  });

  it("handles rate limits, outages and no network", () => {
    expect(JSON.stringify(readSocialError(err(429, {}), t))).toContain(
      "Слишком много",
    );
    expect(
      JSON.stringify(
        readSocialError(err(503, { code: "social_unavailable" }), t),
      ),
    ).toContain("временно недоступен");
    expect(JSON.stringify(readSocialError(new Error("x"), t))).toContain(
      "Нет связи",
    );
  });
});
