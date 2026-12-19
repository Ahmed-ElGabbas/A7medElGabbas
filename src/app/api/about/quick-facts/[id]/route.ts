import { quickFacts } from "@/server/services/about";

export const PATCH = quickFacts.update;
export const DELETE = quickFacts.remove;
