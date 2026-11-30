import type { DragEvent, ReactNode } from "react";

import { cn } from "@heroui/theme";
import { FileText, FileUp, X } from "lucide-react";
import { useRef, useState } from "react";

import { Btn, IconTile } from "@/shared/ui/kit";

export const PRESENTATION_ACCEPT = ".pdf,.ppt,.pptx";

const ACCEPTED_EXT = PRESENTATION_ACCEPT.split(",");

interface PresentationFileFieldProps {
  label: ReactNode;
  hint: ReactNode;
  subHint?: ReactNode;
  /** Name of the chosen (or already uploaded) file. */
  fileName: string | null;
  removeLabel: string;
  onFile: (file: File) => void;
  onRemove: () => void;
}

/** Dashed drop area for a PDF / PowerPoint file; collapses to a file row once chosen. */
export const PresentationFileField = ({
  label,
  hint,
  subHint,
  fileName,
  removeLabel,
  onFile,
  onRemove,
}: PresentationFileFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const pick = (file?: File | null) => {
    if (!file) return;
    const name = file.name.toLowerCase();

    if (ACCEPTED_EXT.some((ext) => name.endsWith(ext))) onFile(file);
  };

  const ext = fileName?.split(".").pop()?.toUpperCase();

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-ink">{label}</span>
      <input
        ref={inputRef}
        accept={PRESENTATION_ACCEPT}
        className="hidden"
        type="file"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {fileName ? (
        <div className="flex items-center gap-3 rounded-2xl border border-black/[0.06] bg-gray-50/70 p-3">
          <IconTile tone="sky">
            <FileText size={20} />
          </IconTile>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink">{fileName}</p>
            {ext && <p className="text-xs text-gray-500">{ext}</p>}
          </div>
          <Btn
            isIconOnly
            aria-label={removeLabel}
            size="sm"
            tone="ghost"
            onPress={onRemove}
          >
            <X size={16} />
          </Btn>
        </div>
      ) : (
        <button
          className={cn(
            "flex w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors",
            isDragging
              ? "border-brand-400 bg-brand-50/60"
              : "border-black/10 bg-gray-50/60 hover:border-brand-300 hover:bg-brand-50/40",
          )}
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragLeave={() => setIsDragging(false)}
          onDragOver={(e: DragEvent) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDrop={(e: DragEvent) => {
            e.preventDefault();
            setIsDragging(false);
            pick(e.dataTransfer.files?.[0]);
          }}
        >
          <IconTile size="lg" tone="brand">
            <FileUp size={22} />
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
