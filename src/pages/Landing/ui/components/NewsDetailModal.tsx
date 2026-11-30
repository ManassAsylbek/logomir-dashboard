import { useId } from "react";
import { useTranslation } from "react-i18next";
import { CalendarDays, ExternalLink } from "lucide-react";

import { LandingModal, btn } from "./landingUi";

import { News } from "@/shared/api/news/types";

interface Props {
  news: News | null;
  onClose: () => void;
}

const formatDate = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleDateString("ru-RU", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "";

export function NewsDetailModal({ news, onClose }: Props) {
  const { t } = useTranslation();
  const titleId = useId();

  return (
    <LandingModal
      flush
      closeTone={news?.image ? "overlay" : "soft"}
      isOpen={Boolean(news)}
      labelledBy={titleId}
      size="lg"
      onClose={onClose}
    >
      {news && (
        <>
          {news.image && (
            <div className="h-56 w-full overflow-hidden bg-gray-100 sm:h-72 md:h-80">
              <img
                alt={news.name}
                className="h-full w-full object-cover"
                decoding="async"
                src={news.image}
              />
            </div>
          )}

          <div className="flex flex-col gap-4 p-6 sm:p-8">
            {news.created_at && (
              <div className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500">
                <CalendarDays aria-hidden="true" size={16} />
                {formatDate(news.created_at)}
              </div>
            )}
            <h2
              className={`text-2xl font-bold leading-tight tracking-tight text-ink text-balance md:text-3xl ${
                news.image ? "" : "pr-12"
              }`}
              id={titleId}
            >
              {news.name}
            </h2>
            {news.decription && (
              <p className="whitespace-pre-line text-base leading-relaxed text-gray-600 md:text-lg">
                {news.decription}
              </p>
            )}
            {news.link && (
              <a
                className={btn("primary", "md", "mt-2 self-start")}
                href={news.link}
                rel="noopener noreferrer"
                target="_blank"
              >
                {t("landing.news.openLink")}
                <ExternalLink aria-hidden="true" size={16} />
              </a>
            )}
          </div>
        </>
      )}
    </LandingModal>
  );
}
