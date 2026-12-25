import { Input, Textarea } from "@heroui/input";
import { cn } from "@heroui/theme";
import { Check, Trophy, Upload, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";

import {
  ICON_PRESETS,
  fetchPresetAsBlob,
  iconPresetPath,
} from "@/pages/Achievements/lib/iconPresets";
import { Select, SelectItem } from "@/shared/ui/Select";
import {
  Achievement,
  AchievementCategory,
  AchievementFormPayload,
} from "@/shared/api/achievements/types";
import { useCreateAchievement } from "@/shared/services/achievements/useCreateAchievement";
import { useUpdateAchievement } from "@/shared/services/achievements/useUpdateAchievement";
import { AppModal, Btn, IconTile, SectionLabel } from "@/shared/ui/kit";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  /** When provided — edit mode; otherwise create */
  achievement?: Achievement | null;
}

const CATEGORIES: AchievementCategory[] = [
  "study",
  "behavior",
  "activity",
  "progress",
  "other",
];

export default function CreateAchievementModal({
  isOpen,
  onClose,
  achievement,
}: Props) {
  const { t } = useTranslation();
  const isEdit = Boolean(achievement);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<AchievementCategory>("other");
  const [points, setPoints] = useState<string>("0");

  /** preset filename from /public/achievement-icons/ (if user picked one) */
  const [presetFile, setPresetFile] = useState<string | null>(null);
  /** custom uploaded file (if user uploaded one) */
  const [customFile, setCustomFile] = useState<File | null>(null);
  /** preview URL of the currently selected icon (preset, custom, or existing) */
  const [iconPreview, setIconPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const create = useCreateAchievement();
  const update = useUpdateAchievement();
  const [isPreparingIcon, setIsPreparingIcon] = useState(false);
  const isPending = create.isPending || update.isPending || isPreparingIcon;

  useEffect(() => {
    if (!isOpen) return;
    if (achievement) {
      setName(achievement.name);
      setDescription(achievement.description ?? "");
      setCategory(achievement.category);
      setPoints(String(achievement.points));
      setPresetFile(null);
      setCustomFile(null);
      setIconPreview(achievement.icon ?? null);
    } else {
      setName("");
      setDescription("");
      setCategory("other");
      setPoints("0");
      setPresetFile(null);
      setCustomFile(null);
      setIconPreview(null);
    }
  }, [isOpen, achievement]);

  useEffect(() => {
    if (!customFile) return;
    const url = URL.createObjectURL(customFile);

    setIconPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [customFile]);

  const handlePickPreset = (file: string) => {
    setPresetFile(file);
    setCustomFile(null);
    setIconPreview(iconPresetPath(file));

    if (!isEdit) {
      const preset = ICON_PRESETS.find((p) => p.file === file);

      if (preset) {
        setName(preset.name);
        setDescription(preset.description ?? "");
        setCategory(preset.category);
        setPoints(String(preset.points));
      }
    }
  };

  const handlePickCustom = (file: File) => {
    setCustomFile(file);
    setPresetFile(null);
  };

  const handleSubmit = async () => {
    if (!name.trim() || isPending) return;

    let iconBlob: Blob | undefined;

    if (customFile) {
      iconBlob = customFile;
    } else if (presetFile) {
      // Button stays in loading state while the preset is fetched, so a
      // double click can't create two achievements.
      setIsPreparingIcon(true);
      try {
        iconBlob = await fetchPresetAsBlob(presetFile);
      } catch {
        toast.error(t("achievements.iconLoadError"));

        return;
      } finally {
        setIsPreparingIcon(false);
      }
    }

    const payload: AchievementFormPayload = {
      name: name.trim(),
      description: description.trim(),
      category,
      points: Number(points) || 0,
      ...(iconBlob ? { icon: iconBlob } : {}),
    };

    if (isEdit && achievement) {
      update.mutate(
        { id: achievement.id, ...payload },
        { onSuccess: () => onClose() },
      );
    } else {
      create.mutate(payload, { onSuccess: () => onClose() });
    }
  };

  return (
    <AppModal
      footer={
        <>
          <Btn tone="ghost" onPress={onClose}>
            {t("achievements.create.cancel")}
          </Btn>
          <Btn
            isDisabled={!name.trim()}
            isLoading={isPending}
            tone="dark"
            onPress={handleSubmit}
          >
            {isEdit
              ? t("achievements.create.save")
              : t("achievements.create.submit")}
          </Btn>
        </>
      }
      icon={<Trophy size={20} />}
      iconTone="amber"
      isOpen={isOpen}
      size="2xl"
      subtitle={t("achievements.create.subtitle")}
      title={
        isEdit
          ? t("achievements.create.titleEdit")
          : t("achievements.create.titleNew")
      }
      onClose={onClose}
    >
      <div className="flex flex-col gap-5">
        {/* Current icon + upload own (click or drop) */}
        <input
          ref={fileInputRef}
          accept="image/*"
          className="hidden"
          type="file"
          onChange={(e) => {
            const file = e.target.files?.[0];

            if (file) handlePickCustom(file);
            e.target.value = "";
          }}
        />
        <div className="relative">
          <button
            className={cn(
              "flex w-full items-center gap-4 rounded-2xl border-2 border-dashed p-4 text-left transition-colors",
              isDragging
                ? "border-brand-400 bg-brand-50/60"
                : "border-black/10 bg-gray-50/60 hover:border-brand-300 hover:bg-brand-50/40",
            )}
            type="button"
            onClick={() => fileInputRef.current?.click()}
            onDragLeave={() => setIsDragging(false)}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];

              if (file && file.type.startsWith("image/")) {
                handlePickCustom(file);
              }
            }}
          >
            <span className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-black/[0.06] bg-white">
              {iconPreview ? (
                <img
                  alt=""
                  className="h-full w-full object-contain p-1.5"
                  src={iconPreview}
                />
              ) : (
                <IconTile size="lg" tone="brand">
                  <Upload size={22} />
                </IconTile>
              )}
            </span>
            <div className={cn("min-w-0", customFile && "pr-8")}>
              <p className="truncate text-sm font-medium text-ink">
                {customFile
                  ? customFile.name
                  : t("achievements.create.uploadOwn")}
              </p>
              <p className="mt-0.5 text-xs text-gray-500">
                {t("achievements.create.iconHint")}
              </p>
              <p className="mt-0.5 text-xs text-gray-400">
                {t("achievements.create.uploadSubHint")}
              </p>
            </div>
          </button>
          {customFile && (
            <Btn
              isIconOnly
              aria-label={t("achievements.create.removeCustom")}
              className="absolute right-3 top-3"
              size="sm"
              tone="ghost"
              onPress={() => {
                setCustomFile(null);
                setIconPreview(achievement?.icon ?? null);
              }}
            >
              <X size={16} />
            </Btn>
          )}
        </div>

        {/* Base icon gallery */}
        <div className="flex flex-col gap-2">
          <SectionLabel>{t("achievements.create.basicIcons")}</SectionLabel>
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-8">
            {ICON_PRESETS.map((preset) => {
              const selected = presetFile === preset.file;

              return (
                <button
                  key={preset.file}
                  aria-label={preset.name}
                  aria-pressed={selected}
                  className={cn(
                    "relative aspect-square overflow-hidden rounded-xl border-2 bg-white transition-all",
                    selected
                      ? "border-brand-500 ring-2 ring-brand-500/30"
                      : "border-black/[0.06] hover:border-black/20",
                  )}
                  title={preset.name}
                  type="button"
                  onClick={() => handlePickPreset(preset.file)}
                >
                  <img
                    alt={preset.name}
                    className="h-full w-full object-contain p-1"
                    src={iconPresetPath(preset.file)}
                    onError={(e) => {
                      const target = e.currentTarget;

                      target.style.opacity = "0.25";
                    }}
                  />
                  {selected && (
                    <span className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand-500 text-white">
                      <Check size={10} strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Form fields */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Input
            className="md:col-span-2"
            label={t("achievements.create.nameLabel")}
            labelPlacement="outside"
            placeholder={t("achievements.create.namePlaceholder")}
            value={name}
            variant="bordered"
            onValueChange={setName}
          />

          <Select
            disallowEmptySelection
            label={t("achievements.create.categoryLabel")}
            labelPlacement="outside"
            selectedKeys={[category]}
            variant="bordered"
            onSelectionChange={(keys) => {
              const key = keys === "all" ? undefined : Array.from(keys)[0];

              if (key) setCategory(key as AchievementCategory);
            }}
          >
            {CATEGORIES.map((c) => (
              <SelectItem key={c}>
                {t(`achievements.categories.${c}`)}
              </SelectItem>
            ))}
          </Select>

          <Input
            label={t("achievements.create.pointsLabel")}
            labelPlacement="outside"
            placeholder="0"
            type="number"
            value={points}
            variant="bordered"
            onValueChange={setPoints}
          />

          <Textarea
            className="md:col-span-2"
            label={t("achievements.create.descriptionLabel")}
            labelPlacement="outside"
            minRows={2}
            placeholder={t("achievements.create.descriptionPlaceholder")}
            value={description}
            variant="bordered"
            onValueChange={setDescription}
          />
        </div>
      </div>
    </AppModal>
  );
}
