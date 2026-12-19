import { publicRoute } from "@/server/http";
import { certificates, listCertificates } from "@/server/services/certificates";

export const dynamic = "force-dynamic";

export const GET = publicRoute(listCertificates);
export const POST = certificates.create;
