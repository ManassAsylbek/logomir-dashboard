import { useState } from "react";
import { cn } from "@heroui/theme";
import { useTranslation } from "react-i18next";
import { Newspaper, ArrowRight, CalendarDays } from "lucide-react";

import { SeaHeading } from "../ocean/Ocean";

import { NewsDetailModal } from "./NewsDetailModal";
import { CARD, CARD_HOVER, FOCUS_RING, INNER, SECTION } from "./landingUi";

import { News } from "@/shared/api/news/types";
import { useNews } from "@/shared/services/news/useNews";

const formatDate = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleDateString("ru-RU", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "";

function NewsCard({ news, onOpen }: { news: News; onOpen: (n: News) => void }) {
  const { t } = useTranslation();

  return (
    <button
      className={cn(
        CARD,
        CARD_HOVER,
        FOCUS_RING,
        "group flex h-full flex-col overflow-hidden text-left shadow-[0_26px_48px_-26px_rgba(2,24,70,0.85)]",
      )}
      type="button"
      onClick={() => onOpen(news)}
    >
      <div className="flex aspect-[16/10] w-full items-center justify-center overflow-hidden bg-pastel-mint text-deep-mint">
        {news.image ? (
          <img
            alt={news.name}
            className="h-full w-full object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.04] motion-reduce:transition-none"
            decoding="async"
            loading="lazy"
            src={news.image}
          />
        ) : (
          <Newspaper aria-hidden="true" size={48} />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5 md:p-6">
        {news.created_at && (
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500">
            <CalendarDays aria-hidden="true" size={14} />
            {formatDate(news.created_at)}
          </div>
        )}
        <h3 className="line-clamp-2 text-lg font-bold leading-snug text-ink">
          {news.name}
        </h3>
        {news.decription && (
          <p className="line-clamp-3 text-sm leading-relaxed text-gray-600">
            {news.decription}
          </p>
        )}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-bold text-brand-600">
          {t("landing.news.readMore")}
          <ArrowRight
            aria-hidden="true"
            className="transition-transform duration-200 motion-safe:group-hover:translate-x-0.5"
            size={16}
          />
        </span>
      </div>
    </button>
  );
}

export function NewsSection() {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<News | null>(null);

  const { data, isLoading, isError } = useNews(1, { isPublic: true });
  const items = data?.results ?? [];

  // Render nothing when there is no data and the request failed —
  // landing shouldn't show a permanent error block.
  if (!isLoading && (isError || items.length === 0)) {
    return null;
  }

  return (
    <section className={cn(SECTION, "scroll-mt-24")} id="news">
      <div className={INNER}>
        <SeaHeading
          eyebrow={t("landing.nav.news")}
          subtitle={t("landing.news.subtitle")}
          title={t("landing.news.title")}
        />

        {isLoading ? (
          <div
            aria-busy="true"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-3"
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={cn(
                  CARD,
                  "overflow-hidden motion-safe:animate-pulse",
                )}
              >
                <div className="w-full aspect-[16/10] bg-gray-100" />
                <div className="p-5 space-y-3 md:p-6">
                  <div className="h-3 bg-gray-100 rounded w-1/3" />
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-100 rounded w-full" />
                  <div className="h-3 bg-gray-100 rounded w-5/6" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-3">
            {items.slice(0, 6).map((news) => (
              <NewsCard key={news.id} news={news} onOpen={setSelected} />
            ))}
          </div>
        )}
      </div>

      <NewsDetailModal news={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
