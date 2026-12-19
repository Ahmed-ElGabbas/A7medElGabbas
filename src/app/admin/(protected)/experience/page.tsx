import type { Metadata } from "next";
import { adminRead } from "@/lib/admin-session";
import type { ExperiencePayload } from "@/lib/admin-api";
import { getExperience } from "@/server/services/experience";
import ExperienceClient from "./experience-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Experience",
};

export default async function AdminExperiencePage() {
  const payload = await adminRead<ExperiencePayload>(getExperience);

  return <ExperienceClient initial={payload ?? null} />;
}