import type { SupportChat } from "@/shared/api/support";

import { cn } from "@heroui/theme";
import { MessageCircle } from "lucide-react";
import { useTranslation } from "react-i18next";

import { chatName } from "./supportView";

import { formatDate, formatTime, isSameDay } from "@/shared/lib/date";
import { Btn, SearchInput } from "@/shared/ui/kit";
import { QueryState } from "@/shared/ui/QueryState";
import { UserAvatar } from "@/shared/ui/UserAvatar";

/** Time for today's messages, date for older ones. */
const formatWhen = (iso: string) =>
  isSameDay(new Date(iso), new Date()) ? formatTime(iso) : formatDate(iso);

interface ChatListProps {
  chats: SupportChat[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  search: string;
  onSearch: (value: string) => void;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  hasMore: boolean;
  isLoadingMore: boolean;
  onMore: () => void;
}

/** Left column: search and chats, the freshest first (server order). */
export const ChatList = ({
  chats,
  selectedId,
  onSelect,
  search,
  onSearch,
  isLoading,
  isError,
  onRetry,
  hasMore,
  isLoadingMore,
  onMore,
}: ChatListProps) => {
  const { t } = useTranslation();

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-black/[0.06] p-3">
        <SearchInput
          aria-label={t("support.search")}
          className="sm:max-w-none"
          classNames={{
            inputWrapper:
              "border border-transparent bg-canvas shadow-none group-data-[focus=true]:border-brand-500",
          }}
          placeholder={t("support.search")}
          value={search}
          onClear={() => onSearch("")}
          onValueChange={onSearch}
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <QueryState
          emptyIcon={<MessageCircle size={22} />}
          emptyText={search ? undefined : t("support.emptyText")}
          emptyTitle={search ? t("support.notFound") : t("support.emptyTitle")}
          isEmpty={chats.length === 0}
          isError={isError}
          isLoading={isLoading}
          onRetry={onRetry}
        >
          <ul className="divide-y divide-black/[0.05]">
            {chats.map((chat) => {
              const active = chat.id === selectedId;
              const name = chatName(chat, t);
              const last = chat.last_message;

              return (
                <li key={chat.id}>
                  <button
                    aria-current={active ? "true" : undefined}
                    className={cn(
                      "flex w-full items-center gap-3 px-4 py-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500",
                      active ? "bg-brand-50" : "hover:bg-canvas",
                    )}
                    type="button"
                    onClick={() => onSelect(chat.id)}
                  >
                    <UserAvatar name={name} src={chat.user_avatar} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-sm font-medium text-ink">
                          {name}
                        </span>
                        <span className="shrink-0 text-[11px] tabular-nums text-gray-500">
                          {formatWhen(chat.last_message_at)}
                        </span>
                      </span>
                      <span className="mt-0.5 flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            "truncate text-[13px]",
                            chat.unread_count ? "text-ink" : "text-gray-500",
                          )}
                        >
                          {last
                            ? `${last.from_staff ? t("support.answer") : ""}${last.text}`
                            : t("support.noMessages")}
                        </span>
                        {chat.unread_count > 0 && (
                          <span
                            aria-label={t("support.unread", {
                              count: chat.unread_count,
                            })}
                            className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-brand-500 px-1.5 text-[11px] font-semibold tabular-nums text-white"
                          >
                            {chat.unread_count > 99 ? "99+" : chat.unread_count}
                          </span>
                        )}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {hasMore && (
            <div className="flex justify-center p-3">
              <Btn
                isLoading={isLoadingMore}
                size="sm"
                tone="outline"
                onPress={onMore}
              >
                {t("support.more")}
              </Btn>
            </div>
          )}
        </QueryState>
      </div>
    </div>
  );
};
