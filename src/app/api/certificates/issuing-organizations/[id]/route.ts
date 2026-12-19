import { issuingOrganizations } from "@/server/services/certificates";

export const PATCH = issuingOrganizations.update;
export const DELETE = issuingOrganizations.remove;
