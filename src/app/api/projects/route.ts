import { publicRoute } from "@/server/http";
import { listProjects, projects } from "@/server/services/projects";

export const dynamic = "force-dynamic";

export const GET = publicRoute(listProjects);
export const POST = projects.create;
