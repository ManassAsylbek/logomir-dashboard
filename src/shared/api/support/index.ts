import type {
  SupportChat,
  SupportChatsParams,
  SupportMessage,
  SupportMessagesParams,
  SupportPage,
  SupportUnread,
} from "./types";

import { requester } from "../axios";

export * from "./types";

/** Freshest chats first. */
export const getSupportChats = (params: SupportChatsParams = {}) =>
  requester.get<SupportPage<SupportChat>>("/support/chats/", { params });

export const getSupportUnread = () =>
  requester.get<SupportUnread>("/support/chats/unread/");

/** Newest messages first, paginated. */
export const getSupportMessages = (
  chatId: number,
  params: SupportMessagesParams = {},
) =>
  requester.get<SupportPage<SupportMessage>>(
    `/support/chats/${chatId}/messages/`,
    { params },
  );

export const sendSupportMessage = (chatId: number, text: string) =>
  requester.post<SupportMessage>(`/support/chats/${chatId}/messages/`, {
    text,
  });

export const markSupportChatRead = (chatId: number) =>
  requester.post<unknown>(`/support/chats/${chatId}/read/`);
