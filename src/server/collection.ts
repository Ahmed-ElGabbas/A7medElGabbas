import "server-only";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "@/server/db";
import { badRequest, notFound } from "@/server/errors";
import { adminRoute, readBody } from "@/server/http";

type Row = { id: string } & Record<string, unknown>;

/** The part of a Prisma model that every ordered list uses. */
interface OrderedModel {
  findMany(args: object): Promise<Row[]>;
  create(args: object): Promise<Row>;
  update(args: object): Prisma.PrismaPromise<Row>;
  delete(args: object): Promise<Row>;
  aggregate(args: object): Promise<{ _max: { order: number | null } }>;
}

const reorderSchema = z.strictObject({
  ids: z.array(z.string().max(64)).max(500),
  startOrder: z.int().nullish(),
});

interface Options<S extends z.ZodRawShape> {
  /** The Prisma model, e.g. "navItem". */
  model: Uncapitalize<Prisma.ModelName>;
  /** Names one item in error messages, e.g. "Nav item". */
  label: string;
  /** What a new item needs. Edits take the same fields, all optional. */
  schema: z.ZodObject<S>;
  /** The reply to a reorder: the whole list, as the admin shows it. */
  list: () => Promise<object>;
  /** Fixed values for every new item. */
  defaults?: object;
  /** Set when items belong to a parent whose id is in the address. */
  parent?: { param: string; find: (id: string) => Promise<unknown> };
  /** The address parameter that holds the item's own id. */
  idParam?: string;
  /** Adds computed fields to a created or edited item. */
  present?: (row: never) => object;
}

/**
 * The four admin endpoints behind every list the owner can edit and drag into
 * order: create, edit, delete and reorder.
 */
export function collection<S extends z.ZodRawShape>(options: Options<S>) {
  const { label, schema, list, defaults, parent, idParam = "id" } = options;
  const model = () => (db() as unknown as Record<string, OrderedModel>)[options.model];
  const present = (options.present ?? ((row: Row) => row)) as (row: Row) => object;

  /** Limits every query to the parent in the address, so one cannot edit another's items. */
  const scope = (params: Record<string, string>) =>
    parent ? { [parent.param]: params[parent.param] } : {};

  const target = (params: Record<string, string>) => ({ id: params[idParam], ...scope(params) });

  /** Turns Prisma's "no such row" into a 404. */
  async function existing(params: Record<string, string>, change: Promise<Row>): Promise<Row> {
    try {
      return await change;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
        const where = parent ? ` in category "${params[parent.param]}"` : "";
        throw notFound(`${label} "${params[idParam]}" not found${where}`);
      }
      throw error;
    }
  }

  return {
    /** New items go to the end of the list. */
    create: adminRoute(async ({ request, params }) => {
      const data = await readBody(request, schema);
      await parent?.find(params[parent.param]);

      const { _max } = await model().aggregate({ where: scope(params), _max: { order: true } });
      const order = (_max.order ?? -1) + 1;
      return present(
        await model().create({ data: { ...defaults, ...data, ...scope(params), order } }),
      );
    }, 201),

    update: adminRoute(async ({ request, params }) => {
      const data = await readBody(request, schema.partial());
      return present(await existing(params, model().update({ where: target(params), data })));
    }),

    remove: adminRoute(async ({ params }) => {
      await existing(params, model().delete({ where: target(params) }));
    }, 204),

    /** Checks every id first, then writes the new order in one transaction. */
    reorder: adminRoute(async ({ request, params }) => {
      const { ids, startOrder } = await readBody(request, reorderSchema);
      await parent?.find(params[parent.param]);

      const rows = await model().findMany({ where: scope(params), select: { id: true } });
      const known = new Set(rows.map((row) => row.id));
      const unknown = ids.filter((id) => !known.has(id));
      if (unknown.length > 0) {
        throw badRequest(`Unknown ${label.toLowerCase()} ids: ${unknown.join(", ")}`);
      }
      if (new Set(ids).size !== ids.length) throw badRequest("ids must not contain duplicates");

      await db().$transaction(
        ids.map((id, index) =>
          model().update({ where: { id }, data: { order: (startOrder ?? 0) + index } }),
        ),
      );
      return list();
    }),
  };
}
