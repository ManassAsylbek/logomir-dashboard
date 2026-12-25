import {
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
} from "@heroui/dropdown";
import {
  BookOpenCheck,
  Gamepad2,
  MoreVertical,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { AssignGameModal } from "./AssignGameModal";
import { CreateGameModal } from "./CreateGameModal";
import { EditGameModal } from "./EditGameModal";

import { countDone, getGivenUsers } from "@/pages/Games/lib/homework";
import { Game, GAME_TYPE_LABELS, GameType } from "@/shared/api/games/types";
import { useDeleteGame } from "@/shared/services/games/useDeleteGame";
import { useGames } from "@/shared/services/games/useGames";
import { ConfirmModal } from "@/shared/ui/ConfirmModal";
import {
  Btn,
  DataTable,
  IconTile,
  MobileCard,
  MobileList,
  Panel,
  SearchInput,
  StatusBadge,
  Td,
  Th,
  Toolbar,
  Row,
  type Tone,
} from "@/shared/ui/kit";
import { useAccess } from "@/shared/services/user/useAccess";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Pager } from "@/shared/ui/Pager";
import { QueryState } from "@/shared/ui/QueryState";

const GAME_TYPE_TONE: Record<GameType, Tone> = {
  [GameType.Quiz]: "sky",
  [GameType.AudioSentenceOrdering]: "violet",
};

/** How many students the game is given to. */
const givenCount = (game: Game) => getGivenUsers(game)?.length ?? 0;

/** How many of them have finished it; null — unknown. */
const doneCount = (game: Game) => countDone(getGivenUsers(game) ?? []);

