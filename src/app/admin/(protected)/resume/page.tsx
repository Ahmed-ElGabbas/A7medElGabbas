import type { Metadata } from "next";
import { adminRead } from "@/lib/admin-session";
import type { ResumeEditorPayload } from "@/lib/admin-api";
import { getResumeEditor } from "@/server/services/resume";
import ResumeClient from "./resume-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Resume",
};

export default async function AdminResumePage() {
  const payload = await adminRead<ResumeEditorPayload>(getResumeEditor);

  return <ResumeClient initial={payload} />;
}
