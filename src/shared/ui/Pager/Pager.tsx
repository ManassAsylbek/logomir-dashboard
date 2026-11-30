import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Btn } from "@/shared/ui/kit";

interface PagerProps {
  page: number;
  onPageChange: (page: number) => void;
  /** DRF `next` / `previous` — the reliable way to know if there are more pages. */
  hasNext: boolean;
  hasPrev?: boolean;
  /** Total items (DRF `count`). */
  total?: number;
  /** Items on the current page — used to estimate total pages. */
  pageItems?: number;
  isFetching?: boolean;
}

/**
 * Prev / next pager driven by DRF pagination. Page count is estimated from
 * the size of the first full page, so it doesn't depend on a hardcoded
 * PAGE_SIZE that silently drifts from the backend setting.
 */
export const Pager = ({
  page,
  onPageChange,
  hasNext,
  hasPrev = page > 1,
  total,
  pageItems,
  isFetching,
}: PagerProps) => {
  const { t } = useTranslation();

  if (!hasNext && !hasPrev) return null;

  const pageSize = hasNext && pageItems ? pageItems : undefined;
  const totalPages =
    total && pageSize ? Math.max(page, Math.ceil(total / pageSize)) : undefined;

  return (
    <div className="flex items-center justify-between gap-3 pt-2">
      <span className="text-sm text-gray-500">
        {totalPages
          ? t("common.pageOf", { page, total: totalPages })
          : t("common.page", { page })}
        {typeof total === "number" && (
          <span className="text-gray-400">
            {" "}
            · {t("common.totalItems", { count: total })}
          </span>
        )}
      </span>
      <div className="flex gap-2">
        <Btn
          isDisabled={!hasPrev || isFetching}
          size="sm"
          startContent={<ChevronLeft size={16} />}
          tone="outline"
          onPress={() => onPageChange(page - 1)}
        >
          {t("common.prev")}
        </Btn>
        <Btn
          endContent={<ChevronRight size={16} />}
          isDisabled={!hasNext || isFetching}
          size="sm"
          tone="outline"
          onPress={() => onPageChange(page + 1)}
        >
          {t("common.next")}
        </Btn>
      </div>
    </div>
  );
};
