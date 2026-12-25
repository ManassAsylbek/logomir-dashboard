import { Input, Textarea } from "@heroui/input";
import { Pencil } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { NewsImageField } from "./NewsImageField";

import { News } from "@/shared/api/news/types";
import { parseNewsError } from "@/shared/services/news/newsError";
import { useUpdateNews } from "@/shared/services/news/useUpdateNews";
import { AppModal, Btn } from "@/shared/ui/kit";

interface EditNewsModalProps {
  isOpen: boolean;
  onClose: () => void;
  news: News | null;
}

interface FormData {
  name: string;
  decription: string;
  link: string;
  image: File | null;
}

export default function EditNewsModal({
  isOpen,
  onClose,
  news,
}: EditNewsModalProps) {
  const { t } = useTranslation();
  const {
    control,
    handleSubmit,
    reset,
    setError,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      name: "",
      decription: "",
      link: "",
      image: null,
    },
  });

  const { mutate: updateNews, isPending } = useUpdateNews();
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    if (news) {
      setValue("name", news.name);
      setValue("decription", news.decription);
      setValue("link", news.link || "");
      if (news.image) {
        setImagePreview(news.image);
      }
    }
  }, [news, setValue]);

  const onSubmit = (data: FormData) => {
    if (!news) return;

    updateNews(
      {
        id: news.id,
        data: {
          name: data.name,
          decription: data.decription,
          link: data.link,
          image: data.image,
        },
      },
      {
        onSuccess: () => {
          reset();
          setImagePreview(null);
          onClose();
        },
        onError: (error) => {
          const { fields } = parseNewsError(error, "");

          if (fields.name) setError("name", { message: fields.name });
          if (fields.decription) {
            setError("decription", { message: fields.decription });
          }
        },
      },
    );
  };

  const handleClose = () => {
    reset();
    setImagePreview(null);
    onClose();
  };

  const handleImageChange = (
    file: File,
    onChange: (value: File | null) => void,
  ) => {
    onChange(file);
    const reader = new FileReader();

    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = (onChange: (value: File | null) => void) => {
    onChange(null);
    setImagePreview(null);
  };

  if (!news) {
    return null;
  }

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
      size="3xl"
      subtitle={t("news.editModal.subtitle")}
      title={t("news.editModal.title")}
      onClose={handleClose}
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Controller
          control={control}
          name="image"
          render={({ field: { onChange } }) => (
            <NewsImageField
              hint={t("news.createModal.uploadHint")}
              label={t("news.createModal.photo")}
              preview={imagePreview}
              removeLabel={t("news.createModal.removePhoto")}
              replaceLabel={t("news.createModal.replacePhoto")}
              subHint={t("news.createModal.uploadSubHint")}
              onFile={(file) => handleImageChange(file, onChange)}
              onRemove={() => removeImage(onChange)}
            />
          )}
        />

        <div className="flex flex-col gap-5">
          <Controller
            control={control}
            name="name"
            render={({ field }) => (
              <Input
                {...field}
                errorMessage={errors.name?.message}
                isInvalid={!!errors.name}
                label={t("news.createModal.headline")}
                labelPlacement="outside"
                placeholder="Новый метод развития речи"
                variant="bordered"
              />
            )}
            rules={{ required: t("news.createModal.headlineRequired") }}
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
                label={t("news.createModal.link")}
                labelPlacement="outside"
                placeholder="https://example.com"
                variant="bordered"
              />
            )}
          />
        </div>

        <div className="md:col-span-2">
          <Controller
            control={control}
            name="decription"
            render={({ field }) => (
              <Textarea
                {...field}
                errorMessage={errors.decription?.message}
                isInvalid={!!errors.decription}
                label={t("news.createModal.content")}
                labelPlacement="outside"
                minRows={6}
                placeholder={t("news.createModal.contentPlaceholder")}
                variant="bordered"
              />
            )}
            rules={{ required: t("news.createModal.contentRequired") }}
          />
        </div>
      </div>
    </AppModal>
  );
}
