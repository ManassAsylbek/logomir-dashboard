import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("@/shared/api/axios", () => ({
  requester: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
  publicRequester: {
    get: vi.fn(),
  },
}));

import { publicRequester, requester } from "@/shared/api/axios";
import { getBranches } from "@/shared/api/branches/getBranches";
import { getTariffs } from "@/shared/api/tariffs/getTariffs";
import { getUserTariffs } from "@/shared/api/userTariffs/getUserTariffs";
import { createUserTariff } from "@/shared/api/userTariffs/createUserTariff";
import { getLessons } from "@/shared/api/lessons/getLessons";
import { createLesson } from "@/shared/api/lessons/createLesson";
import { createLessonsBulk } from "@/shared/api/lessons/createLessonsBulk";
import { rescheduleLesson } from "@/shared/api/lessons/rescheduleLesson";
import { changeLessonType } from "@/shared/api/lessons/changeLessonType";
import { changeLessonBranch } from "@/shared/api/lessons/changeLessonBranch";
import { deleteLesson } from "@/shared/api/lessons/deleteLesson";
import { getTimeSlots } from "@/shared/api/timeSlots/getTimeSlots";
import {
  createTimeSlot,
  createTimeSlotsBulk,
  deleteTimeSlot,
  deleteTimeSlotsBulk,
  updateTimeSlot,
} from "@/shared/api/timeSlots/manageTimeSlots";
import { updateUserTariff } from "@/shared/api/userTariffs/updateUserTariff";
import { getDashboardAnalytics } from "@/shared/api/analytics/getDashboardAnalytics";
import { getPaymentsAnalytics } from "@/shared/api/analytics/getPaymentsAnalytics";
import { createNews } from "@/shared/api/news/createNews";
import { updateNews } from "@/shared/api/news/updateNews";
import {
  getSupportChats,
  getSupportMessages,
  getSupportUnread,
  markSupportChatRead,
  sendSupportMessage,
} from "@/shared/api/support";
import { startGoogleOauth } from "@/shared/api/google/startOauth";

const get = vi.mocked(requester.get);
const post = vi.mocked(requester.post);
const patch = vi.mocked(requester.patch);
const del = vi.mocked(requester.delete);
const publicGet = vi.mocked(publicRequester.get);

beforeEach(() => {
  vi.clearAllMocks();
  get.mockResolvedValue({ data: {} } as any);
  post.mockResolvedValue({ data: {} } as any);
  patch.mockResolvedValue({ data: {} } as any);
  del.mockResolvedValue({ data: {} } as any);
  publicGet.mockResolvedValue({ data: {} } as any);
});

describe("branches API", () => {
  it("GETs /activity/branches/ with page", async () => {
    await getBranches(2);
    expect(get).toHaveBeenCalledWith("/activity/branches/", {
      params: { page: 2 },
    });
    expect(publicGet).not.toHaveBeenCalled();
  });

  it("uses the token-less client for the landing page", async () => {
    await getBranches(undefined, { isPublic: true });
    expect(publicGet).toHaveBeenCalledWith("/activity/branches/", {
      params: { page: undefined },
    });
    expect(get).not.toHaveBeenCalled();
  });
});

describe("tariffs / user-tariffs API", () => {
  it("GETs /mobile/tariffs/", async () => {
    await getTariffs();
    expect(get).toHaveBeenCalledWith("/mobile/tariffs/");
  });

  it("GETs /mobile/user-tariffs/ filtered by user", async () => {
    await getUserTariffs(7);
    expect(get).toHaveBeenCalledWith("/mobile/user-tariffs/", {
      params: { user: 7 },
    });
  });

  it("POSTs a new user tariff", async () => {
    await createUserTariff({ user: 7, tariff: 3 });
    expect(post).toHaveBeenCalledWith("/mobile/user-tariffs/", {
      user: 7,
      tariff: 3,
    });
  });
});

describe("lessons API", () => {
  it("GETs lessons with default page and filters", async () => {
    await getLessons({ user: 7, lesson_status: "scheduled" });
    expect(get).toHaveBeenCalledWith("/activity/lessons/", {
      params: { page: 1, user: 7, lesson_status: "scheduled" },
    });
  });

  it("POSTs a single lesson", async () => {
    const payload = {
      name: "L",
      user: 7,
      lesson_type: "online" as const,
      time_slot: 12,
    };

    await createLesson(payload);
    expect(post).toHaveBeenCalledWith("/activity/lessons/", payload);
  });

  it("POSTs a bulk booking", async () => {
    const payload = {
      user: 7,
      lesson_type: "online" as const,
      time_slots: [1, 2, 3],
      name: "Курс",
    };

    await createLessonsBulk(payload);
    expect(post).toHaveBeenCalledWith("/activity/lessons/bulk/", payload);
  });

  it("POSTs reschedule / change-type / change-branch to the right action URLs", async () => {
    await rescheduleLesson(5, { time_slot: 15 });
    expect(post).toHaveBeenCalledWith("/activity/lessons/5/reschedule/", {
      time_slot: 15,
    });

    await changeLessonType(5, { lesson_type: "offline", branch: 2 });
    expect(post).toHaveBeenCalledWith("/activity/lessons/5/change-type/", {
      lesson_type: "offline",
      branch: 2,
    });

    await changeLessonBranch(5, { branch: 2 });
    expect(post).toHaveBeenCalledWith("/activity/lessons/5/change-branch/", {
      branch: 2,
    });
  });

  it("sends force only when it is asked for", async () => {
    await rescheduleLesson(5, { time_slot: 15, force: true });
    expect(post).toHaveBeenCalledWith("/activity/lessons/5/reschedule/", {
      time_slot: 15,
      force: true,
    });
  });

  it("DELETEs a lesson by id", async () => {
    await deleteLesson(5);
    expect(del).toHaveBeenCalledWith("/activity/lessons/5/");
  });
});

