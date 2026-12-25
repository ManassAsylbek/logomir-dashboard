import type { SupportMessage } from "@/shared/api/support";

import { describe, expect, it, vi } from "vitest";

import {
  addOlder,
  addSent,
  mergeMessages,
  pollThread,
  SupportThread,
} from "./thread";

const msg = (id: number, over: Partial<SupportMessage> = {}) =>
  ({ id, text: `m${id}`, from_staff: false, ...over }) as SupportMessage;

/** A server page: newest first. */
const page = (ids: number[], next: string | null = null) => ({
  count: ids.length,
  next,
  previous: null,
  results: ids.map((id) => msg(id)),
});

const thread = (ids: number[], over: Partial<SupportThread> = {}) => ({
  messages: ids.map((id) => msg(id)),
  cursor: ids.at(-1) ?? null,
  hasOlder: false,
  ...over,
});

const ids = (t: SupportThread) => t.messages.map((m) => m.id);

describe("mergeMessages", () => {
  it("sorts oldest first, drops duplicates and keeps the newer copy", () => {
    const merged = mergeMessages(
      [msg(1), msg(2)],
      [msg(3), msg(2, { is_read: true })],
    );

    expect(merged.map((m) => m.id)).toEqual([1, 2, 3]);
    expect(merged[1].is_read).toBe(true);
  });
});

describe("pollThread", () => {
  it("loads the latest page first and reverses it", async () => {
    const fetchPage = vi.fn().mockResolvedValue(page([5, 4, 3], "next"));
    const result = await pollThread(() => undefined, fetchPage);

    expect(fetchPage).toHaveBeenCalledWith({});
    expect(ids(result)).toEqual([3, 4, 5]);
    expect(result).toMatchObject({ cursor: 5, hasOlder: true });
  });

  it("then asks only for newer messages and keeps hasOlder", async () => {
    const fetchPage = vi.fn().mockResolvedValue(page([7, 6]));
    const result = await pollThread(
      () => thread([4, 5], { hasOlder: true }),
      fetchPage,
    );

    expect(fetchPage).toHaveBeenCalledTimes(1);
    expect(fetchPage).toHaveBeenCalledWith({ after: 5 });
    expect(ids(result)).toEqual([4, 5, 6, 7]);
    expect(result).toMatchObject({ cursor: 7, hasOlder: true });
  });

  it("changes nothing when there is nothing new", async () => {
    const current = thread([4, 5]);

    expect(
      await pollThread(
        () => current,
        async () => page([]),
      ),
    ).toEqual(current);
  });

  it("takes every page of a big backlog, without a gap", async () => {
    const fetchPage = vi
      .fn()
      .mockResolvedValueOnce(page([9, 8], "next"))
      .mockResolvedValueOnce(page([7, 6]));
    const result = await pollThread(() => thread([5]), fetchPage);

    expect(fetchPage).toHaveBeenLastCalledWith({ after: 5, page: 2 });
    expect(ids(result)).toEqual([5, 6, 7, 8, 9]);
  });

  it("does not lose a question that arrived just before our answer", async () => {
    // The client wrote 9, we answered with 10 before polling 9.
    const current = addSent(thread([8]), msg(10, { from_staff: true }));

    expect(current.cursor).toBe(8);
    const fetchPage = vi.fn().mockResolvedValue(page([10, 9]));
    const result = await pollThread(() => current, fetchPage);

    expect(fetchPage).toHaveBeenCalledWith({ after: 8 });
    expect(ids(result)).toEqual([8, 9, 10]);
    expect(result.cursor).toBe(10);
  });

  it("keeps history loaded while the poll was on its way", async () => {
    let cache: SupportThread = thread([4, 5], { hasOlder: true });
    const result = await pollThread(
      () => cache,
      async () => {
        cache = addOlder(cache, page([3, 2]));

        return page([6]);
      },
    );

    expect(ids(result)).toEqual([2, 3, 4, 5, 6]);
    expect(result.hasOlder).toBe(false);
  });
});

describe("addOlder", () => {
  it("prepends history and does not touch the cursor", () => {
    const result = addOlder(
      thread([4, 5], { hasOlder: true }),
      page([3, 2], "next"),
    );

    expect(ids(result)).toEqual([2, 3, 4, 5]);
    expect(result).toMatchObject({ cursor: 5, hasOlder: true });
  });
});
