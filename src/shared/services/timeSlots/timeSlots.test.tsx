import type { ReactNode } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { toast } from "react-hot-toast";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { KEYS_TIME_SLOTS } from "../keys";

import { parseSlotError } from "./slotError";
import { useFreeDays } from "./useFreeDays";
import { useDaySlots, useNextFreeSlot } from "./useFreeSlots";
import {
  describeBulkCreate,
  useCreateTimeSlotsBulk,
  useDeleteTimeSlot,
} from "./useManageTimeSlots";
import { useWeekSchedule } from "./useWeekSchedule";

import { getLessons } from "@/shared/api/lessons/getLessons";
import { getTimeSlots } from "@/shared/api/timeSlots/getTimeSlots";
import {
  createTimeSlotsBulk,
  deleteTimeSlot,
} from "@/shared/api/timeSlots/manageTimeSlots";
import { toDayValue } from "@/shared/lib/date";

vi.mock("@/shared/api/timeSlots/getTimeSlots", () => ({
  getTimeSlots: vi.fn(),
}));
vi.mock("@/shared/api/lessons/getLessons", () => ({ getLessons: vi.fn() }));
vi.mock("@/shared/api/timeSlots/manageTimeSlots", () => ({
  createTimeSlot: vi.fn(),
  createTimeSlotsBulk: vi.fn(),
  deleteTimeSlot: vi.fn(),
  deleteTimeSlotsBulk: vi.fn(),
  updateTimeSlot: vi.fn(),
}));
vi.mock("react-hot-toast", () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

const slots = vi.mocked(getTimeSlots);
const page = (results: unknown[], next: string | null = null) =>
  ({ data: { count: results.length, next, previous: null, results } }) as any;
const failure = (status: number, data: unknown) => ({
  response: { status, data },
});

const setup = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );

  return { client, wrapper };
};

beforeEach(() => {
  vi.clearAllMocks();
  slots.mockResolvedValue(page([]));
  vi.mocked(getLessons).mockResolvedValue(page([]));
});
afterEach(() => vi.useRealTimers());

describe("useDaySlots", () => {
  it("asks for one future day, sorted, 100 per page", async () => {
    const day = toDayValue(Date.now() + 5 * 86_400_000);

    renderHook(() => useDaySlots(2, day), setup());
    await waitFor(() => expect(slots).toHaveBeenCalledTimes(1));
    expect(slots).toHaveBeenCalledWith({
      specialist: 2,
      is_booked: false,
      start_time__gte: new Date(`${day}T00:00:00`).toISOString(),
      start_time__lte: new Date(`${day}T23:59:59`).toISOString(),
      ordering: "start_time",
      page_size: 100,
    });
  });

  it("hides time that has already passed today", async () => {
    vi.useFakeTimers({ now: new Date(2026, 11, 28, 12, 3), toFake: ["Date"] });
    const at = (h: number, m: number) =>
      new Date(2026, 11, 28, h, m).toISOString();

    slots.mockResolvedValue(
      page([
        { id: 1, start_time: at(12, 1) },
        { id: 2, start_time: at(12, 30) },
      ]),
    );
    const { result } = renderHook(() => useDaySlots(2, "2026-12-28"), setup());

    await waitFor(() => expect(result.current.slots).toHaveLength(1));
    expect(result.current.slots[0].id).toBe(2);
    expect(slots.mock.calls[0][0]?.start_time__gte).toBe(at(12, 0));
  });

  it("asks nothing for a past day or without a therapist", async () => {
    renderHook(() => useDaySlots(2, "2020-01-01"), setup());
    renderHook(() => useDaySlots(null, "2999-01-01"), setup());
    await act(async () => {});
    expect(slots).not.toHaveBeenCalled();
  });

  it("looks for the next free slot after the day", async () => {
    slots.mockResolvedValue(page([{ id: 9, start_time: "2999-01-05" }]));
    const { result } = renderHook(
      () => useNextFreeSlot(2, "2999-01-01"),
      setup(),
    );

    await waitFor(() => expect(result.current.slot?.id).toBe(9));
    expect(slots.mock.calls[0][0]).toMatchObject({
      start_time__gte: new Date("2999-01-01T23:59:59").toISOString(),
      ordering: "start_time",
      page_size: 1,
    });
  });
});

