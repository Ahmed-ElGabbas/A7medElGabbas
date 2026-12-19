import { Prisma } from "@prisma/client";
import { db } from "@/server/db";
import { publicRoute } from "@/server/http";

export const dynamic = "force-dynamic";

const TABLES = Prisma.dmmf.datamodel.models.map((model) => model.dbName ?? model.name);

/** Is the database reachable, and does it hold every table the code expects? */
export const GET = publicRoute(async () => {
  const present = await db().$queryRaw<{ table_name: string }[]>`
    SELECT table_name::text FROM information_schema.tables WHERE table_schema = current_schema()
  `;
  const found = new Set(present.map((row) => row.table_name));
  const missingTables = TABLES.filter((table) => !found.has(table));
  if (missingTables.length > 0) return incomplete({ missingTables });

  // A migration that was rolled back and then fixed is history, not a fault. The
  // NestJS check counted those too, and would have failed forever after one.
  const [{ count }] = await db().$queryRaw<{ count: number }[]>`
    SELECT count(*)::int AS count FROM _prisma_migrations
    WHERE finished_at IS NULL AND rolled_back_at IS NULL
  `;
  if (count > 0) return incomplete({ unfinishedMigrations: count });

  return { status: "ok", database: "connected", schema: "current", tables: TABLES.length };
});

function incomplete(detail: object) {
  return Response.json(
    { status: "error", database: "connected", schema: "incomplete", ...detail },
    { status: 503 },
  );
}
