export interface SupportChat {
  id: number;
  /** Student account id, the page is /students/{user}. */
  user: number;
  user_name: string;
  user_phone: string | null;
  user_avatar: string | null;
  unread_count: number;
  last_message: {
    text: string;
    from_staff: boolean;
    created_at: string;
  } | null;
  last_message_at: string;
  created_at: string;
}

export interface SupportMessage {
  id: number;
  /** Written by a client: render as plain text only. */
  text: string;
  /** true — support's answer, false — the client. */
  from_staff: boolean;
  author: number | null;
  /** null when the staff account was deleted. */
  author_name: string | null;
  /** Read by the other side. */
  is_read: boolean;
  created_at: string;
}

export interface SupportPage<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface SupportUnread {
  chats: number;
  messages: number;
}

export interface SupportChatsParams {
  page?: number;
  /** Client's name or phone. */
  search?: string;
}

export interface SupportMessagesParams {
  /** Only newer than this id (polling). */
  after?: number;
  /** Only older than this id (history). */
  before?: number;
  page?: number;
}

/** Server limit for one answer. */
export const SUPPORT_TEXT_MAX = 4000;
