import { Input, Textarea } from "@heroui/input";
import { Presentation as PresentationIcon } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { PresentationFileField } from "./PresentationFileField";

import { useCreatePresentation } from "@/shared/services/presentations/useCreatePresentation";
import { AppModal, Btn } from "@/shared/ui/kit";

interface CreatePresentationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface FormData {
  name: string;
  description: string;
  link: string;
  file: File | null;
}

export function CreatePresentationModal({
  isOpen,
  onClose,
}: CreatePresentationModalProps) {
  const { t } = useTranslation();
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      name: "",
      description: "",
      link: "",
      file: null,
    },
  });

  const { mutate: createPresentation, isPending } = useCreatePresentation();
  const [fileName, setFileName] = useState<string | null>(null);

  const onSubmit = (data: FormData) => {
    createPresentation(
      {
        name: data.name,
        description: data.description,
        link: data.link,
        file: data.file,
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
            {t("presentations.createModal.submit")}
          </Btn>
        </>
      }
      icon={<PresentationIcon size={20} />}
      isOpen={isOpen}
      size="2xl"
      subtitle={t("presentations.createModal.subtitle")}
      title={t("presentations.createModal.title")}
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
