import {
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
} from "@heroui/dropdown";
import { cn } from "@heroui/theme";
import {
  CalendarDays,
  MoreVertical,
  Newspaper,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import CreateNewsModal from "./CreateNewsModal";
import EditNewsModal from "./EditNewsModal";

import { News } from "@/shared/api/news/types";
import { formatDate } from "@/shared/lib/date";
import { useDeleteNews } from "@/shared/services/news/useDeleteNews";
import { useNews } from "@/shared/services/news/useNews";
import { ConfirmModal } from "@/shared/ui/ConfirmModal";
import { Btn, SearchInput, SURFACE, Toolbar } from "@/shared/ui/kit";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Pager } from "@/shared/ui/Pager";
import { QueryState } from "@/shared/ui/QueryState";

const NewsCard = ({
  news,
  onEdit,
  onDelete,
}: {
  news: News;
  onEdit: (news: News) => void;
  onDelete: (id: number) => void;
}) => {
  const { t } = useTranslation();

  return (
    <article
      className={cn(
        SURFACE,
        "group flex flex-col overflow-hidden transition-shadow hover:shadow-card-hover",
      )}
    >
      <div className="aspect-video overflow-hidden bg-gray-50">
        {news.image ? (
          <img
            alt={news.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
            src={news.image}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <img
              alt=""
              className="h-14 w-auto object-contain opacity-40"
              loading="lazy"
              src="/logo-dolphin.png"
            />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug text-ink">
          {news.name}
        </h3>
        <p className="line-clamp-2 text-sm text-gray-500">{news.decription}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-gray-400 tabular-nums">
            <CalendarDays size={14} />
            {formatDate(news.created_at)}
          </span>
          <Dropdown placement="bottom-end">
            <DropdownTrigger>
              <Btn
                isIconOnly
                aria-label={t("news.actions")}
                className="-mr-2"
                size="sm"
                tone="ghost"
              >
                <MoreVertical size={16} />
              </Btn>
            </DropdownTrigger>
            <DropdownMenu aria-label={t("news.actions")}>
              <DropdownItem
                key="edit"
                startContent={<Pencil size={16} />}
                onPress={() => onEdit(news)}
              >
                {t("news.edit")}
              </DropdownItem>
              <DropdownItem
                key="delete"
                className="text-danger"
                color="danger"
                startContent={<Trash2 size={16} />}
                onPress={() => onDelete(news.id)}
              >
                {t("news.delete")}
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
        </div>
      </div>
    </article>
  );
};

export default function NewsPage() {
  const { t } = useTranslation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [newsToDelete, setNewsToDelete] = useState<number | null>(null);
  const [newsToEdit, setNewsToEdit] = useState<News | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const {
    data: newsData,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useNews(page);
  const { mutate: deleteNews, isPending: isDeleting } = useDeleteNews();

  const handleDeleteClick = (id: number) => {
    setNewsToDelete(id);
    setIsConfirmDeleteOpen(true);
  };

  const handleEditClick = (news: News) => {
    setNewsToEdit(news);
    setIsEditModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (newsToDelete) {
      deleteNews(newsToDelete, {
        onSuccess: () => {
          setIsConfirmDeleteOpen(false);
          setNewsToDelete(null);
          // Deleting the last card on a page → step back instead of an empty page.
          if (page > 1 && (newsData?.results?.length ?? 0) <= 1)
            setPage(page - 1);
        },
      });
    }
  };

  const filteredNews = newsData?.results?.filter((news) =>
    news.name?.toLowerCase().includes(searchQuery.toLowerCase()),
  );
  const isEmpty = !filteredNews || filteredNews.length === 0;
  // Loading / error / empty states sit on a white card; the grid sits on the canvas.
  const showState = isLoading || isError || isEmpty;

  return (
    <>
      <div className="flex flex-col gap-6">
        <PageHeader
          actions={
            <Btn
              startContent={<Plus size={18} />}
              tone="dark"
              onPress={() => setIsModalOpen(true)}
            >
              {t("news.addNews")}
            </Btn>
          }
          subtitle={t("news.subtitle")}
          title={t("news.title")}
        />

        <Toolbar>
          <SearchInput
            placeholder={t("news.search")}
            value={searchQuery}
            onValueChange={setSearchQuery}
          />
        </Toolbar>

        <div className={cn(showState && SURFACE)}>
          <QueryState
            emptyAction={
              !searchQuery ? (
                <Btn
                  size="sm"
                  startContent={<Plus size={16} />}
                  tone="dark"
                  onPress={() => setIsModalOpen(true)}
                >
                  {t("news.addNews")}
                </Btn>
              ) : undefined
            }
            emptyIcon={<Newspaper size={22} />}
            emptyText={!searchQuery ? t("news.emptyText") : undefined}
            emptyTitle={t("news.notFound")}
            isEmpty={isEmpty}
            isError={isError}
            isLoading={isLoading}
            onRetry={() => refetch()}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {filteredNews?.map((news) => (
                <NewsCard
                  key={news.id}
                  news={news}
                  onDelete={handleDeleteClick}
                  onEdit={handleEditClick}
                />
              ))}
            </div>
          </QueryState>
        </div>

        <Pager
          hasNext={Boolean(newsData?.next)}
          hasPrev={Boolean(newsData?.previous)}
          isFetching={isFetching}
          page={page}
          pageItems={newsData?.results?.length}
          total={newsData?.count}
          onPageChange={setPage}
        />
      </div>

      <CreateNewsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      <EditNewsModal
        isOpen={isEditModalOpen}
        news={newsToEdit}
        onClose={() => {
          setIsEditModalOpen(false);
          setNewsToEdit(null);
        }}
      />

      <ConfirmModal
        cancelText={t("news.cancel")}
        confirmText={t("news.deleteConfirm")}
        isLoading={isDeleting}
        isOpen={isConfirmDeleteOpen}
        message={t("news.deleteMessage")}
        title={t("news.deleteTitle")}
        type="danger"
        onClose={() => {
          setIsConfirmDeleteOpen(false);
          setNewsToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
