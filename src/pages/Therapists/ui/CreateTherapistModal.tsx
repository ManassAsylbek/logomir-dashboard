import type { Specialist } from "@/shared/api/specialists/types";

import { Input, Textarea } from "@heroui/input";
import { UserPen, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";

import {
  PHONE_COUNTRY_CODE,
  isValidPhone,
  normalizePhone,
} from "@/shared/lib/phone";
import { useCreateSpecialist } from "@/shared/services/specialists/useCreateSpecialist";
import { useUpdateSpecialist } from "@/shared/services/specialists/useUpdateSpecialist";
import { AppModal, Btn } from "@/shared/ui/kit";

interface CreateTherapistModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Pass a specialist to edit it; omit to create a new one. */
  specialist?: Specialist | null;
}

const EMPTY_FORM = {
  name: "",
  last_name: "",
  phone_number: PHONE_COUNTRY_CODE,
  description: "",
  raiting: 0,
};

export default function CreateTherapistModal({
  isOpen,
  onClose,
  specialist,
}: CreateTherapistModalProps) {
  const { t } = useTranslation();
  const isEdit = Boolean(specialist);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const { mutate: createSpecialist, isPending: isCreating } =
    useCreateSpecialist();
  const { mutate: updateSpecialist, isPending: isUpdating } =
    useUpdateSpecialist();
  const isPending = isCreating || isUpdating;

  // Fresh form on every open: prefilled for edit, empty for create.
  useEffect(() => {
    if (!isOpen) return;
    setFormData(
      specialist
        ? {
            name: specialist.name ?? "",
            last_name: specialist.last_name ?? "",
            phone_number: normalizePhone(specialist.phone_number ?? ""),
            description: specialist.description ?? "",
            raiting: specialist.raiting ?? 0,
          }
        : EMPTY_FORM,
    );
  }, [isOpen, specialist]);

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      toast.error(t("therapists.createModal.nameRequired"));

      return;
    }
    if (!isValidPhone(formData.phone_number)) {
      toast.error(t("therapists.createModal.phoneInvalid"));

      return;
    }

    if (specialist) {
      updateSpecialist(
        { id: specialist.id, data: formData },
        { onSuccess: onClose },
      );
    } else {
      createSpecialist(formData, { onSuccess: onClose });
    }
  };

  return (
    <AppModal
      footer={
        <>
          <Btn tone="ghost" onPress={onClose}>
            {t("common.cancel")}
          </Btn>
          <Btn isLoading={isPending} tone="dark" onPress={handleSubmit}>
            {isEdit ? t("common.save") : t("therapists.createModal.submit")}
          </Btn>
        </>
      }
      icon={isEdit ? <UserPen size={20} /> : <UserPlus size={20} />}
      isOpen={isOpen}
      size="2xl"
      subtitle={t("therapists.createModal.subtitle")}
      title={
        isEdit
          ? t("therapists.createModal.editTitle")
          : t("therapists.createModal.title")
      }
      onClose={onClose}
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Input
          label={t("therapists.createModal.firstName")}
          labelPlacement="outside"
          placeholder={t("therapists.createModal.firstName")}
          value={formData.name}
          variant="bordered"
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        />
        <Input
          label={t("therapists.createModal.lastName")}
          labelPlacement="outside"
          placeholder={t("therapists.createModal.lastName")}
          value={formData.last_name}
          variant="bordered"
          onChange={(e) =>
            setFormData({ ...formData, last_name: e.target.value })
          }
        />
        <Input
          inputMode="tel"
          label={t("therapists.phone")}
          labelPlacement="outside"
          placeholder="+996 700 000 000"
          type="tel"
          value={formData.phone_number}
          variant="bordered"
          onChange={(e) =>
            setFormData({
              ...formData,
              phone_number: normalizePhone(e.target.value),
            })
          }
        />
        <Input
          label={t("therapists.rating")}
          labelPlacement="outside"
          placeholder="0"
          type="number"
          value={formData.raiting.toString()}
          variant="bordered"
          onChange={(e) =>
            setFormData({
              ...formData,
              raiting: parseInt(e.target.value) || 0,
            })
          }
        />
        <Textarea
          className="md:col-span-2"
          label={t("therapists.description")}
          labelPlacement="outside"
          minRows={3}
          placeholder={t("therapists.description")}
          value={formData.description}
          variant="bordered"
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
        />
      </div>
    </AppModal>
  );
}
