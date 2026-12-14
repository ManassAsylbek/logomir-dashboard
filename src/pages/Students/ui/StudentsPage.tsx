import { cn } from "@heroui/theme";
import { CalendarPlus, ChevronRight, UserPlus, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";

import EnrollStudentModal from "./EnrollStudentModal";

import { normalizeGender, type Student } from "@/shared/api/students/types";
import {
  getRouteClientBooking,
  getRouteStudentProfile,
} from "@/shared/const/router";
import { displayPhone } from "@/shared/lib/phone";
import { useDebouncedValue } from "@/shared/lib/useDebouncedValue";
import { useStudents } from "@/shared/services/students/useStudents";
import {
  AccentIcon,
  Btn,
  DataTable,
  MobileCard,
  MobileList,
  Panel,
  SearchInput,
  Td,
  Th,
  Toolbar,
  Row,
  openHref,
} from "@/shared/ui/kit";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Pager } from "@/shared/ui/Pager";
import { QueryState } from "@/shared/ui/QueryState";
import { UserAvatar } from "@/shared/ui/UserAvatar";
import { useAccess } from "@/shared/services/user/useAccess";

/** Name substring, or 3+ digits anywhere in the phone/login. */
const matches = (s: Student, q: string) => {
  const digits = q.replace(/\D/g, "");

  return [s.full_name, s.username, s.phone_number]
    .filter(Boolean)
    .some(
      (v) =>
        v.toLowerCase().includes(q) ||
        (digits.length >= 3 && v.replace(/\D/g, "").includes(digits)),
    );
};

export default function StudentsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [enrollStudent, setEnrollStudent] = useState<Student | null>(null);
  const search = useDebouncedValue(searchQuery.trim());
  const { seesAll } = useAccess();

  const { data, isLoading, isError, isFetching, refetch } = useStudents(
    page,
    search || undefined,
  );

  // Also filter locally, in case the backend ignores `search`.
  const students = useMemo(() => {
    const list = data?.results ?? [];
    const q = search.toLowerCase();

    return q ? list.filter((s) => matches(s, q)) : list;
  }, [data, search]);

  /** Values shared by the table row (md+) and the phone card. */
  const toRow = (student: Student) => {
    const profileHref = getRouteStudentProfile(String(student.id));
    const gender = normalizeGender(student.gender);

    return {
      student,
      profileHref,
      name: student.full_name || student.username,
      phone: displayPhone(student.phone_number || student.username) || "—",
      age: student.age ? `${student.age} ${t("students.years")}` : "—",
      gender:
        gender === "Male"
          ? t("students.male")
          : gender === "Female"
            ? t("students.female")
            : "—",
      actions: (
        <>
          <Btn
            size="sm"
            startContent={<CalendarPlus size={14} />}
            tone="outline"
            onPress={() => setEnrollStudent(student)}
          >
            {t("students.enroll")}
          </Btn>
          <Btn
            as={Link}
            endContent={<ChevronRight size={14} />}
            size="sm"
            tone="soft"
            {...{ to: profileHref, state: { student } }}
          >
            {t("students.open")}
          </Btn>
        </>
      ),
    };
  };
  const rows = students.map(toRow);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        actions={
          // Booking a new client sells a tariff: admin only.
          seesAll && (
            <Btn
              as={Link}
              endContent={
                <AccentIcon>
                  <UserPlus size={15} />
                </AccentIcon>
              }
              tone="dark"
              // Btn is typed as a button; `as={Link}` forwards `to`.
              {...{ to: getRouteClientBooking() }}
            >
              {t("nav.clientBooking")}
            </Btn>
          )
        }
        subtitle={
          typeof data?.count === "number"
            ? t("common.totalItems", { count: data.count })
            : undefined
        }
        title={t("students.title")}
      />

      <Toolbar>
        <SearchInput
          aria-label={t("students.searchPlaceholder")}
          className="lg:max-w-sm"
          placeholder={t("students.searchPlaceholder")}
          value={searchQuery}
          onClear={() => setSearchQuery("")}
          onValueChange={(v) => {
            setSearchQuery(v);
            setPage(1);
          }}
        />
      </Toolbar>

      <Panel flush>
        <QueryState
          emptyIcon={<Users size={22} />}
          emptyText={!seesAll && !search ? t("students.emptyOwn") : undefined}
          emptyTitle={
            !seesAll && !search
              ? t("students.emptyOwnTitle")
              : t("students.notFound")
          }
          isEmpty={students.length === 0}
          isError={isError}
          isLoading={isLoading}
          onRetry={() => refetch()}
        >
          <DataTable
            className={cn(
              "hidden transition-opacity md:block",
              isFetching && "opacity-60",
            )}
            minWidth={680}
          >
            <thead>
              <tr>
                <Th>{t("students.name")}</Th>
                <Th>{t("students.phone")}</Th>
                <Th>{t("students.age")}</Th>
                <Th>{t("students.gender")}</Th>
                <Th>
                  <span className="sr-only">{t("students.open")}</span>
                </Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <Row
                  key={row.student.id}
                  onOpen={(e) =>
                    openHref(e, row.profileHref, () =>
                      navigate(row.profileHref, {
                        state: { student: row.student },
                      }),
                    )
                  }
                >
                  <Td>
                    <Link
                      className="group flex min-w-0 items-center gap-3"
                      state={{ student: row.student }}
                      to={row.profileHref}
                    >
                      <UserAvatar
                        name={row.student.full_name}
                        size="sm"
                        src={row.student.avatar}
                      />
                      <span className="truncate font-medium text-ink transition-colors group-hover:text-brand-700">
                        {row.name}
                      </span>
                    </Link>
                  </Td>
                  <Td className="whitespace-nowrap tabular-nums">
                    {row.phone}
                  </Td>
                  <Td className="whitespace-nowrap tabular-nums">{row.age}</Td>
                  <Td>{row.gender}</Td>
                  <Td>
                    <div className="flex justify-end gap-2">{row.actions}</div>
                  </Td>
                </Row>
              ))}
            </tbody>
          </DataTable>

          <MobileList
            className={cn(
              "transition-opacity md:hidden",
              isFetching && "opacity-60",
            )}
          >
            {rows.map((row) => (
              <MobileCard
                key={row.student.id}
                actions={row.actions}
                leading={
                  <UserAvatar
                    name={row.student.full_name}
                    size="md"
                    src={row.student.avatar}
                  />
                }
                meta={[
                  { label: t("students.age"), value: row.age },
                  { label: t("students.gender"), value: row.gender },
                ]}
                subtitle={<span className="tabular-nums">{row.phone}</span>}
                title={row.name}
                onPress={() =>
                  navigate(row.profileHref, { state: { student: row.student } })
                }
              />
            ))}
          </MobileList>
        </QueryState>
      </Panel>

      <Pager
        hasNext={Boolean(data?.next)}
        hasPrev={Boolean(data?.previous)}
        isFetching={isFetching}
        page={page}
        pageItems={data?.results?.length}
        total={data?.count}
        onPageChange={setPage}
      />

      <EnrollStudentModal
        isOpen={enrollStudent !== null}
        student={enrollStudent}
        onClose={() => setEnrollStudent(null)}
      />
    </div>
  );
}
