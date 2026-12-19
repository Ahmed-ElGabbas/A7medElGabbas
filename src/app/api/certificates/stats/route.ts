import { publicRoute } from "@/server/http";
import { certificateStats, listCertificateStats } from "@/server/services/certificates";

export const dynamic = "force-dynamic";

export const GET = publicRoute(listCertificateStats);
export const POST = certificateStats.create;
