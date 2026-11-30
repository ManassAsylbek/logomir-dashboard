import { useEffect, useId, useState } from "react";
import { cn } from "@heroui/theme";
import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import { useTranslation } from "react-i18next";

import { LandingModal, ModalHeader, btn } from "./landingUi";

export interface BookingPreset {
  tariffLabel: string;
  planLabel: string;
  price: string;
}

export const TARIFF_PLANS = ["Trial", "Single", "Week", "Month"] as const;

export type TariffPlan = (typeof TARIFF_PLANS)[number];

interface TariffModalProps {
  isOpen: boolean;
  /** 1-based index of the tariff (matches format1..format4 i18n keys) */
  tariffNumber: number | null;
  onClose: () => void;
  onBook: (preset: BookingPreset) => void;
}

export function TariffModal({
  isOpen,
  tariffNumber,
  onClose,
  onBook,
}: TariffModalProps) {
  const { t } = useTranslation();
  const titleId = useId();
  const [plan, setPlan] = useState<TariffPlan>("Single");

  // Reset to the default plan whenever another tariff is opened
  useEffect(() => {
    if (isOpen) setPlan("Single");
  }, [isOpen, tariffNumber]);

  // Esc, scroll lock and focus handling live in LandingModal.
  const open = isOpen && Boolean(tariffNumber);
  const base = `landing.formats.format${tariffNumber}`;
  const label = t(`${base}Label`);
  const price = t(`${base}Price${plan}`);
  const planLabel = t(`landing.formats.plan${plan}Label`);

  return (
    <LandingModal isOpen={open} labelledBy={titleId} onClose={onClose}>
      <ModalHeader
        className="mb-5"
        id={titleId}
        subtitle={t(`${base}Desc`)}
        title={label}
      />

      <div className="-mt-1 mb-6 flex flex-wrap items-center gap-2 text-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 font-medium text-gray-600">
          <Clock aria-hidden="true" size={14} />
          {t(`${base}Time`)}
        </span>
        <span className="rounded-full bg-[#CFF2E8] px-3 py-1 font-medium text-[#127546]">
          {t(`landing.formats.plan${plan}Note`)}
        </span>
      </div>

      {/* Plan switcher */}
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
        {t("landing.formats.planSwitchTitle")}
      </p>
      <div
        aria-label={t("landing.formats.planSwitchTitle")}
        className="grid grid-cols-2 gap-1 rounded-2xl bg-gray-100 p-1 sm:grid-cols-4"
        role="tablist"
      >
        {TARIFF_PLANS.map((p) => {
          const selected = plan === p;

          return (
            <button
              key={p}
              aria-selected={selected}
              className={cn(
                "h-10 rounded-xl px-2 text-sm font-semibold transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-[#15803d]",
                selected
                  ? "bg-white text-[#15803d] shadow-sm ring-1 ring-black/5"
                  : "text-gray-600 hover:bg-white/60 hover:text-ink",
              )}
              role="tab"
              type="button"
              onClick={() => setPlan(p)}
            >
              {t(`landing.formats.plan${p}Label`)}
            </button>
          );
        })}
      </div>

      {/* Price */}
      <div className="mt-5 flex flex-col gap-4 rounded-2xl bg-[#FFFDF8] p-5 ring-1 ring-black/5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1.5 text-sm text-gray-500">{planLabel}</p>
          <motion.p
            key={price}
            animate={{ opacity: 1, y: 0 }}
            aria-live="polite"
            className="whitespace-nowrap text-3xl font-bold leading-none tracking-tight text-[#15803d] tabular-nums md:text-4xl"
            initial={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.18 }}
          >
            {price}
          </motion.p>
        </div>
        <button
          className={btn("primary", "md", "w-full shrink-0 sm:w-auto")}
          type="button"
          onClick={() => onBook({ tariffLabel: label, planLabel, price })}
        >
          {t("landing.formats.modalBookBtn")}
        </button>
      </div>
    </LandingModal>
  );
}
