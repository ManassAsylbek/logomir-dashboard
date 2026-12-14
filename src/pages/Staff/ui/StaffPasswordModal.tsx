import type { StaffMember } from "@/shared/api/staff";

import { Input } from "@heroui/input";
import { Eye, EyeOff, KeyRound, Shuffle } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";

import { staffError, staffName } from "./staffView";

import { useSetStaffPassword } from "@/shared/services/staff/useStaff";
import { AppModal, Btn } from "@/shared/ui/kit";

/** No look-alike characters (0/O, 1/l/I) — the admin dictates it by phone. */
const ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const generatePassword = (length = 10) => {
  const bytes = new Uint32Array(length);

  crypto.getRandomValues(bytes);

  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
};

interface StaffPasswordModalProps {
  member: StaffMember | null;
  onClose: () => void;
}

export default function StaffPasswordModal({
  member,
  onClose,
}: StaffPasswordModalProps) {
  const { t } = useTranslation();
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const setStaffPassword = useSetStaffPassword();

  useEffect(() => {
    if (!member) return;
    setPassword("");
    setShow(false);
    setError(null);
  }, [member]);

  const handleSubmit = () => {
    if (!member) return;
    if (password.length < 6) {
      setError(t("staff.form.passwordShort"));

      return;
    }
    setStaffPassword.mutate(
      { id: member.id, password },
      {
        onSuccess: () => {
          toast.success(t("staff.toast.passwordSet"));
          onClose();
        },
        onError: (e) => {
          const { field, message } = staffError(e, t);

          if (field === "password") setError(message);
          else toast.error(message);
        },
      },
    );
  };

  return (
    <AppModal
      footer={
        <>
          <Btn tone="ghost" onPress={onClose}>
            {t("common.cancel")}
          </Btn>
          <Btn
            isLoading={setStaffPassword.isPending}
            tone="dark"
            onPress={handleSubmit}
          >
            {t("staff.password.submit")}
          </Btn>
        </>
      }
      icon={<KeyRound size={20} />}
      iconTone="amber"
      isOpen={Boolean(member)}
      subtitle={member ? staffName(member) : undefined}
      title={t("staff.password.title")}
      onClose={onClose}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-end gap-2">
          <Input
            autoComplete="new-password"
            className="flex-1"
            endContent={
              <button
                aria-label={
                  show
                    ? t("staff.form.hidePassword")
                    : t("staff.form.showPassword")
                }
                className="text-gray-400 transition-colors hover:text-ink"
                type="button"
                onClick={() => setShow((v) => !v)}
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            }
            errorMessage={error}
            isInvalid={Boolean(error)}
            label={t("staff.password.label")}
            labelPlacement="outside"
            placeholder={t("staff.form.passwordPlaceholder")}
            type={show ? "text" : "password"}
            value={password}
            variant="bordered"
            onValueChange={(v) => {
              setPassword(v);
              setError(null);
            }}
          />
          <Btn
            className={error ? "mb-6" : undefined}
            startContent={<Shuffle size={16} />}
            tone="outline"
            onPress={() => {
              setPassword(generatePassword());
              setShow(true);
              setError(null);
            }}
          >
            {t("staff.password.generate")}
          </Btn>
        </div>
        <p className="rounded-xl bg-gray-50 px-3 py-2.5 text-xs leading-relaxed text-gray-600">
          {t("staff.password.sessionsNote")}
        </p>
      </div>
    </AppModal>
  );
}
