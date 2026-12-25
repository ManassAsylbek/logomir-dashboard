import { describe, expect, it } from "vitest";

import { countDone, getGivenUsers, getProgress } from "./homework";

import { Game, GameUser } from "@/shared/api/games/types";

const user = (id: number, status?: string): GameUser => ({
  id,
  full_name: `Ученик ${id}`,
  username: `u${id}`,
  status,
});

describe("homework", () => {
  it("doesn't take a text for a list of students", () => {
    expect(
      getGivenUsers({ allowed_users_info: "Аида" } as unknown as Game),
    ).toBeNull();
    expect(getGivenUsers(null)).toBeNull();
  });

  it("counts those who have finished", () => {
    expect(
      countDone([
        user(1, "completed"),
        user(2, "in_progress"),
        user(3, "not_started"),
      ]),
    ).toBe(1);
  });

  it("says nothing about the progress the server didn't send", () => {
    expect(getProgress(user(1))).toBeNull();
    expect(getProgress(user(1, "something_new"))).toBeNull();
    expect(countDone([user(1, "completed"), user(2)])).toBeNull();
    expect(countDone([])).toBeNull();
  });
});
