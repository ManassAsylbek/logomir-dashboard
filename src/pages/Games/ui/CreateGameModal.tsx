import { Input } from "@heroui/input";
import { cn } from "@heroui/theme";
import { AlertCircle, Gamepad2, Plus, Shuffle, Trash2 } from "lucide-react";
import { useEffect } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";

import { GameMediaField } from "./GameMediaField";
import { StudentPicker, type PickedStudent } from "./StudentPicker";

import { GAME_TYPE_LABELS, GameType } from "@/shared/api/games/types";
import { useCreateGame } from "@/shared/services/games/useCreateGame";
import { AppModal, Btn, Segmented, SectionLabel } from "@/shared/ui/kit";

interface Answer {
  text: string;
  isCorrect: boolean;
}

interface Word {
  text: string;
  position: number;
}

interface Question {
  question: string;
  image: File | null;
  audio: File | null;
  sentenceText: string;
  words: Word[];
  answers: Answer[];
}

interface GameFormData {
  name: string;
  gameType: GameType;
  theme: string;
  questions: Question[];
  /** Who gets the game as homework right away. */
  students: PickedStudent[];
}

interface CreateGameModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const GAME_TYPE_OPTIONS = [
  { key: GameType.Quiz, label: GAME_TYPE_LABELS[GameType.Quiz] },
  {
    key: GameType.AudioSentenceOrdering,
    label: GAME_TYPE_LABELS[GameType.AudioSentenceOrdering],
  },
];

