import { describe, expect, it } from "vitest";

import { isRescheduleClosed, isRescheduleTooLate } from "./reschedule";

const DEADLINE = "2026-12-24T14:00:00+06:00";
const at = (iso: string) => Date.parse(iso);

describe("isRescheduleClosed", () => {
  it("does not treat missing fields (old backend) as a refusal", () => {
    expect(isRescheduleClosed({})).toBe(false);
    expect(isRescheduleClosed({ reschedule_deadline: null })).toBe(false);
  });

  it("trusts can_reschedule: false", () => {
    expect(isRescheduleClosed({ can_reschedule: false })).toBe(true);
  });

  it("closes when the deadline passes while the page is open", () => {
    const lesson = { can_reschedule: true, reschedule_deadline: DEADLINE };

    expect(isRescheduleClosed(lesson, at("2026-12-24T13:59:00+06:00"))).toBe(
      false,
    );
    expect(isRescheduleClosed(lesson, at("2026-12-24T14:01:00+06:00"))).toBe(
      true,
    );
  });
});

describe("isRescheduleTooLate", () => {
  it("matches only 409 with the reschedule_too_late code", () => {
    const err = (status: number, code?: string) => ({
      response: { status, data: { code } },
    });

    expect(isRescheduleTooLate(err(409, "reschedule_too_late"))).toBe(true);
    expect(isRescheduleTooLate(err(409, "slot_booked"))).toBe(false);
    expect(isRescheduleTooLate(err(400, "reschedule_too_late"))).toBe(false);
    expect(isRescheduleTooLate(new Error("Network Error"))).toBe(false);
  });
});
