import { describe, expect, it } from "vitest";

import {
  getInitials,
  getSeesAll,
  getStaffRoleLabelKey,
  getUserRole,
  isAdminUser,
} from "./session";

import { normalizeUserTariff } from "@/shared/services/userTariffs/useUserTariffs";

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

describe("isAdminUser", () => {
  it.each([
    [{ roles: "admin", role: "admin" }, true],
    [{ roles: "manager", role: "admin" }, true],
    [{ roles: "employee", role: "therapist" }, false],
    // A specialist profile makes the server say "therapist"; the DB role wins.
    [{ roles: "manager", role: "therapist" }, true],
    // Superuser: role "admin" whatever roles is.
    [{ roles: "employee", role: "admin" }, true],
    [{ roles: "manager" }, true],
    [{ roles: "child", role: "student" }, false],
    [null, false],
  ])("%o → %s", (user, expected) => {
    expect(isAdminUser(user)).toBe(expected);
  });
});

describe("getSeesAll", () => {
  it.each([
    // New backend: scope decides.
    [{ scope: "all", roles: "employee" }, true],
    [{ scope: "own", roles: "manager" }, false],
    // Old backend: no scope, the role decides.
    [{ roles: "admin", role: "admin" }, true],
    [{ roles: "manager", role: "admin" }, true],
    [{ roles: "employee", role: "therapist" }, false],
    [null, false],
  ])("%o → %s", (user, expected) => {
    expect(getSeesAll(user)).toBe(expected);
  });
});

describe("getStaffRoleLabelKey", () => {
  it.each([
    [{ roles: "admin", role: "admin" }, "nav.roleAdmin"],
    [{ roles: "manager", role: "admin" }, "nav.roleManager"],
    [{ roles: "employee", role: "therapist" }, "nav.roleSpecialist"],
    [{ role: "admin" }, "nav.roleAdmin"],
    [{}, "nav.roleTherapist"],
  ])("%o → %s", (user, expected) => {
    expect(getStaffRoleLabelKey(user)).toBe(expected);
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

    expect(formatAttendance({ attended: 3, total: 10, percent: 30 })).toBe(
      "3/10 · 30%",
    );
    expect(formatAttendance("15/33")).toBe("15/33");
    expect(formatAttendance(null)).toBe("—");
  });
});
