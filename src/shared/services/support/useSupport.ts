import type { Query } from "@tanstack/react-query";

import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useCallback, useEffect } from "react";
import { toast } from "react-hot-toast";

import { KEYS_SUPPORT, KEYS_USER } from "../keys";

import { addOlder, addSent, pollThread, SupportThread } from "./thread";

import {
  getSupportChats,
  getSupportMessages,
  getSupportUnread,
  markSupportChatRead,
  sendSupportMessage,
} from "@/shared/api/support";
import i18n from "@/shared/config/i18n";
import { getApiErrorMessage } from "@/shared/helpers/formatDjangoError";

const THREAD_POLL = 5_000;
const CHATS_POLL = 15_000;
const UNREAD_POLL = 30_000;

const statusOf = (error: unknown) =>
  (error as { response?: { status?: number } } | null)?.response?.status;

export const isSupportForbidden = (error: unknown) => statusOf(error) === 403;

/**
 * Interval that stops on "no access" and "not found": repeating them changes
 * nothing, and each 403 would show a toast again.
 */
const pollEvery =
  (ms: number) =>
  (query: Pick<Query<any, any, any, any>, "state">): number | false =>
    [403, 404].includes(statusOf(query.state.error) ?? 0) ? false : ms;

const threadKey = (chatId: number | null) => [KEYS_SUPPORT.thread, chatId];

/**
 * 403 while the menu still shows the section: the tick was removed. Reload
 * the profile, and the menu item and the page close by themselves.
 */
const useRecheckAccess = (error: unknown) => {
  const queryClient = useQueryClient();
  const isForbidden = isSupportForbidden(error);

  useEffect(() => {
    if (isForbidden) {
      queryClient.invalidateQueries({ queryKey: [KEYS_USER.user] });
    }
  }, [isForbidden, queryClient]);
};

/** Counter for the menu badge. */
export const useSupportUnread = (enabled: boolean) => {
  const query = useQuery({
    queryKey: [KEYS_SUPPORT.unread],
    queryFn: async () => (await getSupportUnread()).data,
    enabled,
    refetchInterval: pollEvery(UNREAD_POLL),
    refetchIntervalInBackground: false,
  });

  useRecheckAccess(query.error);

  return query;
};

export const useSupportChats = (search: string) => {
  const query = useInfiniteQuery({
    queryKey: [KEYS_SUPPORT.chats, search],
    queryFn: async ({ pageParam }) =>
      (
        await getSupportChats({
          page: pageParam,
          ...(search ? { search } : {}),
        })
      ).data,
    initialPageParam: 1,
    getNextPageParam: (last, pages) =>
      last.next ? pages.length + 1 : undefined,
    placeholderData: keepPreviousData,
    refetchInterval: pollEvery(CHATS_POLL),
    refetchIntervalInBackground: false,
  });

  useRecheckAccess(query.error);

  return query;
};

/** Messages of the open chat: latest page first, then only newer ones. */
export const useSupportThread = (chatId: number) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: threadKey(chatId),
    queryFn: () =>
      pollThread(
        () => queryClient.getQueryData<SupportThread>(threadKey(chatId)),
        async (params) => (await getSupportMessages(chatId, params)).data,
      ),
    refetchInterval: pollEvery(THREAD_POLL),
    refetchIntervalInBackground: false,
  });

  useRecheckAccess(query.error);

  return query;
};

const useRefreshCounters = () => {
  const queryClient = useQueryClient();

  return useCallback(() => {
    queryClient.invalidateQueries({ queryKey: [KEYS_SUPPORT.chats] });
    queryClient.invalidateQueries({ queryKey: [KEYS_SUPPORT.unread] });
  }, [queryClient]);
};

/** History above the first loaded message. */
export const useLoadOlderMessages = (chatId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const first = queryClient.getQueryData<SupportThread>(threadKey(chatId))
        ?.messages[0];

      return first
        ? (await getSupportMessages(chatId, { before: first.id })).data
        : null;
    },
    onSuccess: (page) => {
      if (!page) return;
      queryClient.setQueryData<SupportThread>(
        threadKey(chatId),
        (thread) => thread && addOlder(thread, page),
      );
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error, i18n.t("support.olderError"))),
  });
};

export const useSendSupportMessage = () => {
  const queryClient = useQueryClient();
  const refreshCounters = useRefreshCounters();

  return useMutation({
    mutationFn: async ({ chatId, text }: { chatId: number; text: string }) =>
      (await sendSupportMessage(chatId, text)).data,
    onSuccess: (message, { chatId }) => {
      queryClient.setQueryData<SupportThread>(
        threadKey(chatId),
        (thread) => thread && addSent(thread, message),
      );
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, i18n.t("support.sendError")));
      // The tick was removed while the page was open: re-check the access.
      if (isSupportForbidden(error)) {
        queryClient.invalidateQueries({ queryKey: [KEYS_USER.user] });
      }
    },
    // Also after an error: the answer may have reached the server.
    onSettled: (_data, _error, { chatId }) => {
      queryClient.invalidateQueries({ queryKey: threadKey(chatId) });
      refreshCounters();
    },
  });
};

/** Silent: a failed "read" mark is repeated on the next opening. */
export const useMarkSupportRead = () => {
  const refreshCounters = useRefreshCounters();

  return useMutation({
    mutationFn: (chatId: number) => markSupportChatRead(chatId),
    onSuccess: refreshCounters,
    onError: () => {},
  });
};
