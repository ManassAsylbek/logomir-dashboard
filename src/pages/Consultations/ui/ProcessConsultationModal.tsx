import { Textarea } from "@heroui/input";
import { Spinner } from "@heroui/spinner";
import { useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import {
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquareText,
  Phone,
  PhoneCall,
  XCircle,
} from "lucide-react";

import {
  CONSULTATION_FORMAT_TONE,
  CONSULTATION_STATUS_TONE,
} from "../lib/tones";

import {
  CONSULTATION_FORMAT_LABELS,
  CONSULTATION_STATUS_LABELS,
  ConsultationRequest,
} from "@/shared/api/consultations/types";
import { useUpdateConsultation } from "@/shared/services/consultations/useUpdateConsultation";
import { useSpecialists } from "@/shared/services/specialists/useSpecialists";
import { useTimeSlots } from "@/shared/services/timeSlots/useTimeSlots";
import { displayPhone } from "@/shared/lib/phone";
import { AppModal, Btn, SectionLabel, StatusBadge } from "@/shared/ui/kit";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  request: ConsultationRequest | null;
  /** Speech therapist: sees requests assigned to them, changes nothing. */
  readOnly?: boolean;
}

const datetimeLocalValue = (iso: string | null | undefined): string => {
  if (!iso) return "";
  const d = new Date(iso);

  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}`
  );
};

const toIsoWithOffset = (local: string): string => {
  if (!local) return "";
  const d = new Date(local);

  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  const tz = -d.getTimezoneOffset();
  const sign = tz >= 0 ? "+" : "-";
  const hh = pad(Math.floor(Math.abs(tz) / 60));
  const mm = pad(Math.abs(tz) % 60);

  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}:00${sign}${hh}:${mm}`
  );
};

/** Native controls styled like HeroUI bordered inputs (native = best on phones). */
const NATIVE_FIELD =
  "w-full h-11 rounded-xl border-2 border-black/10 bg-white px-3 text-sm text-ink transition-colors hover:border-black/20 focus:border-brand-500 focus:outline-none disabled:bg-gray-50";

