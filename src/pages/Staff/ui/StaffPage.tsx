import type { StaffListParams, StaffMember } from "@/shared/api/staff";

import {
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
} from "@heroui/dropdown";
import {
  Ban,
  Clock,
  KeyRound,
  MoreVertical,
  Pencil,
  Plus,
  ShieldCheck,
  ShieldOff,
  Stethoscope,
  UserCog,
} from "lucide-react";
import { useState } from "react";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";

import StaffFormModal from "./StaffFormModal";
import StaffPasswordModal from "./StaffPasswordModal";
import {
  STAFF_ROLE_TONE,
  staffError,
  staffName,
  staffRoleLabel,
} from "./staffView";

import { formatDate } from "@/shared/lib/date";
import { isAdminUser } from "@/shared/lib/session";
import { useDebouncedValue } from "@/shared/lib/useDebouncedValue";
import {
  isStaffApiMissing,
  useStaffList,
  useUpdateStaff,
} from "@/shared/services/staff/useStaff";
import useUser from "@/shared/services/user/useUser";
import { ConfirmModal } from "@/shared/ui/ConfirmModal";
import {
  Btn,
  DataTable,
  IconTile,
  MobileCard,
  MobileList,
  Panel,
  Row,
  SearchInput,
  Segmented,
  StatusBadge,
  Td,
  Th,
  Toolbar,
} from "@/shared/ui/kit";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Pager } from "@/shared/ui/Pager";
import { QueryState } from "@/shared/ui/QueryState";
import { UserAvatar } from "@/shared/ui/UserAvatar";

type RoleFilter = "all" | "admin" | "therapist";
type StatusFilter = "all" | "active" | "blocked";

