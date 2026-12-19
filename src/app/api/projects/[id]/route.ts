import { publicRoute } from "@/server/http";
import { getProject, projects } from "@/server/services/projects";

export const dynamic = "force-dynamic";

export const GET = publicRoute(async ({ params }) => getProject(params.id));
export const PATCH = projects.update;
export const DELETE = projects.remove;