export default function GamesPage() {
  const { t } = useTranslation();
  // Everyone sees every game; a speech therapist changes only their own.
  const { seesAll, meId } = useAccess();
  const canChange = (game: Game) => seesAll || game.creator === meId;
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [gameToDelete, setGameToDelete] = useState<string | null>(null);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [gameToAssign, setGameToAssign] = useState<Game | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const {
    data: gamesData,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useGames(page);
  const { mutate: deleteGame, isPending: isDeleting } = useDeleteGame();

  const handleDeleteClick = (id: string) => {
    setGameToDelete(id);
    setIsConfirmDeleteOpen(true);
  };

  const handleConfirmDelete = () => {
    if (gameToDelete) {
      deleteGame(gameToDelete, {
        onSuccess: () => {
          setIsConfirmDeleteOpen(false);
          setGameToDelete(null);
          if (page > 1 && (gamesData?.results?.length ?? 0) <= 1)
            setPage(page - 1);
        },
      });
    }
  };

  const handleEdit = (game: Game) => {
    setSelectedGame(game);
    setIsEditModalOpen(true);
  };

  const handleAssign = (game: Game) => {
    setGameToAssign(game);
    setIsAssignOpen(true);
  };

  const filteredGames = gamesData?.results?.filter((game) =>
    game.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // Shared by the table row (md+) and the phone card.
  const rows = (filteredGames ?? []).map((game) => ({
    game,
    typeTone: GAME_TYPE_TONE[game.game_type as GameType] ?? "gray",
    typeLabel: GAME_TYPE_LABELS[game.game_type as GameType] ?? game.game_type,
    questionsCount: game.questions?.length || 0,
  }));

  return (
    <>
      <div className="flex flex-col gap-6">
        <PageHeader
          actions={
            <Btn
              startContent={<Plus size={18} />}
              tone="dark"
              onPress={() => setIsCreateModalOpen(true)}
            >
              {t("games.createNew")}
            </Btn>
          }
          subtitle={t("games.subtitle")}
          title={t("games.title")}
        />

        <Toolbar>
          <SearchInput
            placeholder={t("games.search")}
            value={searchQuery}
            onValueChange={setSearchQuery}
          />
        </Toolbar>

        <Panel flush>
          <QueryState
            emptyIcon={<Gamepad2 size={22} />}
            emptyText={!searchQuery ? t("games.emptyText") : undefined}
            emptyTitle={t("games.notFound")}
            isEmpty={!filteredGames || filteredGames.length === 0}
            isError={isError}
            isLoading={isLoading}
            onRetry={() => refetch()}
          >
            <div className="hidden md:block">
              <DataTable minWidth={600}>
                <thead>
                  <tr>
                    <Th>{t("games.gameName")}</Th>
                    <Th className="hidden 2xl:table-cell">
                      {t("games.theme")}
                    </Th>
                    <Th className="hidden whitespace-nowrap text-right lg:table-cell">
                      {t("games.questionsCount")}
                    </Th>
                    <Th className="whitespace-nowrap">{t("games.gameType")}</Th>
                    <Th className="w-px">
                      <span className="sr-only">{t("games.actions")}</span>
                    </Th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ game, typeTone, typeLabel, questionsCount }) => (
                    <Row
                      key={game.id}
                      onOpen={
                        canChange(game) ? () => handleEdit(game) : undefined
                      }
                    >
                      <Td className="w-full max-w-0">
                        <div className="flex min-w-0 items-center gap-3">
                          <IconTile size="sm" tone="brand">
                            <Gamepad2 size={16} />
                          </IconTile>
                          <div className="min-w-0">
                            <span
                              className="block truncate font-medium text-ink"
                              title={game.name}
                            >
                              {game.name}
                            </span>
                            {/* The theme has its own column on wide screens. */}
                            {game.theme && (
                              <span className="block truncate text-xs text-gray-500 2xl:hidden">
                                {game.theme}
                              </span>
                            )}
                          </div>
                        </div>
                      </Td>
                      <Td className="hidden text-gray-500 2xl:table-cell">
                        <span
                          className="block max-w-[14rem] truncate"
                          title={game.theme || undefined}
                        >
                          {game.theme || "—"}
                        </span>
                      </Td>
                      <Td className="hidden text-right tabular-nums lg:table-cell">
                        {questionsCount}
                      </Td>
                      <Td>
                        <StatusBadge tone={typeTone}>{typeLabel}</StatusBadge>
                      </Td>
                      <Td className="whitespace-nowrap text-right">
                        {canChange(game) && (
                          <Btn
                            className="mr-1"
                            size="sm"
                            startContent={<BookOpenCheck size={14} />}
                            title={t("games.homework.assign")}
                            tone={givenCount(game) > 0 ? "soft" : "outline"}
                            onPress={() => handleAssign(game)}
                          >
                            {givenCount(game) === 0
                              ? t("games.homework.assign")
                              : doneCount(game) === null
                                ? t("games.homework.given", {
                                    count: givenCount(game),
                                  })
                                : t("games.homework.doneOf", {
                                    done: doneCount(game),
                                    total: givenCount(game),
                                  })}
                          </Btn>
                        )}
                        {canChange(game) && (
                          <Dropdown placement="bottom-end">
                            <DropdownTrigger>
                              <Btn
                                isIconOnly
                                aria-label={t("games.actions")}
                                size="sm"
                                tone="ghost"
                              >
                                <MoreVertical size={16} />
                              </Btn>
                            </DropdownTrigger>
                            <DropdownMenu aria-label={t("games.actions")}>
                              <DropdownItem
                                key="edit"
                                startContent={<Pencil size={16} />}
                                onPress={() => handleEdit(game)}
                              >
                                {t("games.edit")}
                              </DropdownItem>
                              <DropdownItem
                                key="delete"
                                className="text-danger"
                                color="danger"
                                startContent={<Trash2 size={16} />}
                                onPress={() => handleDeleteClick(game.id)}
                              >
                                {t("games.delete")}
                              </DropdownItem>
                            </DropdownMenu>
                          </Dropdown>
                        )}
                      </Td>
                    </Row>
                  ))}
                </tbody>
              </DataTable>
            </div>

            <MobileList className="md:hidden">
              {rows.map(({ game, typeTone, typeLabel, questionsCount }) => (
                <MobileCard
                  key={game.id}
                  actions={
                    canChange(game) && (
                      <>
                        <Btn
                          className="!basis-full"
                          size="sm"
                          startContent={<BookOpenCheck size={14} />}
                          tone="outline"
                          onPress={() => handleAssign(game)}
                        >
                          {t("games.homework.assign")}
                        </Btn>
                        <Btn
                          size="sm"
                          startContent={<Pencil size={14} />}
                          tone="outline"
                          onPress={() => handleEdit(game)}
                        >
                          {t("games.edit")}
                        </Btn>
                        <Btn
                          size="sm"
                          startContent={<Trash2 size={14} />}
                          tone="danger"
                          onPress={() => handleDeleteClick(game.id)}
                        >
                          {t("games.delete")}
                        </Btn>
                      </>
                    )
                  }
                  badge={
                    // Long type labels would squeeze the title: cap the chip width.
                    <StatusBadge
                      className="max-w-[8.5rem] [&>:first-child]:shrink-0"
                      tone={typeTone}
                    >
                      <span className="truncate" title={typeLabel}>
                        {typeLabel}
                      </span>
                    </StatusBadge>
                  }
                  leading={
                    <IconTile tone="brand">
                      <Gamepad2 size={18} />
                    </IconTile>
                  }
                  meta={[
                    { label: t("games.questionsCount"), value: questionsCount },
                    ...(givenCount(game) > 0
                      ? [
                          {
                            label: t(
                              doneCount(game) === null
                                ? "games.homework.givenLabel"
                                : "games.homework.doneLabel",
                            ),
                            value:
                              doneCount(game) === null
                                ? givenCount(game)
                                : `${doneCount(game)} / ${givenCount(game)}`,
                          },
                        ]
                      : []),
                  ]}
                  subtitle={game.theme || undefined}
                  title={game.name}
                  onPress={canChange(game) ? () => handleEdit(game) : undefined}
                />
              ))}
            </MobileList>
          </QueryState>
        </Panel>

        <Pager
          hasNext={Boolean(gamesData?.next)}
          hasPrev={Boolean(gamesData?.previous)}
          isFetching={isFetching}
          page={page}
          pageItems={gamesData?.results?.length}
          total={gamesData?.count}
          onPageChange={setPage}
        />
      </div>

      <CreateGameModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      <EditGameModal
        game={selectedGame}
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedGame(null);
        }}
      />

      <AssignGameModal
        game={gameToAssign}
        isOpen={isAssignOpen}
        onClose={() => setIsAssignOpen(false)}
      />

      <ConfirmModal
        cancelText={t("common.cancel")}
        confirmText={t("games.deleteConfirm")}
        isLoading={isDeleting}
        isOpen={isConfirmDeleteOpen}
        message={t("games.deleteMessage")}
        title={t("games.deleteTitle")}
        type="danger"
        onClose={() => {
          setIsConfirmDeleteOpen(false);
          setGameToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
