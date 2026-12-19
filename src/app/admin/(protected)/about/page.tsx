import type { Metadata } from "next";
import { adminRead } from "@/lib/admin-session";
import type { AdminAboutContent } from "@/lib/admin-api";
import { getAbout } from "@/server/services/about";
import AboutClient from "./about-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About",
};

export default async function AdminAboutPage() {
  const about = await adminRead<AdminAboutContent>(getAbout);

  return <AboutClient initialAbout={about ?? null} />;
}