import type { Payment, PaymentStatus } from "@/shared/api/payments/types";
import type { Tone } from "@/shared/ui/kit";

import { Check, ExternalLink, Receipt, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { getRouteStudentProfile } from "@/shared/const/router";
import { useDebouncedValue } from "@/shared/lib/useDebouncedValue";
import { usePayments } from "@/shared/services/payments/usePayments";
import { useUpdatePayment } from "@/shared/services/payments/useUpdatePayment";
import { formatDayTime } from "@/shared/lib/date";
import { ConfirmModal } from "@/shared/ui/ConfirmModal";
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
  openHref,
} from "@/shared/ui/kit";

type StatusFilter = "awaiting" | "success" | "failed" | "all";

const isAwaiting = (s?: PaymentStatus) =>
  s === "pending" || s === "pay_pending";

const matchesFilter = (p: Payment, f: StatusFilter) => {
  if (f === "all") return true;
  if (f === "awaiting") return isAwaiting(p.status);

  return p.status === f;
};

/** Status → tone (docs/DESIGN.md): paid → green, waiting → amber, failed → rose. */
const STATUS_TONE: Record<string, Tone> = {
  success: "green",
  failed: "rose",
  pending: "amber",
  pay_pending: "amber",
};

const formatAmount = (amount?: string) => {
  const n = Number(amount);

  return Number.isFinite(n) && amount
    ? `${Math.round(n).toLocaleString("ru-RU")} сом`
    : "—";
};