describe("time slots API", () => {
  it("GETs free slots for a specialist", async () => {
    await getTimeSlots({ specialist: 3, is_booked: false });
    expect(get).toHaveBeenCalledWith("/accounts/logoped_slot/", {
      params: { specialist: 3, is_booked: false },
    });
  });
});

describe("analytics API", () => {
  it("GETs dashboard analytics with date range", async () => {
    await getDashboardAnalytics({
      date_from: "2026-05-01",
      date_to: "2026-05-31",
    });
    expect(get).toHaveBeenCalledWith("/web-admin/analytics/", {
      params: { date_from: "2026-05-01", date_to: "2026-05-31" },
    });
  });

  it("GETs payments analytics", async () => {
    await getPaymentsAnalytics({});
    expect(get).toHaveBeenCalledWith("/mobile/payments/analytics/", {
      params: {},
    });
  });
});

describe("Google Calendar link", () => {
  it("passes return_to so Google brings the user back to the frontend", async () => {
    await startGoogleOauth("https://logomir.org/settings");
    expect(get).toHaveBeenCalledWith("/activity/google/oauth2/start/", {
      params: { return_to: "https://logomir.org/settings" },
    });
  });

  it("sends no params without return_to (backend falls back to Origin)", async () => {
    await startGoogleOauth();
    expect(get).toHaveBeenCalledWith("/activity/google/oauth2/start/", {
      params: undefined,
    });
  });
});

describe("news API", () => {
  it("sends FormData without a manual Content-Type", async () => {
    await createNews({ name: "Заголовок", decription: "Текст" });
    await updateNews(3, { name: "Заголовок" });

    // Two arguments: no config, so no header without the boundary.
    expect(post.mock.calls[0]).toEqual(["/mobile/news/", expect.any(FormData)]);
    expect(patch.mock.calls[0]).toEqual([
      "/mobile/news/3/",
      expect.any(FormData),
    ]);
    const body = post.mock.calls[0][1] as FormData;

    expect(body.get("name")).toBe("Заголовок");
    expect(body.get("description")).toBe("Текст");
  });
});

describe("support API", () => {
  it("uses the documented URLs and params", async () => {
    await getSupportChats({ page: 2, search: "Аня" });
    await getSupportUnread();
    await getSupportMessages(7, { after: 40 });
    await sendSupportMessage(7, "Здравствуйте");
    await markSupportChatRead(7);

    expect(get).toHaveBeenCalledWith("/support/chats/", {
      params: { page: 2, search: "Аня" },
    });
    expect(get).toHaveBeenCalledWith("/support/chats/unread/");
    expect(get).toHaveBeenCalledWith("/support/chats/7/messages/", {
      params: { after: 40 },
    });
    expect(post).toHaveBeenCalledWith("/support/chats/7/messages/", {
      text: "Здравствуйте",
    });
    expect(post).toHaveBeenCalledWith("/support/chats/7/read/");
  });
});

describe("managing time slots and the student's tariff", () => {
  const time = {
    start_time: "2026-12-28T09:00:00+06:00",
    end_time: "2026-12-28T09:45:00+06:00",
  };

  it("creates, moves and deletes one slot", async () => {
    await createTimeSlot({ specialist: 2, ...time });
    expect(post).toHaveBeenCalledWith("/accounts/logoped_slot/", {
      specialist: 2,
      ...time,
    });
    await updateTimeSlot(501, time);
    expect(patch).toHaveBeenCalledWith("/accounts/logoped_slot/501/", time);
    await deleteTimeSlot(501);
    expect(del).toHaveBeenCalledWith("/accounts/logoped_slot/501/");
  });

  it("uses the bulk endpoints", async () => {
    const period = {
      specialist: 2,
      date_from: "2026-12-28",
      date_to: "2027-01-03",
      weekdays: [6, 7],
    };

    await createTimeSlotsBulk({
      ...period,
      intervals: [{ start: "09:00", end: "13:00" }],
      duration: 45,
      break_minutes: 15,
    });
    expect(post).toHaveBeenCalledWith("/accounts/logoped_slot/bulk/", {
      ...period,
      intervals: [{ start: "09:00", end: "13:00" }],
      duration: 45,
      break_minutes: 15,
    });
    await deleteTimeSlotsBulk(period);
    expect(post).toHaveBeenCalledWith(
      "/accounts/logoped_slot/bulk-delete/",
      period,
    );
  });

  it("PATCHes the student's tariff by its own id", async () => {
    await updateUserTariff(7, { tariff: 3 });
    expect(patch).toHaveBeenCalledWith("/mobile/user-tariffs/7/", {
      tariff: 3,
    });
  });
});