/** Admin/manager only. Staff accounts: create, edit, block, new password. */
export default function StaffPage() {
  const { t } = useTranslation();
  const { data: me, isLoading: meLoading } = useUser();
  const isAdmin = isAdminUser(me);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim(), 350);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editMember, setEditMember] = useState<StaffMember | null>(null);
  const [passwordMember, setPasswordMember] = useState<StaffMember | null>(
    null,
  );
  const [toggleMember, setToggleMember] = useState<StaffMember | null>(null);

  const params: StaffListParams = {
    page,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(roleFilter !== "all" ? { role: roleFilter } : {}),
    ...(statusFilter !== "all" ? { is_active: statusFilter === "active" } : {}),
  };
  const { data, isLoading, isError, error, isFetching, refetch } = useStaffList(
    params,
    { enabled: isAdmin },
  );
  const updateStaff = useUpdateStaff();

  const resetPage =
    <T,>(setter: (v: T) => void) =>
    (v: T) => {
      setter(v);
      setPage(1);
    };

  const openCreate = () => {
    setEditMember(null);
    setFormOpen(true);
  };
  const openEdit = (m: StaffMember) => {
    setEditMember(m);
    setFormOpen(true);
  };

  const confirmToggle = () => {
    if (!toggleMember) return;
    const blocking = toggleMember.is_active;

    updateStaff.mutate(
      { id: toggleMember.id, data: { is_active: !blocking } },
      {
        onSuccess: () => {
          toast.success(
            blocking ? t("staff.toast.blocked") : t("staff.toast.unblocked"),
          );
          setToggleMember(null);
        },
        onError: (e) => toast.error(staffError(e, t).message),
      },
    );
  };

  // ── Access ────────────────────────────────────────────────────────────
  if (meLoading) return null;
  if (!isAdmin) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader subtitle={t("staff.subtitle")} title={t("staff.title")} />
        <Panel>
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <IconTile tone="gray">
              <ShieldOff size={20} />
            </IconTile>
            <p className="font-semibold text-ink">{t("staff.noAccessTitle")}</p>
            <p className="max-w-sm text-sm text-gray-500">
              {t("staff.noAccessText")}
            </p>
          </div>
        </Panel>
      </div>
    );
  }

  const apiMissing = isError && isStaffApiMissing(error);
  const members = data?.results ?? [];
  const hasFilters =
    Boolean(debouncedSearch) || roleFilter !== "all" || statusFilter !== "all";

  // Shared by the table row (md+) and the phone card.
  const rows = members.map((m) => {
    const isSelf = m.id === me?.id;
    const roleTone = STAFF_ROLE_TONE[m.roles ?? ""] ?? "gray";

    return {
      m,
      isSelf,
      name: staffName(m),
      login:
        m.phone_number && m.phone_number === m.username
          ? `+${m.phone_number}`
          : m.username,
      roleBadge: (
        <StatusBadge dot={false} tone={roleTone}>
          {staffRoleLabel(m, t)}
        </StatusBadge>
      ),
      statusBadge: m.is_active ? (
        <StatusBadge tone="green">{t("staff.active")}</StatusBadge>
      ) : (
        <StatusBadge tone="rose">{t("staff.blocked")}</StatusBadge>
      ),
      specialist: m.specialist ? (
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <Stethoscope className="shrink-0 text-brand-600" size={14} />
          <span
            className="truncate"
            title={[m.specialist.full_name, m.specialist.branch_name]
              .filter(Boolean)
              .join(" · ")}
          >
            {/* The profile usually carries the same name: show the branch. */}
            {m.specialist.full_name?.trim() === staffName(m)
              ? m.specialist.branch_name || m.specialist.full_name
              : [m.specialist.full_name, m.specialist.branch_name]
                  .filter(Boolean)
                  .join(" · ")}
          </span>
        </span>
      ) : (
        <span className="text-gray-400">—</span>
      ),
      menu: (
        <Dropdown placement="bottom-end">
          <DropdownTrigger>
            <Btn
              isIconOnly
              aria-label={t("staff.actions")}
              size="sm"
              tone="ghost"
            >
              <MoreVertical size={16} />
            </Btn>
          </DropdownTrigger>
          <DropdownMenu
            aria-label={t("staff.actions")}
            disabledKeys={isSelf ? ["toggle"] : []}
          >
            <DropdownItem
              key="edit"
              startContent={<Pencil size={16} />}
              onPress={() => openEdit(m)}
            >
              {t("staff.edit")}
            </DropdownItem>
            <DropdownItem
              key="password"
              startContent={<KeyRound size={16} />}
              onPress={() => setPasswordMember(m)}
            >
              {t("staff.newPassword")}
            </DropdownItem>
            <DropdownItem
              key="toggle"
              className={m.is_active ? "text-danger" : undefined}
              color={m.is_active ? "danger" : "default"}
              startContent={
                m.is_active ? <Ban size={16} /> : <ShieldCheck size={16} />
              }
              onPress={() => setToggleMember(m)}
            >
              {m.is_active ? t("staff.block") : t("staff.unblock")}
            </DropdownItem>
          </DropdownMenu>
        </Dropdown>
      ),
    };
  });

  return (
    <>
      <div className="flex flex-col gap-6">
        <PageHeader
          actions={
            !apiMissing && (
              <Btn
                startContent={<Plus size={18} />}
                tone="dark"
                onPress={openCreate}
              >
                {t("staff.add")}
              </Btn>
            )
          }
          subtitle={t("staff.subtitle")}
          title={t("staff.title")}
        />

        {apiMissing ? (
          <Panel>
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <IconTile tone="amber">
                <Clock size={20} />
              </IconTile>
              <p className="font-semibold text-ink">
                {t("staff.apiMissingTitle")}
              </p>
              <p className="max-w-md text-sm text-gray-500">
                {t("staff.apiMissingText")}
              </p>
            </div>
          </Panel>
        ) : (
          <>
            <Toolbar>
              <SearchInput
                placeholder={t("staff.search")}
                value={search}
                onValueChange={resetPage(setSearch)}
              />
              <Segmented<RoleFilter>
                options={[
                  { key: "all", label: t("staff.filterAll") },
                  { key: "admin", label: t("staff.filterAdmins") },
                  { key: "therapist", label: t("staff.filterEmployees") },
                ]}
                value={roleFilter}
                onChange={resetPage(setRoleFilter)}
              />
              <Segmented<StatusFilter>
                options={[
                  { key: "all", label: t("staff.filterAnyStatus") },
                  { key: "active", label: t("staff.filterActive") },
                  { key: "blocked", label: t("staff.filterBlocked") },
                ]}
                size="sm"
                value={statusFilter}
                onChange={resetPage(setStatusFilter)}
              />
            </Toolbar>

            <Panel flush>
              <QueryState
                emptyAction={
                  !hasFilters ? (
                    <Btn
                      startContent={<Plus size={16} />}
                      tone="dark"
                      onPress={openCreate}
                    >
                      {t("staff.add")}
                    </Btn>
                  ) : undefined
                }
                emptyIcon={<UserCog size={22} />}
                emptyText={hasFilters ? undefined : t("staff.emptyText")}
                emptyTitle={
                  hasFilters ? t("staff.notFound") : t("staff.emptyTitle")
                }
                isEmpty={members.length === 0}
                isError={isError}
                isLoading={isLoading}
                onRetry={() => refetch()}
              >
                <DataTable
                  className={`hidden transition-opacity md:block ${isFetching ? "opacity-60" : ""}`}
                  minWidth={640}
                >
                  <thead>
                    <tr>
                      <Th>{t("staff.colMember")}</Th>
                      <Th>{t("staff.colRole")}</Th>
                      <Th className="hidden xl:table-cell">
                        {t("staff.colSpecialist")}
                      </Th>
                      <Th>{t("staff.colStatus")}</Th>
                      <Th className="hidden 2xl:table-cell">
                        {t("staff.colCreated")}
                      </Th>
                      <Th className="w-px">
                        <span className="sr-only">{t("staff.actions")}</span>
                      </Th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <Row key={row.m.id} onOpen={() => openEdit(row.m)}>
                        <Td className="max-w-[280px]">
                          <div className="flex min-w-0 items-center gap-3">
                            <UserAvatar name={row.name} size="sm" />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="truncate font-medium text-ink">
                                  {row.name}
                                </span>
                                {row.isSelf && (
                                  <span className="shrink-0 rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-500">
                                    {t("staff.you")}
                                  </span>
                                )}
                              </div>
                              <div className="truncate text-xs text-gray-500 tabular-nums">
                                {row.login}
                              </div>
                            </div>
                          </div>
                        </Td>
                        <Td>{row.roleBadge}</Td>
                        <Td className="hidden max-w-[240px] xl:table-cell">
                          {row.specialist}
                        </Td>
                        <Td>{row.statusBadge}</Td>
                        <Td className="hidden whitespace-nowrap tabular-nums 2xl:table-cell">
                          {formatDate(row.m.created_at) || "—"}
                        </Td>
                        <Td className="text-right">{row.menu}</Td>
                      </Row>
                    ))}
                  </tbody>
                </DataTable>

                <MobileList
                  className={`transition-opacity md:hidden ${isFetching ? "opacity-60" : ""}`}
                >
                  {rows.map((row) => (
                    <MobileCard
                      key={row.m.id}
                      actions={
                        <>
                          <Btn
                            size="sm"
                            startContent={<KeyRound size={14} />}
                            tone="outline"
                            onPress={() => setPasswordMember(row.m)}
                          >
                            {t("staff.newPassword")}
                          </Btn>
                          {!row.isSelf && (
                            <Btn
                              size="sm"
                              startContent={
                                row.m.is_active ? (
                                  <Ban size={14} />
                                ) : (
                                  <ShieldCheck size={14} />
                                )
                              }
                              tone={row.m.is_active ? "danger" : "soft"}
                              onPress={() => setToggleMember(row.m)}
                            >
                              {row.m.is_active
                                ? t("staff.block")
                                : t("staff.unblock")}
                            </Btn>
                          )}
                        </>
                      }
                      badge={row.statusBadge}
                      leading={<UserAvatar name={row.name} />}
                      meta={[
                        { label: t("staff.colRole"), value: row.roleBadge },
                        {
                          label: t("staff.colSpecialist"),
                          value: row.specialist,
                        },
                      ]}
                      subtitle={
                        <span className="tabular-nums">
                          {row.login}
                          {row.isSelf && ` · ${t("staff.you")}`}
                        </span>
                      }
                      title={row.name}
                      onPress={() => openEdit(row.m)}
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
              pageItems={members.length}
              total={data?.count}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      <StaffFormModal
        hasSupport={me?.can_answer_support !== undefined}
        isOpen={formOpen}
        meId={me?.id}
        member={editMember}
        onClose={() => {
          setFormOpen(false);
          setEditMember(null);
        }}
      />
      <StaffPasswordModal
        member={passwordMember}
        onClose={() => setPasswordMember(null)}
      />
      <ConfirmModal
        confirmText={
          toggleMember?.is_active ? t("staff.block") : t("staff.unblock")
        }
        isLoading={updateStaff.isPending}
        isOpen={Boolean(toggleMember)}
        message={
          toggleMember?.is_active
            ? [
                t("staff.blockMessage"),
                toggleMember.specialist
                  ? t("staff.form.specialistStaysVisible", {
                      name: toggleMember.specialist.full_name ?? "",
                    })
                  : "",
              ]
                .filter(Boolean)
                .join(" ")
            : t("staff.unblockMessage")
        }
        title={
          toggleMember
            ? `${toggleMember.is_active ? t("staff.block") : t("staff.unblock")}: ${staffName(toggleMember)}`
            : undefined
        }
        type={toggleMember?.is_active ? "danger" : "success"}
        onClose={() => setToggleMember(null)}
        onConfirm={confirmToggle}
      />
    </>
  );
}
