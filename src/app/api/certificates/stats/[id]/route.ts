import { certificateStats } from "@/server/services/certificates";

export const PATCH = certificateStats.update;
export const DELETE = certificateStats.remove;
