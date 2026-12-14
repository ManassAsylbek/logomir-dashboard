import { CalendarCheck, Clock, MessageSquareText, Phone } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  CONSULTATION_FORMAT_TONE,
  CONSULTATION_STATUS_TONE,
} from "../lib/tones";

import ProcessConsultationModal from "./ProcessConsultationModal";

import { useDebouncedValue } from "@/shared/lib/useDebouncedValue";
import { displayPhone } from "@/shared/lib/phone";
import {
  CONSULTATION_FORMAT_LABELS,
  CONSULTATION_STATUS_LABELS,
  ConsultationFormat,
  ConsultationRequest,
  ConsultationStatus,
} from "@/shared/api/consultations/types";
import { useConsultations } from "@/shared/services/consultations/useConsultations";
import { useConsultationStats } from "@/shared/services/consultations/useConsultationStats";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Pager } from "@/shared/ui/Pager";
import { QueryState } from "@/shared/ui/QueryState";
import { UserAvatar } from "@/shared/ui/UserAvatar";
import {
  Btn,
  DataTable,
  MobileCard,
  MobileList,
  Panel,
  SearchInput,
  Segmented,
  StatusBadge,
  Td,
  Th,
  Toolbar,
  Row,
} from "@/shared/ui/kit";
import { useAccess } from "@/shared/services/user/useAccess";

const STATUS_TABS: ConsultationStatus[] = [
  "new",
  "contacted",
  "scheduled",
  "rejected",
  "converted",
];

