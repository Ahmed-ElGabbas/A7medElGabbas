import { publicRoute } from "@/server/http";
import { issuingOrganizations, listIssuingOrganizations } from "@/server/services/certificates";

export const dynamic = "force-dynamic";

export const GET = publicRoute(listIssuingOrganizations);
export const POST = issuingOrganizations.create;
