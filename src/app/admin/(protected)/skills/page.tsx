import type { Metadata } from "next";
import { adminRead } from "@/lib/admin-session";
import type { SkillsPayload } from "@/lib/admin-api";
import { getSkills } from "@/server/services/skills";
import SkillsClient from "./skills-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Skills",
};

/**
 * One page for all three skills data sets the section renders: the category
 * cards (each with nested skills + a spotlight), the philosophy quote, and the
 * ticker strip. They are edited together because they only ever appear as one
 * section.
 */
export default async function AdminSkillsPage() {
  const payload = await adminRead<SkillsPayload>(getSkills);

  return <SkillsClient initial={payload ?? null} />;
}