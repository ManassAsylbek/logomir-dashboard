import { BookOpenCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";

import {
  StudentPicker,
  type PickedStudent,
  type StudentProgress,
} from "./StudentPicker";

import { getGivenUsers, getProgress } from "@/pages/Games/lib/homework";
import { Game, GameUser } from "@/shared/api/games/types";
import { formatDate } from "@/shared/lib/date";
import {
  getAssignError,
  useAssignGame,
} from "@/shared/services/games/useAssignGame";
import { useGame } from "@/shared/services/games/useGame";
import { AppModal, Btn, StatusBadge } from "@/shared/ui/kit";
import { QueryState } from "@/shared/ui/QueryState";

interface AssignGameModalProps {
  game: Game | null;
  isOpen: boolean;
  onClose: () => void;
}

const toPicked = (user: GameUser): PickedStudent => ({
  id: user.id,
  name: user.full_name || user.username,
});

/** «Задать на дом»: who has the game. Saving replaces the whole list. */
export const AssignGameModal = ({
  game,
  isOpen,
  onClose,
}: AssignGameModalProps) => {
  const { t } = useTranslation();
  // null — nothing changed yet, the list is what the server says.
  const [picked, setPicked] = useState<PickedStudent[] | null>(null);
  const { data, isFetching, isError, refetch } = useGame(
    isOpen ? game?.id : undefined,
  );
  const { mutate: assign, isPending } = useAssignGame();

  useEffect(() => {
    if (!isOpen) setPicked(null);
  }, [isOpen]);

  // Without this list saving could take the game away from someone.
  const users = getGivenUsers(data);
  const given = users?.map(toPicked) ?? null;
  const value = picked ?? given ?? [];
  const ready = !isFetching && !isError && given !== null;

  const givenIds = new Set(given?.map((s) => s.id));
  const valueIds = new Set(value.map((s) => s.id));
  const added = value.filter((s) => !givenIds.has(s.id));
  const removed = (given ?? []).filter((s) => !valueIds.has(s.id));

  const total = data?.questions?.length ?? 0;
  const progress = new Map<number, StudentProgress>();

  for (const user of users ?? []) {
    const state = getProgress(user);

    if (!state) continue;

    const { answered = 0, correct = 0 } = user;
    const note =
      user.status === "completed"
        ? [
            t("games.homework.result", { correct, total }),
            formatDate(user.finished_at),
          ]
        : user.status === "in_progress"
          ? [t("games.homework.answered", { answered, total })]
          : [];

    progress.set(user.id, {
      badge: <StatusBadge tone={state.tone}>{t(state.label)}</StatusBadge>,
      note: note.filter(Boolean).join(" · "),
    });
  }

  const handleSave = () => {
    if (!game || !ready) return;

    assign(
      { id: game.id, userIds: value.map((s) => s.id) },
      {
        onSuccess: () => {
          toast.success(
            t(
              added.length > 0
                ? "games.homework.assigned"
                : "games.homework.saved",
            ),
          );
          onClose();
        },
        onError: (error) =>
          toast.error(getAssignError(error) ?? t("games.homework.error")),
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
            isDisabled={!ready || added.length + removed.length === 0}
            isLoading={isPending}
            tone="dark"
            onPress={handleSave}
          >
            {t(
              ready && added.length === 0 && removed.length > 0
                ? "common.save"
                : "games.homework.assign",
            )}
          </Btn>
        </>
      }
      icon={<BookOpenCheck size={20} />}
      isOpen={isOpen}
      size="lg"
      subtitle={t("games.homework.subtitle", { name: game?.name ?? "" })}
      title={t("games.homework.title")}
      onClose={onClose}
    >
      <QueryState
        isEmpty={false}
        isError={isError}
        isLoading={isFetching}
        onRetry={() => refetch()}
      >
        {given === null ? (
          <p className="rounded-2xl bg-orange-50 p-4 text-sm text-orange-700">
            {t("games.homework.unknownGiven")}
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="rounded-2xl border border-black/[0.06] bg-gray-50/70 p-3 sm:p-4">
              <StudentPicker
                progress={progress}
                value={value}
                onChange={setPicked}
              />
            </div>
            {removed.length > 0 && (
              <p
                className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-700"
                role="status"
              >
                {t("games.homework.removeWarning", {
                  names: removed.map((s) => s.name).join(", "),
                })}
              </p>
            )}
          </div>
        )}
      </QueryState>
    </AppModal>
  );
};
