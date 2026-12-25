import { HeroUIProvider } from "@heroui/system";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/shared/api/axios", () => ({
  requester: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));
vi.mock("react-i18next", () => ({
  initReactI18next: { type: "3rdParty", init: () => {} },
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params?.names
        ? `${key}: ${params.names}`
        : params?.total !== undefined
          ? `${key} ${params.correct ?? params.answered} из ${params.total}`
          : key,
  }),
}));

import { AssignGameModal } from "./AssignGameModal";
import { CreateGameModal } from "./CreateGameModal";
import { EditGameModal } from "./EditGameModal";

import { requester } from "@/shared/api/axios";
import { Game } from "@/shared/api/games/types";

const get = vi.mocked(requester.get);
const patch = vi.mocked(requester.patch);
const post = vi.mocked(requester.post);

const aida = { id: 12, full_name: "Аида", username: "aida" };
const timur = { id: 15, full_name: "Тимур", username: "timur" };
const game = { id: "g-1", name: "Звук Р", allowed_users_info: [] };

/** `given` — who has the game now, the list on the page may be older. */
const serve = (given: unknown) =>
  get.mockImplementation(async (url: string) => ({
    data: url.startsWith("/web-admin/games/")
      ? { ...game, allowed_users_info: given }
      : { count: 2, next: null, previous: null, results: [aida, timur] },
  }));

const wrap = (ui: React.ReactNode) =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <HeroUIProvider disableAnimation>{ui}</HeroUIProvider>
    </QueryClientProvider>,
  );

const open = () => {
  const onClose = vi.fn();

  wrap(
    <AssignGameModal isOpen game={game as unknown as Game} onClose={onClose} />,
  );

  return onClose;
};

const button = (name: string) =>
  screen.getByRole("button", { name }) as HTMLButtonElement;

beforeEach(() => {
  vi.clearAllMocks();
  patch.mockResolvedValue({ data: {} });
  post.mockResolvedValue({ data: {} });
});

describe("AssignGameModal", () => {
  it("keeps those who already have the game and sends nothing but the list", async () => {
    serve([aida]);
    const onClose = open();

    const row = await screen.findByRole("checkbox", { name: "Аида" });

    expect(row.getAttribute("aria-checked")).toBe("true");
    expect(button("games.homework.assign").disabled).toBe(true);

    fireEvent.click(screen.getByRole("checkbox", { name: "Тимур" }));
    fireEvent.click(button("games.homework.assign"));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(patch.mock.calls).toEqual([
      ["/web-admin/games/g-1/", { allowed_users: [12, 15] }],
    ]);
  });

  it("warns about a student who loses the game", async () => {
    serve([aida, timur]);
    open();

    fireEvent.click(await screen.findByRole("checkbox", { name: "Аида" }));
    expect(screen.getByRole("status").textContent).toContain("Аида");
    fireEvent.click(button("common.save"));

    await waitFor(() =>
      expect(patch.mock.calls).toEqual([
        ["/web-admin/games/g-1/", { allowed_users: [15] }],
      ]),
    );
  });

  it("saves nothing while it is unknown who has the game", async () => {
    serve("Аида");
    open();

    await screen.findByText("games.homework.unknownGiven");
    expect(button("games.homework.assign").disabled).toBe(true);
    expect(screen.queryByRole("checkbox")).toBeNull();
  });
});

describe("homework progress", () => {
  it("shows how each student is doing", async () => {
    get.mockImplementation(async (url: string) => ({
      data: url.startsWith("/web-admin/games/")
        ? {
            ...game,
            questions: [{}, {}, {}, {}, {}],
            allowed_users_info: [
              { ...aida, status: "completed", answered: 5, correct: 3 },
              { ...timur, status: "in_progress", answered: 2, correct: 1 },
            ],
          }
        : { count: 0, next: null, previous: null, results: [] },
    }));
    open();

    const list = await screen.findByRole("list", {
      name: "games.homework.givenLabel",
    });
    const rows = [...list.querySelectorAll("li")].map((li) => li.textContent);

    expect(rows).toEqual([
      "Аидаgames.homework.result 3 из 5games.homework.done",
      "Тимурgames.homework.answered 2 из 5games.homework.started",
    ]);
  });
});

describe("EditGameModal", () => {
  it("saves a question with three answers", async () => {
    const answers = [1, 2, 3].map((n) => ({
      id: `a${n}`,
      name: `Ответ ${n}`,
      is_correct: n === 1,
    }));

    wrap(
      <EditGameModal
        isOpen
        game={
          {
            ...game,
            game_type: "Quiz",
            theme: "Звуки",
            questions: [{ id: "q1", name: "Где рыба?", answers }],
          } as unknown as Game
        }
        onClose={vi.fn()}
      />,
    );
    await screen.findByDisplayValue("Ответ 3");
    expect(screen.queryByPlaceholderText("4 вариант")).toBeNull();
    fireEvent.click(screen.getAllByRole("radio").slice(-3)[1]);
    fireEvent.click(button("common.save"));

    await waitFor(() => expect(patch).toHaveBeenCalled());
    const sent = JSON.parse(
      (patch.mock.calls[0][1] as FormData).get("data") as string,
    );

    expect(sent.questions).toEqual([
      {
        id: "q1",
        name: "Где рыба?",
        answers: answers.map((a, i) => ({ ...a, is_correct: i === 1 })),
      },
    ]);
    expect(sent).not.toHaveProperty("allowed_users");
  });
});

describe("CreateGameModal", () => {
  it("gives the new game to the chosen students", async () => {
    serve([]);
    wrap(<CreateGameModal isOpen onClose={vi.fn()} />);

    fireEvent.change(screen.getByPlaceholderText("Игра 1"), {
      target: { value: "Звук Р" },
    });
    fireEvent.change(screen.getByPlaceholderText("Введите тему"), {
      target: { value: "Звуки" },
    });
    fireEvent.change(screen.getByPlaceholderText("Введите вопрос"), {
      target: { value: "Где рыба?" },
    });
    for (const n of [1, 2, 3, 4])
      fireEvent.change(screen.getByPlaceholderText(`${n} вариант`), {
        target: { value: `Ответ ${n}` },
      });
    fireEvent.click(screen.getAllByRole("radio").slice(-4)[0]);
    fireEvent.click(await screen.findByRole("checkbox", { name: "Тимур" }));
    fireEvent.click(button("games.createModal.submit"));

    await waitFor(() => expect(post).toHaveBeenCalled());
    expect(post.mock.calls[0][1]).toMatchObject({
      name: "Звук Р",
      allowed_users: [15],
    });
  });
});
