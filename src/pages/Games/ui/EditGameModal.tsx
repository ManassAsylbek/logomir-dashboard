import { Input, Textarea } from "@heroui/input";
import { cn } from "@heroui/theme";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";

import { GameMediaField } from "./GameMediaField";

import { buildQuestionsData } from "@/pages/Games/lib/buildGamePayload";
import {
  Game,
  GAME_TYPE_LABELS,
  GameType,
  Word,
} from "@/shared/api/games/types";
import { useUpdateGame } from "@/shared/services/games/useUpdateGame";
import { AppModal, Btn, Segmented } from "@/shared/ui/kit";

interface Answer {
  id?: string;
  text: string;
  isCorrect: boolean;
}

interface Question {
  id?: string;
  sentenceId?: string;
  words?: Word[];
  question: string;
  image: File | null;
  audio: File | null;
  /** Media already on the server — kept unless a new file is chosen. */
  existingImage?: string | null;
  existingAudio?: string | null;
  answers: Answer[];
}

interface GameFormData {
  name: string;
  gameType: GameType;
  theme: string;
  questions: Question[];
}

interface EditGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  game: Game | null;
}

const GAME_TYPE_OPTIONS = [
  { key: GameType.Quiz, label: GAME_TYPE_LABELS[GameType.Quiz] },
  {
    key: GameType.AudioSentenceOrdering,
    label: GAME_TYPE_LABELS[GameType.AudioSentenceOrdering],
  },
];

const blankAnswers = (): Answer[] =>
  Array.from({ length: 4 }, () => ({ text: "", isCorrect: false }));

