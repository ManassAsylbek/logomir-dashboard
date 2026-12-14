import type { ReactNode } from "react";

import { ShieldOff } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useAccess } from "@/shared/services/user/useAccess";
import { IconTile, Panel } from "@/shared/ui/kit";

/** "This section is for the administrator" — instead of a page of 403s. */
export const NoAccess = ({ text }: { text?: ReactNode }) => {
  const { t } = useTranslation();

  return (
    <Panel>
      <div className="flex flex-col items-center gap-3 py-12 text-center">
        <IconTile tone="gray">
          <ShieldOff size={20} />
        </IconTile>
        <p className="font-semibold text-ink">{t("access.title")}</p>
        <p className="max-w-sm text-sm text-gray-500">
          {text ?? t("access.text")}
        </p>
      </div>
    </Panel>
  );
};

/**
 * Renders the page only for staff who see the whole centre (admin, manager).
 * A speech therapist opening the URL directly gets a calm stub.
 */
export const SeesAllOnly = ({ children }: { children: ReactNode }) => {
  const { seesAll } = useAccess();

  return seesAll ? <>{children}</> : <NoAccess />;
};
