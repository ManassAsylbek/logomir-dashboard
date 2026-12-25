import type {
  PaymentsAnalytics,
  TransactionStatus,
} from "@/shared/api/analytics/types";

import { cn } from "@heroui/theme";
import { Banknote, BarChart2, CreditCard, DollarSign } from "lucide-react";
import { useTranslation } from "react-i18next";

import { formatRu, monthLabel } from "@/pages/Main/lib/format";
import {
  AppModal,
  Btn,
  DataTable,
  Panel,
  StatCard,
  StatusBadge,
  Td,
  Th,
  TR,
  type Tone,
} from "@/shared/ui/kit";
import { QueryState } from "@/shared/ui/QueryState";
import { UserAvatar } from "@/shared/ui/UserAvatar";

const STATUS_TONE: Record<TransactionStatus, Tone> = {
  paid: "green",
  pending: "amber",
  failed: "rose",
};

interface RevenueModalProps {
  open: boolean;
  onClose: () => void;
  payments?: PaymentsAnalytics;
}

/** "Details" of the revenue card: totals, monthly bars, recent transactions. */
export function RevenueModal({ open, onClose, payments }: RevenueModalProps) {
  const { t } = useTranslation();
  const monthly = payments?.monthly ?? [];
  const totals = payments?.totals;
  const transactions = payments?.recent_transactions ?? [];
  const maxSom = Math.max(...monthly.map((d) => d.som), 1);

  const statusLabel = (status: TransactionStatus) =>
    status === "paid"
      ? t("dashboard.revenueModal.paid")
      : status === "pending"
        ? t("dashboard.revenueModal.pending")
        : t("dashboard.revenueModal.failed");

  return (
    <AppModal
      footer={
        <Btn tone="ghost" onPress={onClose}>
          {t("dashboard.revenueModal.close")}
        </Btn>
      }
      icon={<Banknote size={20} />}
      isOpen={open}
      size="4xl"
      subtitle={t("dashboard.revenueModal.subtitle")}
      title={t("dashboard.revenueModal.title")}
      onClose={onClose}
    >
      <div className="flex flex-col gap-5">
        {/* Summary KPI row */}
        <div className="grid grid-cols-1 gap-3 xs:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<Banknote size={16} />}
            label={t("dashboard.revenueModal.totalSom")}
            tone="brand"
            value={formatRu(totals?.total_som ?? 0)}
          />
          <StatCard
            icon={<DollarSign size={16} />}
            label={t("dashboard.revenueModal.totalUsd")}
            tone="sky"
            value={`$${formatRu(totals?.total_usd ?? 0)}`}
          />
          <StatCard
            icon={<CreditCard size={16} />}
            label={t("dashboard.revenueModal.transactions")}
            tone="violet"
            value={formatRu(totals?.transactions_count ?? 0)}
          />
          <StatCard
            icon={<BarChart2 size={16} />}
            label={t("dashboard.revenueModal.avgPayment")}
            tone="amber"
            value={`${formatRu(totals?.avg_payment_som ?? 0)} с`}
          />
        </div>

        {/* Monthly bar chart */}
        <Panel title={t("dashboard.revenueModal.monthlyChart")}>
          <div className="flex h-40 items-end gap-1.5 sm:gap-2">
            {monthly.map((d, i) => {
              const isLast = i === monthly.length - 1;

              return (
                <div
                  key={d.month}
                  className="group relative flex h-full flex-1 items-end"
                >
                  <div
                    className={cn(
                      "w-full rounded-t-md transition-colors",
                      isLast
                        ? "bg-brand-500"
                        : "bg-pastel-sky/60 group-hover:bg-pastel-sky",
                    )}
                    style={{
                      height: `${Math.max((d.som / maxSom) * 88, 3)}%`,
                    }}
                  />
                  <div className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-1.5 py-0.5 text-[11px] text-white opacity-0 shadow-pop transition-opacity group-hover:opacity-100">
                    {(d.som / 1000).toFixed(0)}k сом
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex gap-1.5 sm:gap-2">
            {monthly.map((d) => (
              <div
                key={d.month}
                className="flex-1 text-center text-[11px] text-gray-400"
              >
                {monthLabel(d.month)}
              </div>
            ))}
          </div>
        </Panel>

        {/* Transactions table */}
        <Panel
          flush
          subtitle={`${transactions.length} ${t("dashboard.revenueModal.records")}`}
          title={t("dashboard.revenueModal.recentTx")}
        >
          <QueryState
            isEmpty={transactions.length === 0}
            isError={false}
            isLoading={false}
          >
            <DataTable minWidth={480}>
              <thead>
                <tr>
                  <Th>{t("dashboard.revenueModal.client")}</Th>
                  <Th className="text-right">
                    {t("dashboard.revenueModal.amount")}
                  </Th>
                  <Th className="text-right">
                    {t("dashboard.revenueModal.status")}
                  </Th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id} className={TR}>
                    <Td>
                      <div className="flex min-w-0 items-center gap-3">
                        <UserAvatar name={tx.student_name ?? "?"} size="sm" />
                        <div className="min-w-0">
                          <div className="truncate font-medium text-ink">
                            {tx.student_name ?? "—"}
                          </div>
                          <div className="truncate text-xs text-gray-500">
                            {tx.id} · {tx.date}
                          </div>
                        </div>
                      </div>
                    </Td>
                    <Td className="whitespace-nowrap text-right">
                      <div className="font-semibold text-ink tabular-nums">
                        {formatRu(tx.amount_som)} сом
                      </div>
                      <div className="text-xs text-gray-500 tabular-nums">
                        ${tx.amount_usd}
                      </div>
                    </Td>
                    <Td className="text-right">
                      <StatusBadge tone={STATUS_TONE[tx.status] ?? "gray"}>
                        {statusLabel(tx.status)}
                      </StatusBadge>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          </QueryState>
        </Panel>
      </div>
    </AppModal>
  );
}