describe("useFreeDays", () => {
  it("collects the days of the month from every page", async () => {
    slots
      .mockResolvedValueOnce(
        page(
          [
            { start_time: "2999-01-05T09:00:00" },
            { start_time: "2999-01-05T10:00:00" },
          ],
          "next",
        ),
      )
      .mockResolvedValueOnce(page([{ start_time: "2999-01-09T09:00:00" }]));
    const { result } = renderHook(() => useFreeDays(2, "2999-01"), setup());

    await waitFor(() =>
      expect(result.current.data).toEqual(["2999-01-05", "2999-01-09"]),
    );
    expect(slots.mock.calls[0][0]).toMatchObject({
      specialist: 2,
      is_booked: false,
      start_time__gte: new Date("2999-01-01T00:00:00").toISOString(),
      start_time__lte: new Date("2999-01-31T23:59:59").toISOString(),
    });
  });

  it("asks nothing while the calendar is closed or shows a past month", async () => {
    renderHook(() => useFreeDays(2, null), setup());
    renderHook(() => useFreeDays(2, "2020-01"), setup());
    await act(async () => {});
    expect(slots).not.toHaveBeenCalled();
  });
});

describe("useWeekSchedule", () => {
  it("loads every page of the week in Bishkek time", async () => {
    slots
      .mockResolvedValueOnce(page([{ id: 1 }], "next"))
      .mockResolvedValueOnce(page([{ id: 2 }]));
    const { result } = renderHook(
      () => useWeekSchedule(2, "2026-12-28"),
      setup(),
    );

    await waitFor(() => expect(result.current.slots.data).toHaveLength(2));
    const range = {
      specialist: 2,
      start_time__gte: "2026-12-28T00:00:00+06:00",
      start_time__lte: "2027-01-03T23:59:59+06:00",
      ordering: "start_time",
      page_size: 100,
    };

    expect(slots).toHaveBeenNthCalledWith(1, { ...range, page: 1 });
    expect(slots).toHaveBeenNthCalledWith(2, { ...range, page: 2 });
    expect(getLessons).toHaveBeenCalledWith({ ...range, page: 1 });
  });
});

describe("slot mutations", () => {
  it("shows the server's text and refreshes the grid on slot_booked", async () => {
    vi.mocked(deleteTimeSlot).mockRejectedValue(
      failure(409, { detail: "На слоте урок.", code: "slot_booked" }),
    );
    const { client, wrapper } = setup();
    const invalidate = vi.spyOn(client, "invalidateQueries");
    const { result } = renderHook(() => useDeleteTimeSlot(), { wrapper });

    act(() => result.current.mutate(5));
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(toast.error).toHaveBeenCalledWith("На слоте урок.");
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: [KEYS_TIME_SLOTS.timeSlots],
    });
  });

  it("explains that the old backend has no bulk endpoint", async () => {
    vi.mocked(createTimeSlotsBulk).mockRejectedValue(
      failure(405, { detail: 'Метод "POST" не разрешен.' }),
    );
    const { result } = renderHook(() => useCreateTimeSlotsBulk(), setup());

    act(() => result.current.mutate({} as any));
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(vi.mocked(toast.error).mock.calls[0][0]).not.toContain("POST");
  });

  it("describes what was created and why the rest was skipped", () => {
    const row = (reason: string) => ({ start_time: "", end_time: "", reason });
    const text = (reasons: string[]) =>
      describeBulkCreate({
        created: 180,
        skipped: reasons.length,
        slots: [],
        skipped_slots: reasons.map(row),
      });

    expect(text([])).toBe("Создано 180");
    expect(text(["overlap", "overlap"])).toBe(
      "Создано 180, пропущено 2 (уже есть в расписании)",
    );
    expect(text(["past"])).toBe("Создано 180, пропущено 1 (время уже прошло)");
    expect(text(["past", "overlap"])).toBe(
      "Создано 180, пропущено 2 (уже в расписании — 1, время прошло — 1)",
    );
  });
});

describe("parseSlotError", () => {
  it("takes the toast from detail and keeps the fields", () => {
    expect(
      parseSlotError(
        failure(400, {
          detail: "Проверьте поля.",
          code: "invalid",
          intervals: [{ end: ["Конец раньше начала."] }, {}],
        }),
        "fallback",
      ),
    ).toEqual({
      message: "Проверьте поля.",
      fields: { intervals: "Конец раньше начала." },
    });
  });

  it("falls back to the field text and then to the given text", () => {
    expect(
      parseSlotError(failure(400, { date_to: ["Много."] }), "x").message,
    ).toBe("Много.");
    expect(parseSlotError(new Error("network"), "x").message).toBe("x");
    expect(parseSlotError(failure(500, "<html>"), "x").message).toBe("x");
  });
});
