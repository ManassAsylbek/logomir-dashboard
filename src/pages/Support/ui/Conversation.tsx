import type { SupportChat } from "@/shared/api/support";
import type { ReactNode } from "react";

import { Textarea } from "@heroui/input";
import { cn } from "@heroui/theme";
import {
  ArrowDown,
  ArrowLeft,
  ExternalLink,
  SendHorizontal,
} from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { chatName, textLength } from "./supportView";

import { SUPPORT_TEXT_MAX } from "@/shared/api/support";
import { getRouteStudentProfile } from "@/shared/const/router";
import { formatTime, formatWeekdayDate, isSameDay } from "@/shared/lib/date";
import { displayPhone } from "@/shared/lib/phone";
import {
  isSupportForbidden,
  useLoadOlderMessages,
  useMarkSupportRead,
  useSupportThread,
} from "@/shared/services/support/useSupport";
import { NoSupportAccess } from "@/shared/ui/AccessGate";
import { Btn } from "@/shared/ui/kit";
import { QueryState } from "@/shared/ui/QueryState";
import { UserAvatar } from "@/shared/ui/UserAvatar";

/** Closer than this to the end counts as "reading the latest". */
const BOTTOM_GAP = 60;

interface ConversationProps {
  chatId: number;
  /** null — opened by a link and not in the loaded list. */
  chat: SupportChat | null;
  meId: number | null;
  draft: string;
  onDraft: (text: string) => void;
  onSend: () => void;
  isSending: boolean;
  onBack: () => void;
}