const formatDateTime = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleString("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

export default function ProcessConsultationModal({
  isOpen,
  onClose,
  request,
  readOnly = false,
}: Props) {
  const [specialistId, setSpecialistId] = useState<number | null>(null);
  const [scheduledLocal, setScheduledLocal] = useState("");
  const [note, setNote] = useState("");
  const [confirmReject, setConfirmReject] = useState(false);

  const update = useUpdateConsultation();

  const branchId = request?.branch ?? undefined;
  const { data: specialistsData } = useSpecialists(
    branchId ? { branch: branchId } : {},
  );
  const nowIso = useMemo(() => new Date().toISOString(), [isOpen]);
  const { data: slotsData } = useTimeSlots(
    {
      specialist: specialistId ?? undefined,
      is_booked: false,
      start_time__gte: nowIso,
    },
    Boolean(specialistId) && isOpen,
  );

  useEffect(() => {
    if (!isOpen || !request) return;
    setSpecialistId(request.specialist ?? null);
    setScheduledLocal(datetimeLocalValue(request.scheduled_datetime));
    setNote(request.note ?? "");
    setConfirmReject(false);
  }, [isOpen, request]);

  if (!request) return null;

  const canSchedule = Boolean(specialistId) && Boolean(scheduledLocal);

  const patch = (
    payload: Parameters<typeof update.mutate>[0],
    onSuccess?: () => void,
  ) => {
    update.mutate(payload, {
      onSuccess: () => {
        onSuccess?.();
      },
    });
  };

  const handleContacted = () => {
    patch({ id: request.id, status: "contacted", note }, () => {
      toast.success("Отмечено: связались с клиентом");
      onClose();
    });
  };

  const handleScheduled = () => {
    if (!canSchedule || !specialistId) return;
    // If the time matches one of the suggested free slots, also send its id:
    // the updated backend books that slot (409 if it was taken meanwhile);
    // the old one ignores the field and keeps the free-form datetime.
    const pickedSlot = (slotsData?.results ?? []).find(
      (slot) => datetimeLocalValue(slot.start_time) === scheduledLocal,
    );

    patch(
      {
        id: request.id,
        status: "scheduled",
        specialist: specialistId,
        scheduled_datetime: toIsoWithOffset(scheduledLocal),
        ...(pickedSlot ? { time_slot: pickedSlot.id } : {}),
        // Always sent, so an emptied note is actually cleared on the server.
        note,
      },
      () => {
        toast.success("Клиент записан");
        onClose();
      },
    );
  };

  const handleReject = () => {
    // Two-step: the first click arms the button, the second one rejects.
    if (!confirmReject) {
      setConfirmReject(true);

      return;
    }
    patch({ id: request.id, status: "rejected", note }, () => {
      toast.success("Заявка отклонена");
      onClose();
    });
  };

  const footer = readOnly ? (
    <Btn tone="ghost" onPress={onClose}>
      Закрыть
    </Btn>
  ) : (
    <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
      <Btn
        isDisabled={update.isPending}
        startContent={<Phone size={14} />}
        tone="outline"
        onPress={handleContacted}
      >
        Связались
      </Btn>
      <div className="flex flex-col-reverse gap-2 sm:flex-row">
        <Btn
          className={
            confirmReject
              ? "border-rose-600 bg-rose-600 text-white data-[hover=true]:bg-rose-700"
              : undefined
          }
          isDisabled={update.isPending}
          startContent={<XCircle size={14} />}
          tone="danger"
          onPress={handleReject}
        >
          {confirmReject ? "Точно отказать?" : "Отказ"}
        </Btn>
        <Btn
          className="px-6"
          isDisabled={!canSchedule || update.isPending}
          startContent={<CheckCircle2 size={14} />}
          tone="brand"
          onPress={handleScheduled}
        >
          Записать
        </Btn>
      </div>
    </div>
  );

  return (
    <AppModal
      footer={footer}
      icon={<PhoneCall size={20} />}
      iconTone={CONSULTATION_STATUS_TONE[request.status] ?? "brand"}
      isOpen={isOpen}
      size="2xl"
      subtitle={
        <a
          className="inline-flex items-center gap-1.5 tabular-nums transition-colors hover:text-brand-700"
          href={`tel:${request.phone}`}
        >
          <Phone size={13} />
          {displayPhone(request.phone)}
        </a>
      }
      title={request.full_name}
      onClose={onClose}
    >
      <div className="flex flex-col gap-5">
        {/* Request facts */}
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            tone={CONSULTATION_STATUS_TONE[request.status] ?? "gray"}
          >
            {request.status_display ??
              CONSULTATION_STATUS_LABELS[request.status]}
          </StatusBadge>
          <StatusBadge
            tone={CONSULTATION_FORMAT_TONE[request.format] ?? "gray"}
          >
            {request.format_display ??
              CONSULTATION_FORMAT_LABELS[request.format]}
          </StatusBadge>
          {request.branch_name && (
            <StatusBadge dot={false} tone="gray">
              <MapPin size={12} />
              {request.branch_name}
            </StatusBadge>
          )}
          <span className="inline-flex items-center gap-1.5 text-xs text-gray-500 tabular-nums">
            <Clock size={12} />
            Желаемое: {formatDateTime(request.desired_datetime)}
          </span>
        </div>

        {/* Child info / message */}
        {(request.child_name || request.child_age || request.message) && (
          <div className="flex flex-col gap-1.5 rounded-2xl bg-gray-50 p-4 text-sm text-gray-700">
            {(request.child_name || request.child_age) && (
              <div>
                <span className="text-gray-500">Ребёнок: </span>
                {request.child_name ?? "—"}
                {request.child_age != null ? `, ${request.child_age} лет` : ""}
              </div>
            )}
            {request.message && (
              <div className="flex items-start gap-2">
                <MessageSquareText
                  className="mt-0.5 shrink-0 text-gray-400"
                  size={14}
                />
                <span>
                  <span className="text-gray-500">Комментарий: </span>«
                  {request.message}»
                </span>
              </div>
            )}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          {/* Assign specialist */}
          <div className="flex flex-col gap-1.5">
            <label
              className="text-sm font-medium text-gray-700"
              htmlFor="consultation-specialist"
            >
              Специалист{" "}
              {request.branch_name && (
                <span className="text-xs font-normal text-gray-400">
                  (филиал «{request.branch_name}»)
                </span>
              )}
            </label>
            <select
              className={NATIVE_FIELD}
              disabled={readOnly}
              id="consultation-specialist"
              value={specialistId ?? ""}
              onChange={(e) => {
                setSpecialistId(e.target.value ? Number(e.target.value) : null);
              }}
            >
              <option value="">— Выберите специалиста —</option>
              {specialistsData?.results?.map((sp) => (
                <option key={sp.id} value={sp.id}>
                  {[sp.name, sp.last_name].filter(Boolean).join(" ") ||
                    `#${sp.id}`}
                </option>
              ))}
            </select>
          </div>

          {/* Scheduled datetime */}
          <div className="flex flex-col gap-1.5">
            <label
              className="text-sm font-medium text-gray-700"
              htmlFor="consultation-datetime"
            >
              Подтверждённое время
            </label>
            <input
              className={NATIVE_FIELD}
              disabled={readOnly}
              id="consultation-datetime"
              type="datetime-local"
              value={scheduledLocal}
              onChange={(e) => setScheduledLocal(e.target.value)}
            />
          </div>
        </div>

        {!readOnly && specialistId && (slotsData?.results?.length ?? 0) > 0 && (
          <div className="flex flex-col gap-2">
            <SectionLabel>Свободные слоты у специалиста:</SectionLabel>
            <div className="flex flex-wrap gap-1.5">
              {(slotsData?.results ?? []).slice(0, 8).map((slot) => {
                const value = datetimeLocalValue(slot.start_time);
                const active = Boolean(value) && value === scheduledLocal;

                return (
                  <button
                    key={slot.id}
                    aria-pressed={active}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium tabular-nums transition-colors ${
                      active
                        ? "border-brand-500 bg-brand-50 text-brand-700"
                        : "border-black/10 bg-white text-gray-700 hover:border-black/20"
                    }`}
                    type="button"
                    onClick={() => setScheduledLocal(value)}
                  >
                    {slot.start_time
                      ? new Date(slot.start_time).toLocaleString("ru-RU", {
                          day: "2-digit",
                          month: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "—"}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Note */}
        <Textarea
          classNames={{
            label: "text-sm font-medium text-gray-700",
            inputWrapper:
              "bg-white border-black/10 data-[hover=true]:border-black/20 group-data-[focus=true]:border-brand-500",
          }}
          isReadOnly={readOnly}
          label="Заметка"
          labelPlacement="outside"
          minRows={2}
          placeholder="Комментарий сотрудника — что обсудили, договорённости и т.д."
          value={note}
          variant="bordered"
          onValueChange={setNote}
        />

        {/* Processed by hint + saving state */}
        {(request.processed_by_name || update.isPending) && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-400">
            {request.processed_by_name && (
              <span>
                Обработал: {request.processed_by_name}
                {request.processed_at
                  ? ` · ${formatDateTime(request.processed_at)}`
                  : ""}
              </span>
            )}
            {update.isPending && (
              <span className="flex items-center gap-2 text-sm text-gray-500">
                <Spinner color="primary" size="sm" />
                Сохраняем…
              </span>
            )}
          </div>
        )}
      </div>
    </AppModal>
  );
}
