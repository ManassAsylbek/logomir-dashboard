import type { SupportChat } from "@/shared/api/support";

import { cn } from "@heroui/theme";
import { MessageCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import { ChatList } from "./ChatList";
import { Conversation } from "./Conversation";

import { useDebouncedValue } from "@/shared/lib/useDebouncedValue";
import {
  isSupportForbidden,
  useSendSupportMessage,
  useSupportChats,
} from "@/shared/services/support/useSupport";
import { useAccess } from "@/shared/services/user/useAccess";
import { NoSupportAccess } from "@/shared/ui/AccessGate";
import { IconTile, SURFACE } from "@/shared/ui/kit";
import { PageHeader } from "@/shared/ui/PageHeader";

/** Clients write from the app, staff answers here. The open chat is `?chat=`. */
export default function SupportPage() {
  const { t } = useTranslation();
  const { meId } = useAccess();
  const [params, setParams] = useSearchParams();
  const selectedId = Number(params.get("chat")) || null;

  const [search, setSearch] = useState("");
  const chatsQuery = useSupportChats(useDebouncedValue(search.trim()));

  // Drafts live here so switching chats neither loses nor mixes them up.
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const send = useSendSupportMessage();

  // A chat may move between pages while they are being loaded.
  const chats = useMemo(() => {
    const byId = new Map<number, SupportChat>();

    chatsQuery.data?.pages.forEach((page) =>
      page.results.forEach((c) => byId.has(c.id) || byId.set(c.id, c)),
    );

    return Array.from(byId.values());
  }, [chatsQuery.data]);

  // The open chat may leave the list (search), its header must stay.
  const listed = chats.find((c) => c.id === selectedId) ?? null;
  const [lastOpened, setLastOpened] = useState<SupportChat | null>(null);

  if (listed && listed !== lastOpened) setLastOpened(listed);
  const chat = listed ?? (lastOpened?.id === selectedId ? lastOpened : null);

  const openChat = (id: number | null) =>
    setParams(id ? { chat: String(id) } : {}, { replace: Boolean(selectedId) });

  const setDraft = (chatId: number, text: string) =>
    setDrafts((d) => ({ ...d, [chatId]: text }));

  const handleSend = (chatId: number) => {
    const sent = drafts[chatId] ?? "";

    send.mutate(
      { chatId, text: sent.trim() },
      {
        onSuccess: () =>
          // Keep what was typed while the answer was on its way.
          setDrafts((d) => (d[chatId] === sent ? { ...d, [chatId]: "" } : d)),
      },
    );
  };

  const header = (
    <PageHeader subtitle={t("support.subtitle")} title={t("support.title")} />
  );

  if (isSupportForbidden(chatsQuery.error)) {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <NoSupportAccess />
      </div>
    );
  }

  return (
    // Full height of the content area: the list and the chat scroll inside.
    <div className="flex h-[calc(100dvh-5.5rem)] min-h-[420px] flex-col gap-4 md:h-[calc(100dvh-6.5rem)] md:gap-6 lg:h-[calc(100dvh-4rem)]">
      <div className={cn(selectedId && "hidden md:block")}>{header}</div>
      <section
        className={cn(
          SURFACE,
          "grid min-h-0 flex-1 overflow-hidden md:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[360px_minmax(0,1fr)]",
        )}
      >
        <div
          className={cn(
            "min-h-0 border-black/[0.06] md:block md:border-r",
            selectedId && "hidden",
          )}
        >
          <ChatList
            chats={chats}
            hasMore={chatsQuery.hasNextPage}
            isError={chatsQuery.isError && !chatsQuery.data}
            isLoading={chatsQuery.isLoading}
            isLoadingMore={chatsQuery.isFetchingNextPage}
            search={search}
            selectedId={selectedId}
            onMore={() => chatsQuery.fetchNextPage()}
            onRetry={() => chatsQuery.refetch()}
            onSearch={setSearch}
            onSelect={openChat}
          />
        </div>
        <div
          className={cn("min-h-0 min-w-0", !selectedId && "hidden md:block")}
        >
          {selectedId ? (
            <Conversation
              key={selectedId}
              chat={chat}
              chatId={selectedId}
              draft={drafts[selectedId] ?? ""}
              isSending={send.isPending}
              meId={meId}
              onBack={() => openChat(null)}
              onDraft={(text) => setDraft(selectedId, text)}
              onSend={() => handleSend(selectedId)}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
              <IconTile size="lg" tone="brand">
                <MessageCircle size={22} />
              </IconTile>
              <div>
                <p className="font-semibold text-ink">
                  {t("support.pickTitle")}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  {t("support.pickText")}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