/** Right column: one chat. Mount it with `key={chatId}`. */
export const Conversation = ({
  chatId,
  chat,
  meId,
  draft,
  onDraft,
  onSend,
  isSending,
  onBack,
}: ConversationProps) => {
  const { t } = useTranslation();
  const { data, error, isLoading, refetch } = useSupportThread(chatId);
  const older = useLoadOlderMessages(chatId);
  const { mutate: markRead } = useMarkSupportRead();
  const messages = data?.messages;

  // On opening, and again when a question arrives in the open chat.
  const isLoaded = Boolean(messages);
  const lastQuestionId = messages?.filter((m) => !m.from_staff).at(-1)?.id;

  useEffect(() => {
    if (isLoaded) markRead(chatId);
  }, [chatId, isLoaded, lastQuestionId, markRead]);

  // ── Scroll: stay at the end, keep the place when history is added ──────
  const boxRef = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);
  const shown = useRef<{ first: number; last: number; height: number }>();
  const [hasNew, setHasNew] = useState(false);

  const scrollToEnd = () => {
    const box = boxRef.current;

    if (box) box.scrollTop = box.scrollHeight;
  };

  useLayoutEffect(() => {
    const box = boxRef.current;

    if (!box || !messages?.length) return;
    const first = messages[0].id;
    const last = messages[messages.length - 1];
    const before = shown.current;
    const isNew = Boolean(before && last.id > before.last);
    const isMine = last.from_staff && last.author === meId;

    if (before && first < before.first) {
      box.scrollTop += box.scrollHeight - before.height;
    } else if (atBottom.current || (isNew && isMine)) {
      scrollToEnd();
    } else if (isNew) {
      setHasNew(true);
    }
    shown.current = { first, last: last.id, height: box.scrollHeight };
  }, [messages, meId]);

  // The input grows with the text and squeezes the list.
  useEffect(() => {
    const box = boxRef.current;

    if (!box) return;
    const observer = new ResizeObserver(() => {
      if (atBottom.current) scrollToEnd();
    });

    observer.observe(box);

    return () => observer.disconnect();
  }, []);

  const handleScroll = () => {
    const box = boxRef.current;

    if (!box) return;
    atBottom.current =
      box.scrollHeight - box.scrollTop - box.clientHeight < BOTTOM_GAP;
    if (atBottom.current) setHasNew(false);
  };

  if (isSupportForbidden(error)) return <NoSupportAccess />;

  const name = chatName(chat, t);
  const phone = displayPhone(chat?.user_phone);
  const length = textLength(draft.trim());
  const isTooLong = length > SUPPORT_TEXT_MAX;
  const canSend = isLoaded && length > 0 && !isTooLong && !isSending;

  const dayLabel = (iso: string): ReactNode =>
    isSameDay(new Date(iso), new Date())
      ? t("support.today")
      : formatWeekdayDate(iso);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex items-center gap-3 border-b border-black/[0.06] px-4 py-3">
        <Btn
          isIconOnly
          aria-label={t("support.back")}
          className="-ml-2 md:hidden"
          size="sm"
          tone="ghost"
          onPress={onBack}
        >
          <ArrowLeft size={18} />
        </Btn>
        <UserAvatar name={name} src={chat?.user_avatar} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[15px] font-semibold text-ink">
            {name}
          </h2>
          {phone && phone !== name && (
            <p className="truncate text-xs tabular-nums text-gray-500">
              {phone}
            </p>
          )}
        </div>
        {chat && (
          <Link
            aria-label={t("support.profile")}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-gray-600 outline-none transition-colors hover:bg-black/5 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand-500"
            to={getRouteStudentProfile(String(chat.user))}
          >
            <span className="hidden sm:inline">{t("support.profile")}</span>
            <ExternalLink size={16} />
          </Link>
        )}
      </header>

      <div className="relative min-h-0 flex-1">
        <div
          ref={boxRef}
          className="h-full overflow-y-auto bg-canvas/60 px-4 py-4 [overflow-anchor:none]"
          onScroll={handleScroll}
        >
          <QueryState
            emptyTitle={t("support.noMessages")}
            isEmpty={!messages?.length}
            isError={Boolean(error) && !messages}
            isLoading={isLoading}
            onRetry={() => refetch()}
          >
            {data?.hasOlder && (
              <div className="mb-4 flex justify-center">
                <Btn
                  isLoading={older.isPending}
                  size="sm"
                  tone="outline"
                  onPress={() => older.mutate()}
                >
                  {t("support.older")}
                </Btn>
              </div>
            )}
            <ol className="flex flex-col gap-2">
              {messages?.map((m, i) => {
                const prev = messages[i - 1];
                const isNewDay =
                  !prev ||
                  !isSameDay(new Date(prev.created_at), new Date(m.created_at));

                return (
                  <li key={m.id} className="flex flex-col">
                    {isNewDay && (
                      <span className="my-2 self-center rounded-full bg-white px-3 py-1 text-[11px] font-medium text-gray-500 shadow-card">
                        {dayLabel(m.created_at)}
                      </span>
                    )}
                    <div
                      className={cn(
                        "max-w-[85%] rounded-2xl px-3.5 py-2 md:max-w-[70%]",
                        m.from_staff
                          ? "self-end rounded-br-md bg-brand-100 text-ink"
                          : "self-start rounded-bl-md border border-black/[0.06] bg-white text-ink",
                      )}
                    >
                      {/* The client wrote it: plain text, never HTML. */}
                      <p className="whitespace-pre-wrap text-sm leading-relaxed [overflow-wrap:anywhere]">
                        {m.text}
                      </p>
                      <p className="mt-0.5 text-right text-[11px] tabular-nums text-gray-500">
                        {m.from_staff &&
                          `${m.author_name?.trim() || t("support.staff")} · `}
                        {formatTime(m.created_at)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </QueryState>
        </div>
        {hasNew && (
          <Btn
            className="absolute bottom-3 left-1/2 -translate-x-1/2"
            size="sm"
            startContent={<ArrowDown size={14} />}
            tone="dark"
            onPress={scrollToEnd}
          >
            {t("support.newMessages")}
          </Btn>
        )}
      </div>

      <div className="flex items-end gap-2 border-t border-black/[0.06] p-3">
        <Textarea
          aria-label={t("support.placeholder")}
          description={
            !isTooLong && length > SUPPORT_TEXT_MAX * 0.9
              ? `${length} / ${SUPPORT_TEXT_MAX}`
              : undefined
          }
          errorMessage={`${t("support.tooLong", { max: SUPPORT_TEXT_MAX })} (${length})`}
          isInvalid={isTooLong}
          maxRows={6}
          minRows={1}
          placeholder={t("support.placeholder")}
          value={draft}
          variant="bordered"
          onKeyDown={(e) => {
            // Enter sends, Shift+Enter adds a line.
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              if (canSend) onSend();
            }
          }}
          onValueChange={onDraft}
        />
        <Btn
          isIconOnly
          aria-label={t("support.send")}
          isDisabled={!canSend}
          isLoading={isSending}
          tone="brand"
          onPress={onSend}
        >
          <SendHorizontal size={18} />
        </Btn>
      </div>
    </div>
  );
};
