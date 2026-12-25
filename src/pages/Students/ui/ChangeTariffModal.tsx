import type { UserTariff } from "@/shared/api/userTariffs/types";

import { Input } from "@heroui/input";
import { ArrowRight, Repeat } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { Select, SelectItem } from "@/shared/ui/Select";
import { buildTariffChange } from "@/pages/Students/lib/tariffChange";
import { useTariffs } from "@/shared/services/tariffs/useTariffs";
import { useUpdateUserTariff } from "@/shared/services/userTariffs/useUpdateUserTariff";
import { AppModal, Btn } from "@/shared/ui/kit";

const FIELD = { labelPlacement: "outside", variant: "bordered" } as const;

interface ChangeTariffModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: number;
  userTariff: UserTariff | null;
}

/** Another tariff for a student; the used lessons are kept. */
export function ChangeTariffModal({
  isOpen,
  onClose,
  userId,
  userTariff,
}: ChangeTariffModalProps) {
  const { t } = useTranslation();
  const { data: tariffs = [], isLoading } = useTariffs();
  const [tariffId, setTariffId] = useState<number | null>(null);
  const [total, setTotal] = useState("");
  const update = useUpdateUserTariff(userId);

  useEffect(() => {
    if (!isOpen) return;
    setTariffId(null);
    setTotal("");
  }, [isOpen, userTariff?.id]);

  if (!userTariff) return null;

  const used = Number(userTariff.lessons_used) || 0;
  const currentName =
    userTariff.tariff_name || `${t("students.tariff")} #${userTariff.tariff}`;
  const next = tariffs.find((tariff) => tariff.id === tariffId);
  const count = Number(total);
  const isTooFew = Boolean(next) && total !== "" && count < used;
  const isCountValid =
    total !== "" && Number.isInteger(count) && count >= 1 && !isTooFew;
  const change =
    next && isCountValid ? buildTariffChange(userTariff, next, count) : null;

  const pick = (id: number | null) => {
    const tariff = tariffs.find((item) => item.id === id);

    setTariffId(id);
    setTotal(
      !tariff
        ? ""
        : String(
            tariff.id === userTariff.tariff
              ? userTariff.lessons_total
              : tariff.lesson_count,
          ),
    );
  };

  const line = (label: string, name: string, lessons: number | null) => (
    <div className="min-w-0 flex-1">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="truncate text-sm font-semibold text-ink">{name}</div>
      <div className="text-xs text-gray-500 tabular-nums">
        {lessons !== null &&
          t("students.changeTariff.usedOf", { used, total: lessons })}
      </div>
    </div>
  );

  return (
    <AppModal
      footer={
        <>
          <Btn tone="ghost" onPress={onClose}>
            {t("common.cancel")}
          </Btn>
          <Btn
            isDisabled={!change}
            isLoading={update.isPending}
            tone="dark"
            onPress={() =>
              change &&
              update.mutate(
                { id: userTariff.id, ...change },
                { onSuccess: onClose },
              )
            }
          >
            {t("students.changeTariff.submit")}
          </Btn>
        </>
      }
      icon={<Repeat size={20} />}
      isOpen={isOpen}
      size="lg"
      subtitle={t("students.changeTariff.subtitle")}
      title={t("students.changeTariff.title")}
      onClose={onClose}
    >
      <div className="flex flex-col gap-6 pt-2">
        <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-[2fr_1fr]">
          <Select
            {...FIELD}
            isLoading={isLoading}
            label={t("students.changeTariff.newTariff")}
            placeholder={
              isLoading
                ? t("common.loading")
                : t("students.enrollModal.selectTariff")
            }
            selectedKeys={tariffId ? [String(tariffId)] : []}
            onChange={(e) =>
              pick(e.target.value ? Number(e.target.value) : null)
            }
          >
            {tariffs.map((tariff) => (
              <SelectItem key={String(tariff.id)}>
                {t("students.enrollModal.tariffOption", {
                  name: tariff.name,
                  lessons: tariff.lesson_count,
                  price: tariff.price,
                })}
              </SelectItem>
            ))}
          </Select>
          <Input
            {...FIELD}
            errorMessage={t("students.changeTariff.tooFew", { used })}
            isDisabled={!next}
            isInvalid={isTooFew}
            label={t("students.changeTariff.lessons")}
            min={Math.max(1, used)}
            placeholder="—"
            type="number"
            value={total}
            onValueChange={setTotal}
          />
        </div>

        <div className="flex items-center gap-3 rounded-xl bg-canvas px-4 py-3">
          {line(
            t("students.changeTariff.was"),
            currentName,
            userTariff.lessons_total,
          )}
          <ArrowRight className="shrink-0 text-gray-400" size={16} />
          {line(
            t("students.changeTariff.will"),
            next?.name ?? "—",
            next && total ? count : null,
          )}
        </div>
        <p className="text-xs text-gray-500">
          {t("students.changeTariff.moneyNote")}
        </p>
      </div>
    </AppModal>
  );
}
