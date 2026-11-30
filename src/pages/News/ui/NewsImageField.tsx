import type { DragEvent, ReactNode } from "react";

import { cn } from "@heroui/theme";
import { ImagePlus, RefreshCw, X } from "lucide-react";
import { useRef, useState } from "react";

import { Btn, IconTile } from "@/shared/ui/kit";

interface NewsImageFieldProps {
  label: ReactNode;
  hint: ReactNode;
  subHint?: ReactNode;
  /** Data URL / remote URL of the current picture, if any. */
  preview: string | null;
  replaceLabel: string;
  removeLabel: string;
  onFile: (file: File) => void;
  onRemove: () => void;
}

/**
 * Dashed 16:9 drop area for a news cover. Shows the picture once chosen,
 * with "replace" and "remove" controls on top. Click or drag a file in.
 */
export const NewsImageField = ({
  label,
  hint,
  subHint,
  preview,
  replaceLabel,
  removeLabel,
  onFile,
  onRemove,
}: NewsImageFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const pick = (file?: File | null) => {
    if (file && file.type.startsWith("image/")) onFile(file);
  };

  const dropHandlers = {
    onDragOver: (e: DragEvent) => {
      e.preventDefault();
      setIsDragging(true);
    },
    onDragLeave: () => setIsDragging(false),
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      pick(e.dataTransfer.files?.[0]);
    },
  };

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-ink">{label}</span>
      <input
        ref={inputRef}
        accept="image/*"
        className="hidden"
        type="file"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {preview ? (
        <div
          className={cn(
            "relative aspect-video overflow-hidden rounded-2xl border bg-gray-50",
            isDragging ? "border-brand-400" : "border-black/[0.06]",
          )}
          {...dropHandlers}
        >
          <img alt="" className="h-full w-full object-cover" src={preview} />
          <div className="absolute right-2 top-2 flex gap-1.5">
            <Btn
              isIconOnly
              aria-label={replaceLabel}
              className="bg-white/90 backdrop-blur-sm"
              size="sm"
              tone="outline"
              onPress={() => inputRef.current?.click()}
            >
              <RefreshCw size={14} />
            </Btn>
            <Btn
              isIconOnly
              aria-label={removeLabel}
              size="sm"
              tone="danger"
              onPress={onRemove}
            >
              <X size={14} />
            </Btn>
          </div>
        </div>
      ) : (
        <button
          className={cn(
            "flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-4 text-center transition-colors",
            isDragging
              ? "border-brand-400 bg-brand-50/60"
              : "border-black/10 bg-gray-50/60 hover:border-brand-300 hover:bg-brand-50/40",
          )}
          type="button"
          onClick={() => inputRef.current?.click()}
          {...dropHandlers}
        >
          <IconTile size="lg" tone="brand">
            <ImagePlus size={22} />
          </IconTile>
          <div>
            <p className="text-sm font-medium text-ink">{hint}</p>
            {subHint && (
              <p className="mt-0.5 text-xs text-gray-500">{subHint}</p>
            )}
          </div>
        </button>
      )}
    </div>
  );
};