export function CreateGameModal({ isOpen, onClose }: CreateGameModalProps) {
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
      students: [],
      questions: [
        {
          question: "",
          image: null,
          audio: null,
          sentenceText: "",
          words: [{ text: "", position: 1 }],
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

  const { mutate: createGame, isPending } = useCreateGame();

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      reset();
    }
  }, [isOpen, reset]);

  // When game type changes — reset all questions to blank
  const handleGameTypeChange = (newType: GameType) => {
    setValue("gameType", newType);
    setValue("questions", [
      {
        question: "",
        image: null,
        audio: null,
        sentenceText: "",
        words: [{ text: "", position: 1 }],
        answers: [
          { text: "", isCorrect: false },
          { text: "", isCorrect: false },
          { text: "", isCorrect: false },
          { text: "", isCorrect: false },
        ],
      },
    ]);
  };

  const addQuestion = () => {
    append({
      question: "",
      image: null,
      audio: null,
      sentenceText: "",
      words: [{ text: "", position: 1 }],
      answers: [
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
      ] as { text: string; isCorrect: boolean }[],
    });
  };

  const onSubmit = (data: GameFormData) => {
    // A quiz question without a correct answer can't be played in the app.
    if (data.gameType === GameType.Quiz) {
      const invalid = data.questions.some(
        (q) =>
          q.answers.some((a) => !a.text.trim()) ||
          !q.answers.some((a) => a.isCorrect),
      );

      if (invalid) {
        toast.error(
          "Заполните все варианты ответов и отметьте правильный ответ в каждом вопросе",
        );

        return;
      }
    }

    const questionsData = data.questions.map((q) => {
      if (data.gameType === GameType.Quiz) {
        return {
          name: q.question,
          answers: q.answers.map((a) => ({
            name: a.text,
            is_correct: a.isCorrect,
          })),
        };
      }

      return {
        name: q.question,
        sentence: {
          text: q.sentenceText,
          words: q.words.map((w) => ({
            text: w.text,
            position: w.position,
          })),
        },
      };
    });

    const gameJson = {
      name: data.name,
      game_type: data.gameType,
      theme: data.theme,
      questions: questionsData,
      allowed_users: data.students.map((s) => s.id),
    };

    // Check if any question has a file attached
    const hasFiles = data.questions.some((q) => q.image || q.audio);

    if (!hasFiles) {
      // Send as plain JSON
      createGame(gameJson, {
        onSuccess: () => {
          reset();
          onClose();
        },
      });

      return;
    }

    // Send as multipart/form-data — поле data (JSON строка) + файлы
    const formData = new FormData();

    formData.append("data", JSON.stringify(gameJson));

    data.questions.forEach((question, index) => {
      if (data.gameType === GameType.Quiz && question.image) {
        formData.append(`question_${index}_image`, question.image);
      }
      if (data.gameType === GameType.AudioSentenceOrdering && question.audio) {
        formData.append(`question_${index}_sentence_audio`, question.audio);
      }
    });

    createGame(formData, {
      onSuccess: () => {
        reset();
        onClose();
      },
    });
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
            {t("games.createModal.submit")}
          </Btn>
        </>
      }
      icon={<Gamepad2 size={20} />}
      isOpen={isOpen}
      size="4xl"
      subtitle={t("games.createModal.subtitle")}
      title={t("games.createModal.title")}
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
              render={({ field }) => (
                <Segmented
                  className="self-start"
                  options={GAME_TYPE_OPTIONS}
                  value={field.value}
                  onChange={handleGameTypeChange}
                />
              )}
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
                render={({ field: { onChange, value } }) => {
                  const hasError = !!errors.questions?.[index]?.image;

                  return (
                    <div className="flex flex-col gap-1">
                      <GameMediaField
                        file={value as File | null}
                        hint="Файл должен весить не более 100 МБ"
                        invalid={hasError}
                        kind="image"
                        replaceLabel={t("games.media.replaceImage")}
                        title="Загрузите картинку"
                        onFile={onChange}
                      />
                      {hasError && (
                        <p className="flex items-center gap-1 text-xs text-rose-600">
                          <AlertCircle size={13} /> Загрузите изображение для
                          вопроса
                        </p>
                      )}
                    </div>
                  );
                }}
              />
            ) : (
              <Controller
                control={control}
                name={`questions.${index}.audio`}
                render={({ field: { onChange, value } }) => {
                  const hasError = !!errors.questions?.[index]?.audio;

                  return (
                    <div className="flex flex-col gap-1">
                      <GameMediaField
                        file={value as File | null}
                        hint="Поддерживаются mp3, wav, ogg"
                        invalid={hasError}
                        kind="audio"
                        replaceLabel={t("games.media.replaceAudio")}
                        title="Загрузите аудио"
                        onFile={onChange}
                      />
                      {hasError && (
                        <p className="flex items-center gap-1 text-xs text-rose-600">
                          <AlertCircle size={13} /> Загрузите аудио файл для
                          вопроса
                        </p>
                      )}
                    </div>
                  );
                }}
                rules={{
                  validate: (v) => !!v || "Загрузите аудио файл для вопроса",
                }}
              />
            )}

            {/* Question Input — only for Quiz */}
            {selectedGameType === GameType.Quiz && (
              <Controller
                control={control}
                name={`questions.${index}.question`}
                render={({ field: fieldProps }) => (
                  <Input
                    {...fieldProps}
                    classNames={{ inputWrapper: "bg-white" }}
                    errorMessage={errors.questions?.[index]?.question?.message}
                    isInvalid={!!errors.questions?.[index]?.question}
                    label={t("games.createModal.question")}
                    labelPlacement="outside"
                    placeholder="Введите вопрос"
                    variant="bordered"
                  />
                )}
                rules={{ required: "Вопрос обязателен" }}
              />
            )}

            {selectedGameType === GameType.AudioSentenceOrdering && (
              <>
                {/* Sentence text */}
                <Controller
                  control={control}
                  name={`questions.${index}.sentenceText`}
                  render={({ field: sf }) => {
                    const wordCount = sf.value
                      .trim()
                      .split(/\s+/)
                      .filter(Boolean).length;
                    const atLimit = wordCount >= 6 && sf.value.endsWith(" ");
                    const hasError = !!errors.questions?.[index]?.sentenceText;

                    return (
                      <Input
                        {...sf}
                        classNames={{ inputWrapper: "bg-white" }}
                        description={
                          <span className={cn(atLimit && "text-rose-500")}>
                            {wordCount}/6 слов
                            {atLimit && " — достигнут максимум"}
                          </span>
                        }
                        errorMessage={
                          hasError
                            ? errors.questions?.[index]?.sentenceText?.message
                            : undefined
                        }
                        isInvalid={hasError}
                        label="Полный текст фразы"
                        labelPlacement="outside"
                        placeholder="Hello world"
                        variant="bordered"
                        onChange={(e) => {
                          const raw = e.target.value;
                          // Ограничиваем ввод 6 словами
                          const words = raw.split(/\s+/).filter(Boolean);
                          const limited =
                            words.length > 6
                              ? words.slice(0, 6).join(" ")
                              : raw;

                          sf.onChange(limited);
                          setValue(`questions.${index}.question`, limited);
                          const parsed = limited
                            .trim()
                            .split(/\s+/)
                            .filter(Boolean)
                            .slice(0, 6)
                            .map((t, i) => ({
                              text: t,
                              position: i + 1,
                            }));
                          const shuffled = [...parsed].sort(
                            () => Math.random() - 0.5,
                          );

                          setValue(
                            `questions.${index}.words`,
                            parsed.length > 0
                              ? shuffled
                              : [{ text: "", position: 1 }],
                          );
                        }}
                      />
                    );
                  }}
                  rules={{ required: "Фраза обязательна" }}
                />

                {/* Words — read only preview */}
                {(watch(`questions.${index}.words`) ?? []).some(
                  (w) => w.text,
                ) && (
                  <div className="flex flex-col gap-3 rounded-2xl bg-white p-3 shadow-card">
                    <div className="flex items-center justify-between gap-2">
                      <SectionLabel>Слова и порядок</SectionLabel>
                      <Btn
                        size="sm"
                        startContent={<Shuffle size={14} />}
                        tone="outline"
                        onPress={() => {
                          const cur = watch(`questions.${index}.words`);
                          const reshuffled = [...cur].sort(
                            () => Math.random() - 0.5,
                          );

                          setValue(`questions.${index}.words`, reshuffled);
                        }}
                      >
                        Перемешать
                      </Btn>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(watch(`questions.${index}.words`) ?? []).map(
                        (w, wIdx) => (
                          <span
                            key={wIdx}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-canvas px-3 py-1.5"
                          >
                            <span className="text-xs font-medium text-gray-400 tabular-nums">
                              {w.position}.
                            </span>
                            <span className="text-sm font-semibold text-ink">
                              {w.text}
                            </span>
                          </span>
                        ),
                      )}
                    </div>
                  </div>
                )}
              </>
            )}

            {selectedGameType === GameType.Quiz && (
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium text-ink">
                    Напишите ответы и выберите правильный
                  </p>
                  {(watch(`questions.${index}.answers`) ?? []).every(
                    (a) => !a.isCorrect,
                  ) &&
                    errors.questions?.[index] && (
                      <p className="flex items-center gap-1 text-xs text-rose-600">
                        <AlertCircle size={13} /> Выберите правильный ответ
                      </p>
                    )}
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[0, 1, 2, 3].map((ansIndex) => {
                    const isCorrect = watch(
                      `questions.${index}.answers.${ansIndex}.isCorrect`,
                    );
                    const hasAnswerError =
                      !!errors.questions?.[index]?.answers?.[ansIndex]?.text;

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
                                [0, 1, 2, 3].forEach((i) => {
                                  setValue(
                                    `questions.${index}.answers.${i}.isCorrect`,
                                    i === ansIndex,
                                  );
                                });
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
                              errorMessage={
                                hasAnswerError ? "Заполните вариант" : undefined
                              }
                              isInvalid={hasAnswerError}
                              placeholder={`${ansIndex + 1} вариант`}
                              variant="bordered"
                            />
                          )}
                          rules={{ required: true }}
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

        <section className="flex flex-col gap-4 rounded-3xl bg-canvas p-4 sm:p-5">
          <div>
            <h3 className="text-[15px] font-semibold text-ink">
              {t("games.homework.createTitle")}
            </h3>
            <p className="mt-0.5 text-sm text-gray-500">
              {t("games.homework.createHint")}
            </p>
          </div>
          <Controller
            control={control}
            name="students"
            render={({ field }) => (
              <StudentPicker value={field.value} onChange={field.onChange} />
            )}
          />
        </section>
      </div>
    </AppModal>
  );
}
