import {
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
} from "@heroui/dropdown";
import {
  ExternalLink,
  FileText,
  MoreVertical,
  Pencil,
  Plus,
  Presentation as PresentationIcon,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { CreatePresentationModal } from "./CreatePresentationModal";
import EditPresentationModal from "./EditPresentationModal";

import { Presentation } from "@/shared/api/presentations/types";
import { formatDate } from "@/shared/lib/date";
import { useDeletePresentation } from "@/shared/services/presentations/useDeletePresentation";
import { usePresentations } from "@/shared/services/presentations/usePresentations";
import { ConfirmModal } from "@/shared/ui/ConfirmModal";
import {
  Btn,
  DataTable,
  IconTile,
  Panel,
  SearchInput,
  Td,
  Th,
  Toolbar,
  TR,
} from "@/shared/ui/kit";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Pager } from "@/shared/ui/Pager";
import { QueryState } from "@/shared/ui/QueryState";

const fileExt = (url?: string | null) =>
  url?.split("?")[0].split(".").pop()?.toUpperCase();

export default function PresentationsPage() {
  const { t } = useTranslation();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editPresentation, setEditPresentation] = useState<Presentation | null>(
    null,
  );
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, isFetching, refetch } =
    usePresentations(page);
  const { mutate: deletePresentation, isPending: isDeleting } =
    useDeletePresentation();

  const presentations = data?.results ?? [];

  const filtered = useMemo(
    () =>
      presentations.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [presentations, search],
  );

  return (
    <>
      <div className="flex flex-col gap-6">
        <PageHeader
          actions={
            <Btn
              startContent={<Plus size={18} />}
              tone="dark"
              onPress={() => setIsCreateModalOpen(true)}
            >
              {t("presentations.addPresentation")}
            </Btn>
          }
          subtitle={t("presentations.subtitle")}
          title={t("presentations.title")}
        />

        <Toolbar>
          <SearchInput
            placeholder={t("presentations.search")}
            value={search}
            onValueChange={setSearch}
          />
        </Toolbar>

        <Panel flush>
          <QueryState
            emptyIcon={<PresentationIcon size={22} />}
            emptyText={!search ? t("presentations.emptyText") : undefined}
            emptyTitle={t("presentations.notFound")}
            isEmpty={filtered.length === 0}
            isError={isError}
            isLoading={isLoading}
            onRetry={() => refetch()}
          >
            <DataTable minWidth={720}>
              <thead>
                <tr>
                  <Th>{t("presentations.name")}</Th>
                  <Th>{t("presentations.description")}</Th>
                  <Th>{t("presentations.createdAt")}</Th>
                  <Th className="w-px">
                    <span className="sr-only">
                      {t("presentations.actions")}
                    </span>
                  </Th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((presentation) => {
                  const ext = fileExt(presentation.file);

                  return (
                    <tr key={presentation.id} className={TR}>
                      <Td>
                        <div className="flex min-w-0 items-center gap-3">
                          <IconTile size="sm" tone="sky">
                            <FileText size={16} />
                          </IconTile>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-ink">
                              {presentation.name}
                            </p>
                            {ext && (
                              <p className="text-xs text-gray-400">{ext}</p>
                            )}
                          </div>
                        </div>
                      </Td>
                      <Td>
                        <p className="line-clamp-2 max-w-xs text-gray-500">
                          {presentation.description || "—"}
                        </p>
                      </Td>
                      <Td className="whitespace-nowrap tabular-nums">
                        {formatDate(presentation.created_at)}
                      </Td>
                      <Td className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {presentation.file && (
                            <Btn
                              isIconOnly
                              aria-label={t("presentations.openFile")}
                              as="a"
                              href={presentation.file}
                              rel="noopener noreferrer"
                              size="sm"
                              target="_blank"
                              tone="ghost"
                            >
                              <ExternalLink size={16} />
                            </Btn>
                          )}
                          <Dropdown placement="bottom-end">
                            <DropdownTrigger>
                              <Btn
                                isIconOnly
                                aria-label={t("presentations.actions")}
                                size="sm"
                                tone="ghost"
                              >
                                <MoreVertical size={16} />
                              </Btn>
                            </DropdownTrigger>
                            <DropdownMenu
                              aria-label={t("presentations.actions")}
                            >
                              <DropdownItem
                                key="edit"
                                startContent={<Pencil size={16} />}
                                onPress={() =>
                                  setEditPresentation(presentation)
                                }
                              >
                                {t("presentations.edit")}
                              </DropdownItem>
                              <DropdownItem
                                key="delete"
                                className="text-danger"
                                color="danger"
                                startContent={<Trash2 size={16} />}
                                onPress={() => setDeleteId(presentation.id)}
                              >
                                {t("presentations.delete")}
                              </DropdownItem>
                            </DropdownMenu>
                          </Dropdown>
                        </div>
                      </Td>
                    </tr>
                  );
                })}
              </tbody>
            </DataTable>
          </QueryState>
        </Panel>

        <Pager
          hasNext={Boolean(data?.next)}
          hasPrev={Boolean(data?.previous)}
          isFetching={isFetching}
          page={page}
          pageItems={data?.results?.length}
          total={data?.count}
          onPageChange={setPage}
        />
      </div>

      <CreatePresentationModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      <EditPresentationModal
        isOpen={!!editPresentation}
        presentation={editPresentation}
        onClose={() => setEditPresentation(null)}
      />

      <ConfirmModal
        isLoading={isDeleting}
        isOpen={deleteId !== null}
        message={t("presentations.deleteMessage")}
        title={t("presentations.deleteTitle")}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId !== null) {
            deletePresentation(deleteId, {
              onSuccess: () => {
                setDeleteId(null);
                // Deleting the last row on a page → step back instead of an empty page.
                if (page > 1 && presentations.length <= 1) setPage(page - 1);
              },
            });
          }
        }}
      />
    </>
  );
}
