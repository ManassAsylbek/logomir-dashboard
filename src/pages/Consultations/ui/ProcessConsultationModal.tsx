import type { TimeSlot } from "@/shared/api/timeSlots/types";

import { Textarea } from "@heroui/input";
import { Spinner } from "@heroui/spinner";
import { useEffect, useState } from "react";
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

import { Select, SelectItem } from "@/shared/ui/Select";
import {
  CONSULTATION_FORMAT_LABELS,
  CONSULTATION_STATUS_LABELS,
  ConsultationRequest,
} from "@/shared/api/consultations/types";
import { useUpdateConsultation } from "@/shared/services/consultations/useUpdateConsultation";
import { useSpecialists } from "@/shared/services/specialists/useSpecialists";
import { SlotModal } from "@/pages/Schedule/ui/SlotModal";
import { centerDay, centerTime } from "@/shared/lib/centerTime";
import {
  formatTimeRange,
  formatWeekdayDate,
  toDayValue,
} from "@/shared/lib/date";
import { displayPhone } from "@/shared/lib/phone";
import { FreeSlotPicker } from "@/shared/ui/FreeSlotPicker";
import { AppModal, Btn, StatusBadge } from "@/shared/ui/kit";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  request: ConsultationRequest | null;
  /** Speech therapist: sees requests assigned to them, changes nothing. */
  readOnly?: boolean;
}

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
  const [slot, setSlot] = useState<TimeSlot | null>(null);
  // Day for "add slot"; null — the dialog is closed.
  const [addDay, setAddDay] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [confirmReject, setConfirmReject] = useState(false);

  const update = useUpdateConsultation();

  const branchId = request?.branch ?? undefined;
  const { data: specialistsData, isLoading: specialistsLoading } =
    useSpecialists({
      page_size: 100,
      ...(branchId ? { branch: branchId } : {}),
    });

  useEffect(() => {
    if (!isOpen || !request) return;
    setSpecialistId(request.specialist ?? null);
    setSlot(null);
    setAddDay(null);
    setNote(request.note ?? "");
    setConfirmReject(false);
  }, [isOpen, request]);

  if (!request) return null;

  const specialists = (specialistsData?.results ?? []).map((sp) => ({
    id: sp.id,
    name:
      [sp.name, sp.last_name].filter(Boolean).join(" ").trim() || `#${sp.id}`,
  }));

  // The assigned one may work in another branch: still show who it is.
  if (
    request.specialist &&
    !specialistsLoading &&
    !specialists.some((sp) => sp.id === request.specialist)
  ) {
    specialists.push({
      id: request.specialist,
      name: request.specialist_name || `#${request.specialist}`,
    });
  }

  // Start from the day the client asked for, if it is still ahead.
  const desired = request.desired_datetime;
  const isDesiredAhead = Boolean(desired) && Date.parse(desired!) > Date.now();
  const desiredDay = isDesiredAhead ? toDayValue(desired!) : null;

  // Already booked: the note can be saved without choosing the time again.
  const isScheduled = request.status === "scheduled";
  const keepsTime =
    isScheduled &&
    Boolean(request.scheduled_datetime) &&
    specialistId === (request.specialist ?? null);
  const canSchedule = Boolean(specialistId) && (Boolean(slot) || keepsTime);

  const patch = (
    payload: Parameters<typeof update.mutate>[0],
    onSuccess?: () => void,
  ) => {
    update.mutate(payload, {
      onSuccess: () => {
        onSuccess?.();
      },
      // The slot is taken: the list is loaded again, choose anew.
      onError: (error) => {
        if (error?.response?.status === 409) setSlot(null);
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
    patch(
      {
        id: request.id,
        status: "scheduled",
        specialist: specialistId,
        // The server books this slot; 409 if somebody took it meanwhile.
        ...(slot
          ? { time_slot: slot.id, scheduled_datetime: slot.start_time }
          : {}),
        // Always sent, so an emptied note is actually cleared on the server.
        note,
      },
      () => {
        toast.success(slot ? "Клиент записан" : "Заявка сохранена");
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
          {isScheduled ? "Сохранить" : "Записать"}
        </Btn>
      </div>
    </div>
  );

  return (
    <>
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
                  {request.child_age != null
                    ? `, ${request.child_age} лет`
                    : ""}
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

          {/* Assign specialist */}
          <Select
            isDisabled={readOnly}
            isLoading={specialistsLoading}
            label={
              request.branch_name
                ? `Специалист (филиал «${request.branch_name}»)`
                : "Специалист"
            }
            labelPlacement="outside"
            placeholder="Выберите специалиста"
            selectedKeys={
              specialists.some((sp) => sp.id === specialistId)
                ? [String(specialistId)]
                : []
            }
            variant="bordered"
            onChange={(e) => {
              setSpecialistId(e.target.value ? Number(e.target.value) : null);
              // A slot belongs to its therapist.
              setSlot(null);
            }}
          >
            {specialists.map((sp) => (
              <SelectItem key={String(sp.id)}>{sp.name}</SelectItem>
            ))}
          </Select>

          {/* Confirmed time: only from the therapist's free slots */}
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="text-small text-foreground">
                Подтверждённое время
              </span>
              {(slot || request.scheduled_datetime) && (
                <span
                  aria-live="polite"
                  className={
                    slot
                      ? "text-xs font-medium text-brand-700 tabular-nums"
                      : "text-xs text-gray-500 tabular-nums"
                  }
                >
                  {slot
                    ? `${formatWeekdayDate(slot.start_time)}, ${formatTimeRange(slot.start_time, slot.end_time)}`
                    : `${isScheduled ? "Сейчас" : "Было выбрано"}: ${formatDateTime(request.scheduled_datetime)}`}
                </span>
              )}
            </div>
            {!readOnly &&
              (specialistId ? (
                <FreeSlotPicker
                  key={`${request.id}-${specialistId}`}
                  focusDay={
                    slot?.start_time ? toDayValue(slot.start_time) : null
                  }
                  initialDay={desiredDay}
                  selected={slot ? [slot] : []}
                  specialist={specialistId}
                  onAdd={setAddDay}
                  onToggle={(next) =>
                    setSlot((prev) => (prev?.id === next.id ? null : next))
                  }
                />
              ) : (
                <div className="rounded-xl bg-canvas px-4 py-3 text-sm text-gray-500">
                  Сначала выберите специалиста, и здесь появится его свободное
                  время.
                </div>
              ))}
            {readOnly && !request.scheduled_datetime && (
              <span className="text-sm text-gray-500">Ещё не назначено</span>
            )}
          </div>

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
      {specialistId && (
        <SlotModal
          defaultDay={addDay ?? centerDay()}
          defaultStart={
            desired && !isScheduled && addDay === desiredDay
              ? centerTime(desired)
              : undefined
          }
          isOpen={Boolean(addDay)}
          slot={null}
          specialist={specialistId}
          onClose={() => setAddDay(null)}
          onSaved={(_, saved) => setSlot(saved)}
        />
      )}
    </>
  );
}
