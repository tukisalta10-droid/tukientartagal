import { createServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db/index.js";
import { lines, stops, settings } from "../../db/schema.js";
import { ensureSeeded } from "./seed.server.js";

export const getPublicConfig = createServerFn({ method: "GET" }).handler(async () => {
  await ensureSeeded();
  const allLines = await db.select().from(lines).orderBy(lines.sortOrder);
  const allStops = await db.select().from(stops).orderBy(stops.sortOrder);
  return {
    lines: allLines.map((l) => ({
      ...l,
      stops: allStops.filter((s) => s.lineId === l.id),
    })),
  };
});

export const checkAdminPassword = createServerFn({ method: "POST" })
  .inputValidator((data: { password: string }) => data)
  .handler(async ({ data }) => {
    await ensureSeeded();
    const [row] = await db.select().from(settings).where(eq(settings.key, "adminPassword"));
    return { ok: row?.value === data.password };
  });

export const setAdminPassword = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({ currentPassword: z.string(), newPassword: z.string().min(4) }),
  )
  .handler(async ({ data }) => {
    const [row] = await db.select().from(settings).where(eq(settings.key, "adminPassword"));
    if (row?.value !== data.currentPassword) {
      throw new Error("Contraseña actual incorrecta");
    }
    await db.update(settings).set({ value: data.newPassword }).where(eq(settings.key, "adminPassword"));
    return { ok: true };
  });

const LineSchema = z.object({ name: z.string().min(1), color: z.string().min(1) });

export const createLine = createServerFn({ method: "POST" })
  .inputValidator(LineSchema)
  .handler(async ({ data }) => {
    const existing = await db.select().from(lines);
    const [line] = await db
      .insert(lines)
      .values({ name: data.name, color: data.color, sortOrder: existing.length })
      .returning();
    return line;
  });

export const updateLine = createServerFn({ method: "POST" })
  .inputValidator(LineSchema.extend({ id: z.number() }))
  .handler(async ({ data }) => {
    const [line] = await db
      .update(lines)
      .set({ name: data.name, color: data.color })
      .where(eq(lines.id, data.id))
      .returning();
    return line;
  });

export const deleteLine = createServerFn({ method: "POST" })
  .inputValidator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    await db.delete(lines).where(eq(lines.id, data.id));
    return { ok: true };
  });

const StopSchema = z.object({
  lineId: z.number(),
  name: z.string().min(1),
  lat: z.number().nullable().optional(),
  lng: z.number().nullable().optional(),
  x: z.number(),
  y: z.number(),
});

export const createStop = createServerFn({ method: "POST" })
  .inputValidator(StopSchema)
  .handler(async ({ data }) => {
    const existing = await db.select().from(stops).where(eq(stops.lineId, data.lineId));
    const [stop] = await db
      .insert(stops)
      .values({ ...data, sortOrder: existing.length })
      .returning();
    return stop;
  });

export const updateStop = createServerFn({ method: "POST" })
  .inputValidator(StopSchema.extend({ id: z.number() }))
  .handler(async ({ data }) => {
    const { id, ...values } = data;
    const [stop] = await db.update(stops).set(values).where(eq(stops.id, id)).returning();
    return stop;
  });

export const deleteStop = createServerFn({ method: "POST" })
  .inputValidator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    await db.delete(stops).where(eq(stops.id, data.id));
    return { ok: true };
  });
