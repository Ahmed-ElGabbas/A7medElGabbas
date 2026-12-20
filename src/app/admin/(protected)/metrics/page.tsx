import type { Metadata } from "next";
import { adminRead } from "@/lib/admin-session";
import { getDashboardMetrics } from "@/server/services/metrics";
import MetricsClient, { type DashboardMetrics } from "./metrics-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard metrics",
};

export default async function AdminMetricsPage() {
  return <MetricsClient initial={await adminRead<DashboardMetrics>(getDashboardMetrics)} />;
}
