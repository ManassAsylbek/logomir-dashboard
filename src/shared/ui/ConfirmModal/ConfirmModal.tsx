import type { BtnTone, Tone } from "@/shared/ui/kit";

import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { useTranslation } from "react-i18next";

import { AppModal, Btn } from "@/shared/ui/kit";

type ConfirmType = "danger" | "warning" | "info" | "success";

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
  type?: ConfirmType;
}

/** Icon, tile tint and confirm-button tone per confirmation type. */
const LOOK: Record<
  ConfirmType,
  { icon: typeof AlertTriangle; tone: Tone; button: BtnTone }
> = {
  danger: { icon: AlertTriangle, tone: "rose", button: "danger" },
  warning: { icon: AlertTriangle, tone: "amber", button: "dark" },
  info: { icon: Info, tone: "sky", button: "dark" },
  success: { icon: CheckCircle2, tone: "brand", button: "brand" },
};

/** Yes/no dialog in the shared AppModal look. Props API is used app-wide. */
export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText,
  cancelText,
  isLoading = false,
  type = "danger",
}: ConfirmModalProps) {
  const { t } = useTranslation();
  const look = LOOK[type] ?? LOOK.danger;
  const Icon = look.icon;

  return (
    <AppModal
      footer={
        <>
          <Btn isDisabled={isLoading} tone="ghost" onPress={onClose}>
            {cancelText ?? t("common.cancel")}
          </Btn>
          <Btn isLoading={isLoading} tone={look.button} onPress={onConfirm}>
            {confirmText ?? t("common.confirm")}
          </Btn>
        </>
      }
      icon={<Icon size={20} />}
      iconTone={look.tone}
      isOpen={isOpen}
      size="md"
      title={title ?? t("common.confirmTitle")}
      onClose={onClose}
    >
      <p className="text-sm leading-relaxed text-gray-600">
        {message ?? t("common.confirmMessage")}
      </p>
    </AppModal>
  );
}
