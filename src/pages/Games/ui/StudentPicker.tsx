import { Spinner } from "@heroui/spinner";
import { cn } from "@heroui/theme";
import { Check, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { displayPhone } from "@/shared/lib/phone";
import { useDebouncedValue } from "@/shared/lib/useDebouncedValue";
import { useStudentOptions } from "@/shared/services/students/useStudents";
import { Btn, SearchInput } from "@/shared/ui/kit";
import { UserAvatar } from "@/shared/ui/UserAvatar";

export interface PickedStudent {
  id: number;
  name: string;
}

export interface StudentProgress {
  badge: ReactNode;
  note?: string;
}

interface StudentPickerProps {
  value: PickedStudent[];
  onChange: (value: PickedStudent[]) => void;
  /** Homework progress by student id: such a student gets a row, not a chip. */
  progress?: Map<number, StudentProgress>;
}

/** Search and tick students; the ticked ones stay above the list. */
export const StudentPicker = ({
  value,
  onChange,
  progress,
}: StudentPickerProps) => {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const search = useDebouncedValue(query.trim());
  const {
    data,
    isLoading,
    isError,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useStudentOptions(search);

  const students = data?.pages.flatMap((page) => page.results) ?? [];
  const pickedIds = new Set(value.map((s) => s.id));

  const toggle = (student: PickedStudent) =>
    onChange(
      pickedIds.has(student.id)
        ? value.filter((s) => s.id !== student.id)
        : [...value, student],
    );

  const withProgress = value.filter((s) => progress?.has(s.id));
  const chips = value.filter((s) => !progress?.has(s.id));

  const removeButton = (student: PickedStudent, className: string) => (
    <button
      aria-label={t("games.homework.remove", { name: student.name })}
      className={cn(
        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors",
        className,
      )}
      type="button"
      onClick={() => toggle(student)}
    >
      <X size={14} />
    </button>
  );

  return (
    <div className="flex flex-col gap-3">
      {withProgress.length > 0 && (
        <ul
          aria-label={t("games.homework.givenLabel")}
          className="flex max-h-44 flex-col gap-1.5 overflow-y-auto"
        >
          {withProgress.map((student) => (
            <li
              key={student.id}
              className="flex items-center gap-2 rounded-xl border border-black/[0.06] bg-white py-2 pl-3 pr-2"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-ink">
                  {student.name}
                </span>
                {progress?.get(student.id)?.note && (
                  <span className="block truncate text-xs text-gray-500 tabular-nums">
                    {progress.get(student.id)?.note}
                  </span>
                )}
              </span>
              {progress?.get(student.id)?.badge}
              {removeButton(student, "text-gray-400 hover:bg-black/5")}
            </li>
          ))}
        </ul>
      )}

      {chips.length > 0 && (
        <ul
          aria-label={t("games.homework.selected")}
          className="flex max-h-28 flex-wrap gap-2 overflow-y-auto"
        >
          {chips.map((student) => (
            <li
              key={student.id}
              className="inline-flex max-w-full items-center gap-1 rounded-full bg-sky-100 py-1 pl-3 pr-1 text-sm font-medium text-sky-800"
            >
              <span className="truncate">{student.name}</span>
              {removeButton(student, "hover:bg-white/70")}
            </li>
          ))}
        </ul>
      )}

      <SearchInput
        aria-label={t("games.homework.search")}
        className="sm:max-w-none"
        placeholder={t("games.homework.search")}
        value={query}
        onValueChange={setQuery}
      />

      <div className="max-h-72 overflow-y-auto rounded-xl border border-black/[0.06] bg-white p-1.5">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Spinner color="primary" size="sm" />
          </div>
        ) : isError && students.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-4 py-6 text-center text-sm text-gray-500">
            {t("common.loadErrorTitle")}
            <Btn size="sm" tone="outline" onPress={() => refetch()}>
              {t("common.retry")}
            </Btn>
          </div>
        ) : students.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-gray-500">
            {t(
              search ? "games.homework.notFound" : "games.homework.noStudents",
            )}
          </p>
        ) : (
          <>
            {students.map((student) => {
              const name = student.full_name || student.username;
              const picked = pickedIds.has(student.id);

              return (
                <button
                  key={student.id}
                  aria-checked={picked}
                  aria-label={name}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors",
                    picked ? "bg-brand-50" : "hover:bg-canvas",
                  )}
                  role="checkbox"
                  type="button"
                  onClick={() => toggle({ id: student.id, name })}
                >
                  <UserAvatar name={name} size="sm" src={student.avatar} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">
                      {name}
                    </span>
                    <span className="block truncate text-xs text-gray-500 tabular-nums">
                      {displayPhone(student.phone_number || student.username)}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors",
                      picked
                        ? "border-brand-500 bg-brand-500 text-white"
                        : "border-black/15",
                    )}
                  >
                    {picked && <Check size={12} strokeWidth={3.5} />}
                  </span>
                </button>
              );
            })}
            {hasNextPage && (
              <Btn
                className="mt-1 w-full"
                isLoading={isFetchingNextPage}
                size="sm"
                tone="ghost"
                onPress={() => fetchNextPage()}
              >
                {t("games.homework.more")}
              </Btn>
            )}
          </>
        )}
      </div>
    </div>
  );
};
