import { Input, Textarea } from "@heroui/input";
import { Pencil } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { PresentationFileField } from "./PresentationFileField";

import { Presentation } from "@/shared/api/presentations/types";
import { useUpdatePresentation } from "@/shared/services/presentations/useUpdatePresentation";
import { AppModal, Btn } from "@/shared/ui/kit";

interface EditPresentationModalProps {
  isOpen: boolean;
  onClose: () => void;
  presentation: Presentation | null;
}

interface FormData {
  name: string;
  description: string;
  link: string;
  file: File | null;
}

export default function EditPresentationModal({
  isOpen,
  onClose,
  presentation,
}: EditPresentationModalProps) {
  const { t } = useTranslation();
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      name: "",
      description: "",
      link: "",
      file: null,
    },
  });

  const { mutate: updatePresentation, isPending } = useUpdatePresentation();
  const [fileName, setFileName] = useState<string | null>(null);

  useEffect(() => {
    if (presentation) {
      setValue("name", presentation.name);
      setValue("description", presentation.description);
      setValue("link", presentation.link || "");
      if (presentation.file) {
        const parts = presentation.file.split("/");

        setFileName(parts[parts.length - 1]);
      }
    }
  }, [presentation, setValue]);

  const onSubmit = (data: FormData) => {
    if (!presentation) return;

    updatePresentation(
      {
        id: presentation.id,
        data: {
          name: data.name,
          description: data.description,
          link: data.link,
          file: data.file,
        },
      },
      {
        onSuccess: () => {
          reset();
          setFileName(null);
          onClose();
        },
      },
    );
  };

  const handleClose = () => {
    reset();
    setFileName(null);
    onClose();
  };

  const handleFileChange = (
    file: File,
    onChange: (value: File | null) => void,
  ) => {
    onChange(file);
    setFileName(file.name);
  };

  if (!presentation) return null;

  return (
    <AppModal
      footer={
        <>
          <Btn tone="ghost" onPress={handleClose}>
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
      size="2xl"
      subtitle={t("presentations.editModal.subtitle")}
      title={t("presentations.editModal.title")}
      onClose={handleClose}
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <Controller
            control={control}
            name="file"
            render={({ field: { onChange } }) => (
              <PresentationFileField
                fileName={fileName}
                hint={t("presentations.createModal.uploadHint")}
                label={t("presentations.createModal.fileLabel")}
                removeLabel={t("presentations.createModal.removeFile")}
                subHint={t("presentations.createModal.fileSizeHint")}
                onFile={(file) => handleFileChange(file, onChange)}
                onRemove={() => {
                  onChange(null);
                  setFileName(null);
                }}
              />
            )}
          />
        </div>

        <Controller
          control={control}
          name="name"
          render={({ field }) => (
            <Input
              {...field}
              errorMessage={errors.name?.message}
              isInvalid={!!errors.name}
              label={t("presentations.createModal.name")}
              labelPlacement="outside"
              placeholder="Новый метод развития речи"
              variant="bordered"
            />
          )}
          rules={{ required: t("presentations.createModal.nameRequired") }}
        />

        <Controller
          control={control}
          name="link"
          render={({ field }) => (
            <Input
              {...field}
              errorMessage={errors.link?.message}
              inputMode="url"
              isInvalid={!!errors.link}
              label={t("presentations.createModal.link")}
              labelPlacement="outside"
              placeholder="https://example.com"
              variant="bordered"
            />
          )}
        />

        <div className="md:col-span-2">
          <Controller
            control={control}
            name="description"
            render={({ field }) => (
              <Textarea
                {...field}
                errorMessage={errors.description?.message}
                isInvalid={!!errors.description}
                label={t("presentations.createModal.description")}
                labelPlacement="outside"
                minRows={4}
                placeholder="Краткое описание презентации"
                variant="bordered"
              />
            )}
          />
        </div>
      </div>
    </AppModal>
  );
}
