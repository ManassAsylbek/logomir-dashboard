import type {
  SupportMessage,
  SupportMessagesParams,
  SupportPage,
} from "@/shared/api/support";

/** One chat's messages as kept in the query cache. */
export interface SupportThread {
  /** Oldest first, no duplicates. */
  messages: SupportMessage[];
  /**
   * Last id received by polling — the next `?after=`. It is not simply the
   * last message: our own answer (id 10) may be added before the client's
   * question sent a moment earlier (id 9) has been polled, and asking for
   * "after 10" would lose that question forever.
   */
  cursor: number | null;
  /** There is history before the first message. */
  hasOlder: boolean;
}

type FetchPage = (
  params: SupportMessagesParams,
) => Promise<SupportPage<SupportMessage>>;

/** Union by id, oldest first; an incoming copy replaces the old one. */
export const mergeMessages = (
  current: SupportMessage[],
  incoming: SupportMessage[],
): SupportMessage[] => {
  const byId = new Map(current.map((m) => [m.id, m]));

  incoming.forEach((m) => byId.set(m.id, m));

  return Array.from(byId.values()).sort((a, b) => a.id - b.id);
};

const maxId = (messages: SupportMessage[], start: number | null) =>
  messages.reduce<number | null>(
    (max, m) => (max === null || m.id > max ? m.id : max),
    start,
  );

/**
 * First call loads the latest page; next calls ask only for newer messages.
 * `read` returns the cache at that moment: history or an answer may be added
 * while the request is on its way, so it is read again after the response.
 */
export const pollThread = async (
  read: () => SupportThread | undefined,
  fetchPage: FetchPage,
): Promise<SupportThread> => {
  const cursor = read()?.cursor ?? null;

  if (cursor === null) {
    const page = await fetchPage({});
    const now = read();

    return {
      messages: mergeMessages(now?.messages ?? [], page.results),
      cursor: maxId(page.results, null),
      hasOlder: Boolean(page.next),
    };
  }

  // The tab may have been in the background for hours: more than one page of
  // new messages could pile up, take them all so there is no gap.
  const fresh: SupportMessage[] = [];

  for (let page = 1; ; page += 1) {
    const data = await fetchPage(
      page === 1 ? { after: cursor } : { after: cursor, page },
    );

    fresh.push(...data.results);
    if (!data.next || !data.results.length) break;
  }

  const now = read();

  return {
    messages: mergeMessages(now?.messages ?? [], fresh),
    cursor: maxId(fresh, cursor),
    hasOlder: now?.hasOlder ?? false,
  };
};

/** Adds a page loaded with `?before=`. */
export const addOlder = (
  thread: SupportThread,
  page: SupportPage<SupportMessage>,
): SupportThread => ({
  ...thread,
  messages: mergeMessages(thread.messages, page.results),
  hasOlder: Boolean(page.next),
});

/** Adds our own answer without moving the cursor (see SupportThread). */
export const addSent = (
  thread: SupportThread,
  message: SupportMessage,
): SupportThread => ({
  ...thread,
  messages: mergeMessages(thread.messages, [message]),
});
