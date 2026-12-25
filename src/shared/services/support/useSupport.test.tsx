import type { ReactNode } from "react";

import {
  focusManager,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  useSendSupportMessage,
  useSupportChats,
  useSupportThread,
  useSupportUnread,
} from "./useSupport";

import {
  getSupportChats,
  getSupportMessages,
  getSupportUnread,
  sendSupportMessage,
} from "@/shared/api/support";

vi.mock("@/shared/api/support", () => ({
  getSupportChats: vi.fn(),
  getSupportMessages: vi.fn(),
  getSupportUnread: vi.fn(),
  markSupportChatRead: vi.fn(),
  sendSupportMessage: vi.fn(),
}));
vi.mock("react-hot-toast", () => ({ toast: { error: vi.fn() } }));

const messages = vi.mocked(getSupportMessages);
const chats = vi.mocked(getSupportChats);
const unread = vi.mocked(getSupportUnread);

const page = (ids: number[]) =>
  ({
    data: {
      count: ids.length,
      next: null,
      previous: null,
      results: ids.map((id) => ({ id, text: `m${id}` })),
    },
  }) as any;

const setup = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );

  return { wrapper };
};

const tick = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

beforeEach(() => {
  vi.useFakeTimers();
  vi.resetAllMocks();
  focusManager.setFocused(true);
});

afterEach(() => {
  focusManager.setFocused(undefined);
  vi.useRealTimers();
});

describe("support polling", () => {
  it("asks the open chat for newer messages every 5 s", async () => {
    messages.mockResolvedValueOnce(page([2, 1])).mockResolvedValue(page([3]));
    const { result } = renderHook(() => useSupportThread(7).data, setup());

    await tick(0);
    expect(messages).toHaveBeenCalledTimes(1);
    await tick(4_900);
    expect(messages).toHaveBeenCalledTimes(1);
    await tick(200);
    expect(messages).toHaveBeenCalledTimes(2);
    expect(messages).toHaveBeenLastCalledWith(7, { after: 2 });
    expect(result.current?.messages.map((m) => m.id)).toEqual([1, 2, 3]);
  });

  it("polls the list every 15 s and the badge every 30 s", async () => {
    chats.mockResolvedValue(page([]));
    unread.mockResolvedValue({ data: { chats: 0, messages: 0 } } as any);
    renderHook(() => {
      useSupportChats("");
      useSupportUnread(true);
    }, setup());

    await tick(0);
    await tick(30_500);
    expect(chats).toHaveBeenCalledTimes(3);
    expect(unread).toHaveBeenCalledTimes(2);
  });

  it("does not poll in a background tab and catches up on return", async () => {
    messages.mockResolvedValue(page([1]));
    renderHook(() => useSupportThread(7), setup());

    await tick(0);
    focusManager.setFocused(false);
    await tick(60_000);
    expect(messages).toHaveBeenCalledTimes(1);

    act(() => focusManager.setFocused(true));
    await tick(0);
    expect(messages).toHaveBeenCalledTimes(2);
  });

  it("stops after 403 instead of repeating it", async () => {
    chats.mockRejectedValue({ response: { status: 403 } });
    renderHook(() => useSupportChats(""), setup());

    await tick(0);
    await tick(60_000);
    expect(chats).toHaveBeenCalledTimes(1);
  });

  it("requests nothing without the access flag", async () => {
    renderHook(() => useSupportUnread(false), setup());

    await tick(60_000);
    expect(unread).not.toHaveBeenCalled();
  });
});

describe("useSendSupportMessage", () => {
  it("shows the answer once, together with a question that came before it", async () => {
    messages
      .mockResolvedValueOnce(page([8]))
      .mockResolvedValueOnce(page([10, 9]))
      .mockResolvedValue(page([]));
    vi.mocked(sendSupportMessage).mockResolvedValue({
      data: { id: 10, text: "m10" },
    } as any);
    const { result } = renderHook(
      () => ({
        thread: useSupportThread(7).data,
        send: useSendSupportMessage(),
      }),
      setup(),
    );

    await tick(0);
    act(() => result.current.send.mutate({ chatId: 7, text: "m10" }));
    await tick(10);

    expect(messages).toHaveBeenLastCalledWith(7, { after: 8 });
    expect(result.current.thread?.messages.map((m) => m.id)).toEqual([
      8, 9, 10,
    ]);
  });
});
