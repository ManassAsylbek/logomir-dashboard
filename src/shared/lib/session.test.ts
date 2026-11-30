import { describe, expect, it } from "vitest";

import { normalizeUserTariff } from "@/shared/services/userTariffs/useUserTariffs";

import { getInitials, getUserRole } from "./session";

describe("getUserRole", () => {
  it.each([
    [{ is_child: false, roles: "child" }, "student"],
    [{ is_child: false, roles: "admin" }, "therapist"],
    [{ is_child: true, roles: "manager" }, "therapist"],
    [{ is_child: false, roles: "employee" }, "therapist"],
    [{ is_child: true }, "student"],
    [{ is_child: false, roles: null }, "therapist"],
    [{ is_child: false, role: "child" }, "student"],
  ])("%o → %s", (user, expected) => {
    expect(getUserRole(user as any)).toBe(expected);
  });

  it("returns null without a user", () => {
    expect(getUserRole(undefined)).toBeNull();
  });
});

describe("normalizeUserTariff", () => {
  it("turns the API's string counters into numbers", () => {
    const ut = normalizeUserTariff({
      id: 1,
      tariff: 2,
      tariff_name: "Месяц",
      lessons_total: 8,
      lessons_used: 3,
      lessons_left: "5" as unknown as number,
    });

    expect(ut.lessons_left).toBe(5);
    expect([ut].reduce((s, x) => s + x.lessons_left, 0)).toBe(5);
  });
});

describe("getInitials", () => {
  it("takes up to two initials", () => {
    expect(getInitials("Алина Сапарова")).toBe("АС");
    expect(getInitials("")).toBe("?");
  });
});

describe("formatAttendance", () => {
  it("handles the object the API really sends and the documented string", async () => {
    const { formatAttendance } = await import("@/shared/api/students/types");

    expect(formatAttendance({ attended: 3, total: 10, percent: 30 })).toBe("3/10 · 30%");
    expect(formatAttendance("15/33")).toBe("15/33");
    expect(formatAttendance(null)).toBe("—");
  });
});
