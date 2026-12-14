import type { Specialist } from "@/shared/api/specialists/types";

import {
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
} from "@heroui/dropdown";
import {
  MoreVertical,
  Pencil,
  Phone,
  Plus,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import CreateTherapistModal from "./CreateTherapistModal";

import { useDeleteSpecialist } from "@/shared/services/specialists/useDeleteSpecialist";
import { useSpecialists } from "@/shared/services/specialists/useSpecialists";
import { ConfirmModal } from "@/shared/ui/ConfirmModal";
import {
  Btn,
  DataTable,
  MobileCard,
  MobileList,
  Panel,
  SearchInput,
  StatusBadge,
  Td,
  Th,
  Toolbar,
  Row,
} from "@/shared/ui/kit";
import { useAccess } from "@/shared/services/user/useAccess";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Pager } from "@/shared/ui/Pager";
import { QueryState } from "@/shared/ui/QueryState";
import { UserAvatar } from "@/shared/ui/UserAvatar";

const fullNameOf = (s: Specialist) =>
  `${s.name || ""} ${s.last_name || ""}`.trim();

export default function TherapistsPage() {
  const { t } = useTranslation();
  // Admin: everyone. Speech therapist: edits only their own card, can't add
  // or delete (the server answers 403).
  const { seesAll, specialistId } = useAccess();
  const canEdit = (s: Specialist) => seesAll || s.id === specialistId;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [therapistToEdit, setTherapistToEdit] = useState<Specialist | null>(
    null,
  );
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [therapistToDelete, setTherapistToDelete] = useState<number | null>(
    null,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const {
    data: specialistsData,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useSpecialists(page);
  const { mutate: deleteSpecialist, isPending: isDeleting } =
    useDeleteSpecialist();

  const handleDeleteClick = (id: number) => {
    setTherapistToDelete(id);
    setIsConfirmDeleteOpen(true);
  };

  const handleConfirmDelete = () => {
    if (therapistToDelete) {
      deleteSpecialist(therapistToDelete, {
        onSuccess: () => {
          setIsConfirmDeleteOpen(false);
          setTherapistToDelete(null);
          if (page > 1 && (specialistsData?.results?.length ?? 0) <= 1)
            setPage(page - 1);
        },
      });
    }
  };

  const filteredSpecialists = specialistsData?.results?.filter((specialist) => {
    const fullName =
      `${specialist.name || ""} ${specialist.last_name || ""}`.toLowerCase();

    return fullName.includes(searchQuery.toLowerCase());
  });

  const handleEdit = (specialist: Specialist) => {
    setTherapistToEdit(specialist);
    setIsModalOpen(true);
  };

  // Shared by the table row (md+) and the phone card.
  const rows = (filteredSpecialists ?? []).map((specialist) => {
    const phone = specialist.phone_number ? (
      <a
        className="inline-flex items-center gap-1.5 tabular-nums transition-colors hover:text-brand-700"
        href={`tel:${specialist.phone_number.replace(/\s/g, "")}`}
      >
        <Phone className="shrink-0 text-gray-400" size={14} />
        {specialist.phone_number}
      </a>
    ) : null;
    const rating = specialist.raiting ? (
      <StatusBadge className="tabular-nums" dot={false} tone="amber">
        <Star className="fill-current" size={12} />
        {specialist.raiting}
      </StatusBadge>
    ) : null;

    return { specialist, fullName: fullNameOf(specialist), phone, rating };
  });

  return (
    <>
      <div className="flex flex-col gap-6">
        <PageHeader
          actions={
            seesAll && (
              <Btn
                startContent={<Plus size={18} />}
                tone="dark"
                onPress={() => setIsModalOpen(true)}
              >
                {t("therapists.createNew")}
              </Btn>
            )
          }
          subtitle={t("therapists.subtitle")}
          title={t("therapists.title")}
        />

        <Toolbar>
          <SearchInput
            placeholder={t("therapists.search")}
            value={searchQuery}
            onValueChange={setSearchQuery}
          />
        </Toolbar>

        <Panel flush>
          <QueryState
            emptyIcon={<Users size={22} />}
            emptyText={!searchQuery ? t("therapists.emptyText") : undefined}
            emptyTitle={t("therapists.notFound")}
            isEmpty={!filteredSpecialists || filteredSpecialists.length === 0}
            isError={isError}
            isLoading={isLoading}
            onRetry={() => refetch()}
          >
            <div className="hidden md:block">
              <DataTable minWidth={560}>
                <thead>
                  <tr>
                    <Th>{t("therapists.fullName")}</Th>
                    <Th className="whitespace-nowrap">
                      {t("therapists.phone")}
                    </Th>
                    <Th className="hidden xl:table-cell">
                      {t("therapists.description")}
                    </Th>
                    <Th className="whitespace-nowrap">
                      {t("therapists.rating")}
                    </Th>
                    <Th className="w-px">
                      <span className="sr-only">{t("therapists.actions")}</span>
                    </Th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ specialist, fullName, phone, rating }) => (
                    <Row
                      key={specialist.id}
                      onOpen={
                        canEdit(specialist)
                          ? () => handleEdit(specialist)
                          : undefined
                      }
                    >
                      <Td className="w-full max-w-0">
                        <div className="flex min-w-0 items-center gap-3">
                          <UserAvatar
                            name={fullName}
                            size="sm"
                            src={specialist.image}
                          />
                          <span
                            className="truncate font-medium text-ink"
                            title={fullName || undefined}
                          >
                            {fullName || "—"}
                          </span>
                        </div>
                      </Td>
                      <Td className="whitespace-nowrap">{phone ?? "—"}</Td>
                      <Td className="hidden xl:table-cell">
                        <p className="line-clamp-2 w-72 text-gray-500">
                          {specialist.description || "—"}
                        </p>
                      </Td>
                      <Td>
                        {rating ?? <span className="text-gray-400">—</span>}
                      </Td>
                      <Td className="text-right">
                        {!seesAll ? (
                          canEdit(specialist) && (
                            <Btn
                              isIconOnly
                              aria-label={t("therapists.edit")}
                              size="sm"
                              tone="ghost"
                              onPress={() => handleEdit(specialist)}
                            >
                              <Pencil size={16} />
                            </Btn>
                          )
                        ) : (
                          <Dropdown placement="bottom-end">
                            <DropdownTrigger>
                              <Btn
                                isIconOnly
                                aria-label={t("therapists.actions")}
                                size="sm"
                                tone="ghost"
                              >
                                <MoreVertical size={16} />
                              </Btn>
                            </DropdownTrigger>
                            <DropdownMenu aria-label={t("therapists.actions")}>
                              <DropdownItem
                                key="edit"
                                startContent={<Pencil size={16} />}
                                onPress={() => handleEdit(specialist)}
                              >
                                {t("therapists.edit")}
                              </DropdownItem>
                              <DropdownItem
                                key="delete"
                                className="text-danger"
                                color="danger"
                                startContent={<Trash2 size={16} />}
                                onPress={() => handleDeleteClick(specialist.id)}
                              >
                                {t("therapists.delete")}
                              </DropdownItem>
                            </DropdownMenu>
                          </Dropdown>
                        )}
                      </Td>
                    </Row>
                  ))}
                </tbody>
              </DataTable>
            </div>

            <MobileList className="md:hidden">
              {rows.map(({ specialist, fullName, phone, rating }) => (
                <MobileCard
                  key={specialist.id}
                  actions={
                    canEdit(specialist) && (
                      <>
                        <Btn
                          size="sm"
                          startContent={<Pencil size={14} />}
                          tone="outline"
                          onPress={() => handleEdit(specialist)}
                        >
                          {t("therapists.edit")}
                        </Btn>
                        {seesAll && (
                          <Btn
                            size="sm"
                            startContent={<Trash2 size={14} />}
                            tone="danger"
                            onPress={() => handleDeleteClick(specialist.id)}
                          >
                            {t("therapists.delete")}
                          </Btn>
                        )}
                      </>
                    )
                  }
                  badge={rating}
                  leading={
                    <UserAvatar name={fullName} src={specialist.image} />
                  }
                  meta={[{ label: t("therapists.phone"), value: phone ?? "—" }]}
                  subtitle={specialist.description || undefined}
                  title={fullName || "—"}
                  onPress={
                    canEdit(specialist)
                      ? () => handleEdit(specialist)
                      : undefined
                  }
                />
              ))}
            </MobileList>
          </QueryState>
        </Panel>

        <Pager
          hasNext={Boolean(specialistsData?.next)}
          hasPrev={Boolean(specialistsData?.previous)}
          isFetching={isFetching}
          page={page}
          pageItems={specialistsData?.results?.length}
          total={specialistsData?.count}
          onPageChange={setPage}
        />
      </div>

      <CreateTherapistModal
        isOpen={isModalOpen}
        specialist={therapistToEdit}
        onClose={() => {
          setIsModalOpen(false);
          setTherapistToEdit(null);
        }}
      />

      <ConfirmModal
        cancelText={t("therapists.cancel")}
        confirmText={t("therapists.deleteConfirm")}
        isLoading={isDeleting}
        isOpen={isConfirmDeleteOpen}
        message={t("therapists.deleteMessage")}
        title={t("therapists.deleteTitle")}
        type="danger"
        onClose={() => {
          setIsConfirmDeleteOpen(false);
          setTherapistToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
