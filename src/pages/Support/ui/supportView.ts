import type { SupportChat } from "@/shared/api/support";
import type { TFunction } from "i18next";

import { displayPhone } from "@/shared/lib/phone";

export const chatName = (chat: SupportChat | null, t: TFunction) =>
  chat?.user_name?.trim() ||
  displayPhone(chat?.user_phone) ||
  t("support.client");

/** Characters as the server counts them (an emoji is one, not two). */
export const textLength = (text: string) => Array.from(text).length;
