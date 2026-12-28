import type { ReactNode } from "react";

import { Spinner } from "@heroui/spinner";
import { AlertCircle, RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Dolphin } from "@/shared/ui/brand";
import { Btn, IconTile } from "@/shared/ui/kit";

interface QueryStateProps {
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  onRetry?: () => void;
  emptyTitle?: ReactNode;
  emptyText?: ReactNode;
  emptyAction?: ReactNode;
  /** Section icon in the corner of the dolphin picture. */
  emptyIcon?: ReactNode;
  children: ReactNode;
}

/**
 * Loading / error / empty / content switch. Previously most pages showed
 * "nothing found" when the request actually failed, which hid outages.
 */
export const QueryState = ({
  isLoading,
  isError,
  isEmpty,
  onRetry,
  emptyTitle,
  emptyText,
  emptyAction,
  emptyIcon,
  children,
}: QueryStateProps) => {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner color="primary" size="lg" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center gap-3 px-4 py-16 text-center">
        <IconTile size="lg" tone="rose">
          <AlertCircle size={22} />
        </IconTile>
        <div>
          <p className="font-semibold text-ink">{t("common.loadErrorTitle")}</p>
          <p className="mt-1 text-sm text-gray-500">
            {t("common.loadErrorText")}
          </p>
        </div>
        {onRetry && (
          <Btn
            size="sm"
            startContent={<RotateCcw size={14} />}
            tone="outline"
            onPress={onRetry}
          >
            {t("common.retry")}
          </Btn>
        )}
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="flex flex-col items-center gap-3 px-4 py-16 text-center">
        <div className="relative flex h-32 w-32 items-center justify-center rounded-[36px] bg-pastel-cyan">
          <Dolphin className="w-24" />
          {emptyIcon && (
            <span className="absolute -bottom-2 -right-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-deep-cyan shadow-pop">
              {emptyIcon}
            </span>
          )}
        </div>
        <div className="max-w-sm">
          <p className="text-lg font-bold text-ink">
            {emptyTitle ?? t("common.emptyTitle")}
          </p>
          {emptyText && (
            <p className="mt-1 text-sm text-gray-500">{emptyText}</p>
          )}
        </div>
        {emptyAction}
      </div>
    );
  }

  return <>{children}</>;
};
