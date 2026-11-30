import type { Lesson } from "@/shared/api/lessons/types";

import { Textarea } from "@heroui/input";
import { NotebookPen } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { useUpdateLesson } from "@/shared/services/lessons/useUpdateLesson";
import { AppModal, Btn } from "@/shared/ui/kit";

interface AddCommentModalProps {
  isOpen: boolean;
  onClose: () => void;
  lesson: Lesson | null;
}

/**
 * Therapist's note for a lesson. Saved into the lesson's `description`
 * (previously this modal only printed to the console and lost the text).
 */
export default function AddCommentModal({
  isOpen,
  onClose,
  lesson,
}: AddCommentModalProps) {
  const { t } = useTranslation();
  const [comment, setComment] = useState("");
  const { mutate, isPending } = useUpdateLesson();

  // Prefill with the existing note each time the modal opens for a lesson.
  useEffect(() => {
    if (isOpen) setComment(lesson?.description ?? "");
  }, [isOpen, lesson]);

  const handleSave = () => {
    if (!lesson) return;
    mutate(
      { id: lesson.id, data: { description: comment.trim() } },
      { onSuccess: onClose },
    );
  };

  return (
    <AppModal
      footer={
        <>
          <Btn isDisabled={isPending} tone="ghost" onPress={onClose}>
            {t("common.cancel")}
          </Btn>
          <Btn isLoading={isPending} tone="dark" onPress={handleSave}>
            {t("common.save")}
          </Btn>
        </>
      }
      icon={<NotebookPen size={20} />}
      isOpen={isOpen}
      size="lg"
      subtitle={lesson?.name || undefined}
      title={t("lessons.note.title")}
      onClose={onClose}
    >
      <Textarea
        aria-label={t("lessons.note.title")}
        maxRows={10}
        minRows={5}
        placeholder={t("lessons.note.placeholder")}
        value={comment}
        variant="bordered"
        onValueChange={setComment}
      />
    </AppModal>
  );
}
