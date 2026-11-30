import type { DragEvent, ReactNode } from "react";

import { cn } from "@heroui/theme";
import { AudioLines, ImagePlus, Music, RefreshCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Btn, IconTile } from "@/shared/ui/kit";

interface GameMediaFieldProps {
  kind: "image" | "audio";
  /** File picked in this session (not uploaded yet). */
  file: File | null;
  /** Media already on the server (edit mode). */
  existingUrl?: string | null;
  title: ReactNode;
  hint: ReactNode;
  /** Caption shown when only the server copy exists. */
  existingHint?: ReactNode;
  replaceLabel: string;
  invalid?: boolean;
  onFile: (file: File) => void;
}

/**
 * Question picture / audio picker: dashed drop row when empty, a preview row
 * (thumbnail or player) with a "replace" button once something is chosen.
 */
export const GameMediaField = ({
  kind,
  file,
  existingUrl,
  title,
  hint,
  existingHint,
  replaceLabel,
  invalid,
  onFile,
}: GameMediaFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileUrl, setFileUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setFileUrl(null);

      return;
    }
    const url = URL.createObjectURL(file);

    setFileUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  const accept = kind === "image" ? "image/*" : "audio/*";
  const src = fileUrl ?? existingUrl ?? null;
  const open = () => inputRef.current?.click();

  const pick = (picked?: File | null) => {
    if (picked && picked.type.startsWith(`${kind}/`)) onFile(picked);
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
    <>
      <input
        ref={inputRef}
        accept={accept}
        className="hidden"
        type="file"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {src ? (
        <div
          className={cn(
            "flex items-center gap-3 rounded-2xl border bg-white p-3",
            isDragging ? "border-brand-400" : "border-black/[0.06]",
          )}
          {...dropHandlers}
        >
          {kind === "image" ? (
            <img
              alt=""
              className="h-16 w-16 shrink-0 rounded-xl bg-gray-50 object-cover"
              src={src}
            />
          ) : (
            <IconTile tone="violet">
              <AudioLines size={20} />
            </IconTile>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink">
              {file ? file.name : existingHint}
            </p>
            {kind === "audio" && (
              <audio controls className="mt-1.5 h-8 w-full max-w-xs" src={src}>
                <track kind="captions" />
              </audio>
            )}
          </div>
          <Btn
            isIconOnly
            aria-label={replaceLabel}
            size="sm"
            tone="outline"
            onPress={open}
          >
            <RefreshCw size={14} />
          </Btn>
        </div>
      ) : (
        <button
          className={cn(
            "flex w-full items-center gap-3 rounded-2xl border-2 border-dashed p-4 text-left transition-colors",
            invalid
              ? "border-rose-300 bg-rose-50/60"
              : isDragging
                ? "border-brand-400 bg-brand-50/60"
                : "border-black/10 bg-white hover:border-brand-300 hover:bg-brand-50/40",
          )}
          type="button"
          onClick={open}
          {...dropHandlers}
        >
          <IconTile tone={invalid ? "rose" : "brand"}>
            {kind === "image" ? <ImagePlus size={20} /> : <Music size={20} />}
          </IconTile>
          <div className="min-w-0">
            <p className="text-sm font-medium text-ink">{title}</p>
            <p className="mt-0.5 text-xs text-gray-500">{hint}</p>
          </div>
        </button>
      )}
    </>
  );
};