const formatDateTime = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleString("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

const formatDate = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleDateString("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : "—";

/** Values shared by the table row (md+) and the phone card. */
function useRequestView(
  request: ConsultationRequest,
  onOpen: (r: ConsultationRequest) => void,
) {
  const { t } = useTranslation();
  const hasChild = Boolean(request.child_name || request.child_age != null);

  return {
    child: hasChild
      ? `${request.child_name ?? "—"}${
          request.child_age != null
            ? `, ${request.child_age} ${t("students.years")}`
            : ""
        }`
      : null,
    confirmed: request.scheduled_datetime
      ? `${formatDateTime(request.scheduled_datetime)}${
          request.specialist_name ? ` · ${request.specialist_name}` : ""
        }`
      : null,
    desiredTime: formatDateTime(request.desired_datetime),
    phoneLink: (
      <a
        className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 -ml-2 text-[13px] text-gray-700 tabular-nums transition-colors hover:bg-brand-50 hover:text-brand-700"
        href={`tel:${request.phone}`}
      >
        <Phone className="text-gray-400" size={13} />
        {displayPhone(request.phone)}
      </a>
    ),
    formatBadge: (
      <StatusBadge tone={CONSULTATION_FORMAT_TONE[request.format] ?? "gray"}>
        {request.format_display ?? CONSULTATION_FORMAT_LABELS[request.format]}
      </StatusBadge>
    ),
    statusBadge: (
      <StatusBadge tone={CONSULTATION_STATUS_TONE[request.status] ?? "gray"}>
        {request.status_display ?? CONSULTATION_STATUS_LABELS[request.status]}
      </StatusBadge>
    ),
    openButton: (
      <Btn size="sm" tone="soft" onPress={() => onOpen(request)}>
        Открыть
      </Btn>
    ),
  };
}

interface RequestItemProps {
  request: ConsultationRequest;
  onOpen: (r: ConsultationRequest) => void;
}

function RequestRow({ request, onOpen }: RequestItemProps) {
  const { t } = useTranslation();
  const v = useRequestView(request, onOpen);

  return (
    <Row onOpen={() => onOpen(request)}>
      {/* Client + child + message */}
      <Td className="max-w-[320px]">
        <div className="flex items-start gap-3">
          <UserAvatar name={request.full_name} size="sm" />
          <div className="min-w-0">
            <div className="truncate font-medium text-ink">
              {request.full_name}
            </div>
            {v.child && (
              <div className="truncate text-xs text-gray-500">
                {t("consultations.child")}: {v.child}
              </div>
            )}
            {request.message && (
              <div className="mt-0.5 flex items-start gap-1 text-xs italic text-gray-500">
                <MessageSquareText
                  className="mt-0.5 shrink-0 not-italic text-gray-400"
                  size={12}
                />
                <span className="line-clamp-1">«{request.message}»</span>
              </div>
            )}
            <div className="mt-0.5 text-[11px] text-gray-400 tabular-nums">
              #{request.id} · {formatDate(request.created_at)}
              {request.source ? ` · ${request.source}` : ""}
            </div>
          </div>
        </div>
      </Td>

      {/* Phone */}
      <Td className="whitespace-nowrap">{v.phoneLink}</Td>

      {/* Format + branch */}
      <Td>
        <div className="flex flex-col items-start gap-1">
          {v.formatBadge}
          {request.branch_name && (
            <span className="text-xs text-gray-500">{request.branch_name}</span>
          )}
        </div>
      </Td>

      {/* Desired / confirmed time */}
      <Td className="whitespace-nowrap">
        <div className="flex items-center gap-1.5 text-[13px] text-gray-700 tabular-nums">
          <Clock className="text-gray-400" size={13} />
          {v.desiredTime}
        </div>
        {v.confirmed && (
          <div className="mt-1 flex items-center gap-1.5 text-xs text-brand-700 tabular-nums">
            <CalendarCheck size={12} />
            {t("consultations.confirmed")}: {v.confirmed}
          </div>
        )}
      </Td>

      {/* Status */}
      <Td>{v.statusBadge}</Td>

      {/* Action */}
      <Td className="text-right">{v.openButton}</Td>
    </Row>
  );
}

function RequestCard({ request, onOpen }: RequestItemProps) {
  const { t } = useTranslation();
  const v = useRequestView(request, onOpen);

  return (
    <MobileCard
      actions={v.openButton}
      badge={v.statusBadge}
      leading={<UserAvatar name={request.full_name} size="md" />}
      meta={[
        {
          label: t("consultations.format"),
          value: (
            <>
              {v.formatBadge}
              {request.branch_name && (
                <span className="ml-1.5 text-xs text-gray-500">
                  {request.branch_name}
                </span>
              )}
            </>
          ),
        },
        { label: t("consultations.desiredTime"), value: v.desiredTime },
        ...(v.child
          ? [{ label: t("consultations.child"), value: v.child }]
          : []),
        ...(v.confirmed
          ? [
              {
                label: t("consultations.confirmed"),
                value: <span className="text-brand-700">{v.confirmed}</span>,
              },
            ]
          : []),
      ]}
      subtitle={v.phoneLink}
      title={request.full_name}
      onPress={() => onOpen(request)}
    />
  );
}

export default function ConsultationsPage() {
  const { t } = useTranslation();
  const { seesAll } = useAccess();
  // A speech therapist sees only requests assigned to them: already scheduled.
  // Derived until the user picks a tab, so a late /me doesn't strand anyone.
  const [pickedStatus, setStatus] = useState<ConsultationStatus | null>(null);
  const status: ConsultationStatus =
    pickedStatus ?? (seesAll ? "new" : "scheduled");
  const [format, setFormat] = useState<ConsultationFormat | "all">("all");
  const [search, setSearch] = useState("");
  const searchDebounced = useDebouncedValue(search.trim(), 300);
  const [page, setPage] = useState(1);

  const [openRequest, setOpenRequest] = useState<ConsultationRequest | null>(
    null,
  );

  const params = useMemo(
    () => ({
      page,
      status,
      ordering: "-created_at",
      ...(format !== "all" ? { format } : {}),
      ...(searchDebounced ? { search: searchDebounced } : {}),
    }),
    [page, status, format, searchDebounced],
  );

  const { data, isLoading, isError, isFetching, refetch } =
    useConsultations(params);
  // Counters for every tab on the updated backend; only "new" on the old one.
  const { data: stats } = useConsultationStats();

  const pageSize = data?.results?.length ?? 0;

  const statusOptions = STATUS_TABS.map((s) => ({
    key: s,
    label: CONSULTATION_STATUS_LABELS[s],
    count:
      (stats as Record<string, number | undefined> | undefined)?.[s] ||
      undefined,
  }));

  const formatOptions = (["all", "online", "offline"] as const).map((f) => ({
    key: f,
    label: f === "all" ? "Все форматы" : CONSULTATION_FORMAT_LABELS[f],
  }));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        subtitle="Анонимные заявки с лендинга. Назначайте специалиста и подтверждайте время."
        title="Заявки на консультацию"
      />

      <Toolbar>
        <SearchInput
          aria-label="Поиск по имени / телефону / ребёнку"
          className="lg:max-w-sm"
          placeholder="Поиск по имени / телефону / ребёнку"
          value={search}
          onClear={() => {
            setSearch("");
            setPage(1);
          }}
          onValueChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
        />
        <Segmented<ConsultationStatus>
          options={statusOptions}
          value={status}
          onChange={(s) => {
            setStatus(s);
            setPage(1);
          }}
        />
        <Segmented<ConsultationFormat | "all">
          className="lg:ml-auto"
          options={formatOptions}
          value={format}
          onChange={(f) => {
            setFormat(f);
            setPage(1);
          }}
        />
      </Toolbar>

      <Panel flush>
        <QueryState
          emptyIcon={<MessageSquareText size={22} />}
          emptyTitle={`Заявок в статусе «${CONSULTATION_STATUS_LABELS[status]}» нет.`}
          isEmpty={pageSize === 0}
          isError={isError}
          isLoading={isLoading}
          onRetry={() => refetch()}
        >
          <DataTable
            className={`hidden transition-opacity md:block ${isFetching ? "opacity-60" : ""}`}
            minWidth={880}
          >
            <thead>
              <tr>
                <Th>{t("consultations.client")}</Th>
                <Th>{t("consultations.phone")}</Th>
                <Th>{t("consultations.format")}</Th>
                <Th>{t("consultations.desiredTime")}</Th>
                <Th>{t("consultations.status")}</Th>
                <Th className="text-right">
                  <span className="sr-only">{t("consultations.actions")}</span>
                </Th>
              </tr>
            </thead>
            <tbody>
              {data?.results.map((r) => (
                <RequestRow key={r.id} request={r} onOpen={setOpenRequest} />
              ))}
            </tbody>
          </DataTable>

          <MobileList
            className={`transition-opacity md:hidden ${isFetching ? "opacity-60" : ""}`}
          >
            {data?.results.map((r) => (
              <RequestCard key={r.id} request={r} onOpen={setOpenRequest} />
            ))}
          </MobileList>
        </QueryState>
      </Panel>

      <Pager
        hasNext={Boolean(data?.next)}
        hasPrev={Boolean(data?.previous)}
        isFetching={isFetching}
        page={page}
        pageItems={pageSize}
        total={data?.count}
        onPageChange={setPage}
      />

      <ProcessConsultationModal
        isOpen={openRequest !== null}
        readOnly={!seesAll}
        request={openRequest}
        onClose={() => setOpenRequest(null)}
      />
    </div>
  );
}
