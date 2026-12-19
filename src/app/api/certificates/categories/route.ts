import { publicRoute } from "@/server/http";
import { listCertificateCategories } from "@/server/services/certificates";

export const dynamic = "force-dynamic";

export const GET = publicRoute(async () => listCertificateCategories());
