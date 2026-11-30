import {
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
} from "@heroui/dropdown";
import { Gamepad2, MoreVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { CreateGameModal } from "./CreateGameModal";
import { EditGameModal } from "./EditGameModal";

import { Game, GAME_TYPE_LABELS, GameType } from "@/shared/api/games/types";
import { useDeleteGame } from "@/shared/services/games/useDeleteGame";
import { useGames } from "@/shared/services/games/useGames";
import { ConfirmModal } from "@/shared/ui/ConfirmModal";
import {
  Btn,
  DataTable,
  IconTile,
  Panel,
  SearchInput,
  StatusBadge,
  Td,
  Th,
  Toolbar,
  TR,
  type Tone,
} from "@/shared/ui/kit";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Pager } from "@/shared/ui/Pager";
import { QueryState } from "@/shared/ui/QueryState";

const GAME_TYPE_TONE: Record<GameType, Tone> = {
  [GameType.Quiz]: "sky",
  [GameType.AudioSentenceOrdering]: "violet",
};

export default function GamesPage() {
  const { t } = useTranslation();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [gameToDelete, setGameToDelete] = useState<string | null>(null);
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

  const filteredGames = gamesData?.results?.filter((game) =>
    game.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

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
            <DataTable minWidth={720}>
              <thead>
                <tr>
                  <Th>{t("games.gameName")}</Th>
                  <Th>{t("games.theme")}</Th>
                  <Th className="text-right">{t("games.questionsCount")}</Th>
                  <Th>{t("games.gameType")}</Th>
                  <Th className="w-px">
                    <span className="sr-only">{t("games.actions")}</span>
                  </Th>
                </tr>
              </thead>
              <tbody>
                {filteredGames?.map((game) => (
                  <tr key={game.id} className={TR}>
                    <Td>
                      <div className="flex items-center gap-3">
                        <IconTile size="sm" tone="brand">
                          <Gamepad2 size={16} />
                        </IconTile>
                        <span className="font-medium text-ink">
                          {game.name}
                        </span>
                      </div>
                    </Td>
                    <Td className="text-gray-500">{game.theme || "—"}</Td>
                    <Td className="text-right tabular-nums">
                      {game.questions?.length || 0}
                    </Td>
                    <Td>
                      <StatusBadge
                        tone={
                          GAME_TYPE_TONE[game.game_type as GameType] ?? "gray"
                        }
                      >
                        {GAME_TYPE_LABELS[game.game_type as GameType] ??
                          game.game_type}
                      </StatusBadge>
                    </Td>
                    <Td className="text-right">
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
                    </Td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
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