export function EditGameModal({ isOpen, onClose, game }: EditGameModalProps) {
  const { t } = useTranslation();
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<GameFormData>({
    defaultValues: {
      name: "",
      gameType: GameType.Quiz,
      theme: "",
      questions: [
        {
          question: "",
          image: null,
          audio: null,
          answers: [
            { text: "", isCorrect: false },
            { text: "", isCorrect: false },
            { text: "", isCorrect: false },
            { text: "", isCorrect: false },
          ],
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "questions",
  });

  const selectedGameType = watch("gameType");

  const { mutate: updateGame, isPending } = useUpdateGame();

  // Load game data when modal opens
  useEffect(() => {
    if (isOpen && game) {
      reset({
        name: game.name,
        gameType: game.game_type,
        theme: game.theme,
        questions: game.questions.map((q) => ({
          id: q.id,
          sentenceId: q.sentence?.id,
          words: q.sentence?.words ?? [],
          question: q.name,
          image: null,
          audio: null,
          existingImage: q.image ?? null,
          existingAudio: q.sentence?.audio ?? null,
          // An audio question has none: blanks for a switch to a quiz.
          answers: q.answers?.length
            ? q.answers.map((a) => ({
                id: a.id,
                text: a.name,
                isCorrect: a.is_correct,
              }))
            : blankAnswers(),
        })),
      });
    }
  }, [isOpen, game, reset]);

  const addQuestion = () => {
    append({
      question: "",
      image: null,
      audio: null,
      answers: [
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
      ],
    });
  };

  const onSubmit = (data: GameFormData) => {
    if (!game) return;

    const hasEmptyQuestion = data.questions.some((q) => !q.question.trim());

    if (hasEmptyQuestion) {
      toast.error("Заполните текст для каждого вопроса");

      return;
    }

    if (data.gameType === GameType.Quiz) {
      const hasInvalidAnswers = data.questions.some(
        (q) =>
          q.answers.some((a) => !a.text.trim()) ||
          !q.answers.some((a) => a.isCorrect),
      );

      if (hasInvalidAnswers) {
        toast.error(
          "Заполните все варианты ответов и выберите правильный ответ для каждого вопроса",
        );

        return;
      }
    }

    if (data.gameType === GameType.AudioSentenceOrdering) {
      // Only questions without audio on the server need a new file.
      const hasMissingAudio = data.questions.some(
        (q) => !q.audio && !q.existingAudio,
      );

      if (hasMissingAudio) {
        toast.error("Добавьте аудио файл для каждого нового вопроса");

        return;
      }
    }

    const questionsData = buildQuestionsData(data.questions, data.gameType);

    const formData = new FormData();

    formData.append(
      "data",
      JSON.stringify({
        name: data.name,
        game_type: data.gameType,
        theme: data.theme,
        questions: questionsData,
      }),
    );

    data.questions.forEach((question, index) => {
      if (data.gameType === GameType.Quiz && question.image) {
        formData.append(`question_${index}_image`, question.image);
      }

      if (data.gameType === GameType.AudioSentenceOrdering && question.audio) {
        formData.append(`question_${index}_sentence_audio`, question.audio);
      }
    });

    updateGame(
      { id: game.id, formData },
      {
        onSuccess: () => {
          onClose();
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
            isLoading={isPending}
            tone="dark"
            onPress={() => handleSubmit(onSubmit)()}
          >
            {t("common.save")}
          </Btn>
        </>
      }
      icon={<Pencil size={20} />}
      isOpen={isOpen}
      size="4xl"
      subtitle={t("games.editModal.subtitle")}
      title={t("games.editModal.title")}
      onClose={onClose}
    >
      <div className="flex flex-col gap-5">
        {/* Game meta */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Controller
            control={control}
            name="name"
            render={({ field }) => (
              <Input
                {...field}
                errorMessage={errors.name?.message}
                isInvalid={!!errors.name}
                label={t("games.createModal.gameName")}
                labelPlacement="outside"
                placeholder="Игра 1"
                variant="bordered"
              />
            )}
            rules={{ required: "Название обязательно" }}
          />

          <Controller
            control={control}
            name="theme"
            render={({ field }) => (
              <Input
                {...field}
                errorMessage={errors.theme?.message}
                isInvalid={!!errors.theme}
                label={t("games.theme")}
                labelPlacement="outside"
                placeholder="Введите тему"
                variant="bordered"
              />
            )}
            rules={{ required: "Тема обязательна" }}
          />

          <div className="flex flex-col gap-1.5 md:col-span-2">
            <span className="text-sm font-medium text-ink">
              {t("games.gameType")}
            </span>
            <Controller
              control={control}
              name="gameType"
              render={({ field: gameTypeField }) => (
                <Segmented
                  className="self-start"
                  options={GAME_TYPE_OPTIONS}
                  value={gameTypeField.value}
                  onChange={gameTypeField.onChange}
                />
              )}
              rules={{ required: "Тип игры обязателен" }}
            />
          </div>
        </div>

        {/* Questions */}
        {fields.map((field, index) => (
          <section
            key={field.id}
            className="flex flex-col gap-4 rounded-3xl bg-canvas p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-pastel-sky text-xs font-bold text-deep-sky tabular-nums">
                  {index + 1}
                </span>
                <h3 className="text-[15px] font-semibold text-ink">
                  {t("games.createModal.question")}
                </h3>
              </div>
              {fields.length > 1 && (
                <Btn
                  isIconOnly
                  aria-label={t("games.createModal.removeQuestion")}
                  size="sm"
                  tone="ghost"
                  onPress={() => remove(index)}
                >
                  <Trash2 size={16} />
                </Btn>
              )}
            </div>

            {selectedGameType === GameType.Quiz ? (
              <Controller
                control={control}
                name={`questions.${index}.image`}
                render={({ field: { onChange, value } }) => (
                  <GameMediaField
                    existingHint="Текущая картинка"
                    existingUrl={watch(`questions.${index}.existingImage`)}
                    file={value as File | null}
                    hint="Файл должен весить не более 100 МБ"
                    kind="image"
                    replaceLabel={t("games.media.replaceImage")}
                    title="Загрузите картинку"
                    onFile={onChange}
                  />
                )}
              />
            ) : (
              <Controller
                control={control}
                name={`questions.${index}.audio`}
                render={({ field: { onChange, value } }) => (
                  <GameMediaField
                    existingHint="Аудио уже загружено"
                    existingUrl={watch(`questions.${index}.existingAudio`)}
                    file={value as File | null}
                    hint="Поддерживаются mp3, wav, ogg"
                    kind="audio"
                    replaceLabel={t("games.media.replaceAudio")}
                    title="Загрузите аудио"
                    onFile={onChange}
                  />
                )}
              />
            )}

            {/* Question Input */}
            <Controller
              control={control}
              name={`questions.${index}.question`}
              render={({ field: fieldProps }) => (
                <Textarea
                  {...fieldProps}
                  classNames={{ inputWrapper: "bg-white" }}
                  errorMessage={errors.questions?.[index]?.question?.message}
                  isInvalid={!!errors.questions?.[index]?.question}
                  label={
                    selectedGameType === GameType.Quiz
                      ? t("games.createModal.question")
                      : "Фраза"
                  }
                  labelPlacement="outside"
                  minRows={2}
                  placeholder="Введите вопрос"
                  variant="bordered"
                />
              )}
              rules={{ required: "Вопрос обязателен" }}
            />

            {selectedGameType === GameType.Quiz && (
              <div className="flex flex-col gap-3">
                <p className="text-sm font-medium text-ink">
                  Напишите ответы на вопросы, и выберите правильный
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {watch(`questions.${index}.answers`).map((_, ansIndex) => {
                    const isCorrect = watch(
                      `questions.${index}.answers.${ansIndex}.isCorrect`,
                    );

                    return (
                      <div key={ansIndex} className="flex items-start gap-2.5">
                        <Controller
                          control={control}
                          name={`questions.${index}.answers.${ansIndex}.isCorrect`}
                          render={({ field: { value } }) => (
                            <input
                              aria-label={t("games.createModal.correctAnswer")}
                              checked={value}
                              className="mt-3 h-4 w-4 shrink-0 cursor-pointer accent-brand-500"
                              name={`question-${index}`}
                              type="radio"
                              onChange={() => {
                                watch(`questions.${index}.answers`).forEach(
                                  (_, i) => {
                                    setValue(
                                      `questions.${index}.answers.${i}.isCorrect`,
                                      i === ansIndex,
                                    );
                                  },
                                );
                              }}
                            />
                          )}
                        />
                        <Controller
                          control={control}
                          name={`questions.${index}.answers.${ansIndex}.text`}
                          render={({ field: fieldProps }) => (
                            <Input
                              {...fieldProps}
                              aria-label={`${ansIndex + 1} вариант`}
                              classNames={{
                                inputWrapper: cn(
                                  "bg-white",
                                  isCorrect &&
                                    "border-brand-400 bg-brand-50/60 data-[hover=true]:border-brand-500",
                                ),
                              }}
                              isInvalid={
                                !!errors.questions?.[index]?.answers?.[ansIndex]
                                  ?.text
                              }
                              placeholder={`${ansIndex + 1} вариант`}
                              variant="bordered"
                            />
                          )}
                          rules={{ required: "Ответ обязателен" }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        ))}

        <button
          className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-black/10 py-4 text-sm font-medium text-gray-500 transition-colors hover:border-brand-300 hover:bg-brand-50/40 hover:text-brand-700"
          type="button"
          onClick={addQuestion}
        >
          <Plus size={18} />
          {t("games.createModal.addQuestion")}
        </button>
      </div>
    </AppModal>
  );
}
