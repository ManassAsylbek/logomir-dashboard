import type {
  ConsultationFormat,
  ConsultationStatus,
} from "@/shared/api/consultations/types";
import type { Tone } from "@/shared/ui/kit";

/**
 * Status → tone (docs/DESIGN.md): a new request waits for a call → amber,
 * scheduled → sky, became a client → brand, rejected → rose.
 */
export const CONSULTATION_STATUS_TONE: Record<ConsultationStatus, Tone> = {
  new: "amber",
  contacted: "gray",
  scheduled: "sky",
  rejected: "rose",
  converted: "brand",
};

/** Online → violet, offline → orange (docs/DESIGN.md). */
export const CONSULTATION_FORMAT_TONE: Record<ConsultationFormat, Tone> = {
  online: "violet",
  offline: "orange",
};