export default function PaymentRequestsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  /** A payment opens its student's profile (when the payment has a user). */
  const openStudent = (payment: Payment) => {
    if (!payment.user) return undefined;
    const href = getRouteStudentProfile(String(payment.user));

    return (e?: React.MouseEvent<HTMLElement>) =>
      openHref(e, href, () => navigate(href));
  };
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<StatusFilter>("awaiting");
  const [searchQuery, setSearchQuery] = useState("");
  const [pendingAction, setPendingAction] = useState<{
    payment: Payment;
    status: "success" | "failed";
  } | null>(null);

  // The backend filter is only applied for exact statuses; "awaiting" covers
  // two of them, so it is filtered on the client (see BACKEND_PROMPT.md).
  const apiStatus =
    filter === "success" || filter === "failed" ? filter : undefined;
  const searchDebounced = useDebouncedValue(searchQuery.trim());
  const { data, isLoading, isError, isFetching, refetch } = usePayments({
    page,
    status: apiStatus,
    // Updated backend filters these server-side; the old one ignores them
    // and the list below still filters locally.
    ...(filter === "awaiting" ? { status__in: "pending,pay_pending" } : {}),
    ...(searchDebounced ? { search: searchDebounced } : {}),
    ordering: "-created_at",
  });
  const { mutate: updatePayment, isPending } = useUpdatePayment();

  const payments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return (data?.results ?? []).filter((p) => {
      if (!matchesFilter(p, filter)) return false;
      if (!q) return true;

      return [
        p.user_name,
        p.user_phone,
        p.tariff_name,
        String(p.user ?? ""),
        String(p.id),
        p.amount,
      ]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(q));
    });
  }, [data, filter, searchQuery]);

  const statusLabel = (status?: string) => {
    switch (status) {
      case "success":
        return t("payments.paid");
      case "pending":
      case "pay_pending":
        return t("payments.pending");
      case "failed":
        return t("payments.notPaid");
      default:
        return t("payments.unknown");
    }
  };

  const handleConfirm = () => {
    if (!pendingAction) return;
    updatePayment(
      { id: pendingAction.payment.id, data: { status: pendingAction.status } },
      { onSuccess: () => setPendingAction(null) },
    );
  };

  /** Values shared by the table row (md+) and the phone card. */
  const toRow = (payment: Payment) => {
    const canDecide = isAwaiting(payment.status);

    return {
      payment,
      name:
        payment.user_name ||
        (payment.user ? `${t("payments.clientId")} #${payment.user}` : "—"),
      avatarName: payment.user_name || String(payment.user ?? "?"),
      details:
        [payment.user_phone, payment.tariff_name].filter(Boolean).join(" · ") ||
        `${t("payments.request")} #${payment.id}`,
      createdAt: formatDayTime(payment.created_at) || "—",
      amount: formatAmount(payment.amount),
      lessonType:
        payment.lesson_type === "online" ? (
          <StatusBadge tone="violet">{t("payments.online")}</StatusBadge>
        ) : payment.lesson_type === "offline" ? (
          <StatusBadge tone="orange">{t("payments.offline")}</StatusBadge>
        ) : (
          <span className="text-gray-400">—</span>
        ),
      receipt: payment.receipt ? (
        <a
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-medium text-brand-700 transition-colors hover:bg-brand-50"
          href={payment.receipt}
          rel="noopener noreferrer"
          target="_blank"
        >
          <Receipt size={14} />
          {t("payments.openReceipt")}
          <ExternalLink className="opacity-60" size={12} />
        </a>
      ) : (
        <span className="text-xs text-gray-400">{t("payments.noReceipt")}</span>
      ),
      statusBadge: (
        <StatusBadge tone={STATUS_TONE[payment.status ?? ""] ?? "gray"}>
          {statusLabel(payment.status)}
        </StatusBadge>
      ),
      actions: canDecide ? (
        <>
          <Btn
            isDisabled={isPending}
            size="sm"
            startContent={<Check size={14} />}
            tone="brand"
            onPress={() => setPendingAction({ payment, status: "success" })}
          >
            {t("payments.approve")}
          </Btn>
          <Btn
            isDisabled={isPending}
            size="sm"
            startContent={<X size={14} />}
            tone="danger"
            onPress={() => setPendingAction({ payment, status: "failed" })}
          >
            {t("payments.reject")}
          </Btn>
        </>
      ) : null,
    };
  };
  const rows = payments.map(toRow);

  const FILTERS: { key: StatusFilter; label: string }[] = [
    { key: "awaiting", label: t("payments.filterAwaiting") },
    { key: "success", label: t("payments.paid") },
    { key: "failed", label: t("payments.notPaid") },
    { key: "all", label: t("payments.filterAll") },
  ];

  return (
    <>
      <div className="flex flex-col gap-6">
        <PageHeader
          subtitle={t("payments.subtitle")}
          title={t("payments.title")}
        />

        <Toolbar>
          <SearchInput
            aria-label={t("payments.searchPlaceholder")}
            className="lg:max-w-sm"
            placeholder={t("payments.searchPlaceholder")}
            value={searchQuery}
            onClear={() => setSearchQuery("")}
            onValueChange={setSearchQuery}
          />
          <Segmented<StatusFilter>
            options={FILTERS}
            value={filter}
            onChange={(key) => {
              setFilter(key);
              setPage(1);
            }}
          />
        </Toolbar>

        <Panel flush>
          <QueryState
            emptyIcon={<Receipt size={22} />}
            emptyText={
              filter === "awaiting" ? t("payments.allProcessed") : undefined
            }
            emptyTitle={t("payments.notFound")}
            isEmpty={payments.length === 0}
            isError={isError}
            isLoading={isLoading}
            onRetry={() => refetch()}
          >
            <DataTable
              className={`hidden transition-opacity md:block max-[1440px]:[&_td]:px-3 max-[1440px]:[&_th]:px-3 ${isFetching ? "opacity-60" : ""}`}
              minWidth={760}
            >
              <thead>
                <tr>
                  <Th>{t("payments.client")}</Th>
                  <Th>{t("payments.createdAt")}</Th>
                  <Th className="text-right">{t("payments.amountShort")}</Th>
                  <Th className="hidden min-[1440px]:table-cell">
                    {t("payments.lessonType")}
                  </Th>
                  <Th>{t("payments.receipt")}</Th>
                  <Th>{t("payments.currentStatus")}</Th>
                  <Th className="text-right">{t("payments.actions")}</Th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <Row key={row.payment.id} onOpen={openStudent(row.payment)}>
                    <Td>
                      <div className="flex items-center gap-3">
                        <UserAvatar name={row.avatarName} size="sm" />
                        <div className="min-w-0">
                          <div className="truncate font-medium text-ink">
                            {row.name}
                          </div>
                          <div className="truncate text-xs text-gray-500">
                            {row.details}
                          </div>
                        </div>
                      </div>
                    </Td>
                    <Td className="whitespace-nowrap tabular-nums">
                      {row.createdAt}
                      {/* No room for its own column on a narrow screen. */}
                      <div className="mt-1 min-[1440px]:hidden">
                        {row.lessonType}
                      </div>
                    </Td>
                    <Td className="whitespace-nowrap text-right font-semibold text-ink tabular-nums">
                      {row.amount}
                    </Td>
                    <Td className="hidden min-[1440px]:table-cell">
                      {row.lessonType}
                    </Td>
                    <Td>{row.receipt}</Td>
                    <Td>{row.statusBadge}</Td>
                    <Td>
                      {row.actions ? (
                        <div className="flex justify-end gap-2">
                          {row.actions}
                        </div>
                      ) : (
                        <div className="text-right text-xs text-gray-400">
                          {t("payments.processed")}
                        </div>
                      )}
                    </Td>
                  </Row>
                ))}
              </tbody>
            </DataTable>

            <MobileList
              className={`transition-opacity md:hidden ${isFetching ? "opacity-60" : ""}`}
            >
              {rows.map((row) => (
                <MobileCard
                  key={row.payment.id}
                  actions={row.actions ?? undefined}
                  badge={row.statusBadge}
                  leading={<UserAvatar name={row.avatarName} size="md" />}
                  meta={[
                    {
                      label: t("payments.amountShort"),
                      value: (
                        <span className="font-semibold">{row.amount}</span>
                      ),
                    },
                    { label: t("payments.createdAt"), value: row.createdAt },
                    { label: t("payments.lessonType"), value: row.lessonType },
                    {
                      label: t("payments.receipt"),
                      value: <span className="-ml-2.5">{row.receipt}</span>,
                    },
                  ]}
                  subtitle={row.details}
                  title={row.name}
                  onPress={openStudent(row.payment)}
                />
              ))}
            </MobileList>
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

      <ConfirmModal
        cancelText={t("common.cancel")}
        confirmText={
          pendingAction?.status === "success"
            ? t("payments.approve")
            : t("payments.reject")
        }
        isLoading={isPending}
        isOpen={pendingAction !== null}
        message={
          pendingAction
            ? t(
                pendingAction.status === "success"
                  ? "payments.approveMessage"
                  : "payments.rejectMessage",
                {
                  amount: formatAmount(pendingAction.payment.amount),
                  client:
                    pendingAction.payment.user_name ||
                    `#${pendingAction.payment.user ?? pendingAction.payment.id}`,
                },
              )
            : ""
        }
        title={
          pendingAction?.status === "success"
            ? t("payments.approveTitle")
            : t("payments.rejectTitle")
        }
        type={pendingAction?.status === "success" ? "success" : "danger"}
        onClose={() => setPendingAction(null)}
        onConfirm={handleConfirm}
      />
    </>
  );
}
