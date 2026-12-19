import { publicRoute } from "@/server/http";
import { certificates, getCertificate } from "@/server/services/certificates";

export const dynamic = "force-dynamic";

export const GET = publicRoute(async ({ params }) => getCertificate(params.id));
export const PATCH = certificates.update;
export const DELETE = certificates.remove;
