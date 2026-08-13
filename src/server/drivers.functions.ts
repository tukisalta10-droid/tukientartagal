import { createServerFn } from "@tanstack/react-start";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db/index.js";
import { drivers } from "../../db/schema.js";
import { ensureSeeded } from "./seed.server.js";

export const listDrivers = createServerFn({ method: "GET" }).handler(async () => {
  await ensureSeeded();
  return db.select().from(drivers).orderBy(drivers.name);
});

export const driverLogin = createServerFn({ method: "POST" })
  .inputValidator(z.object({ name: z.string().min(1), pin: z.string().min(1) }))
  .handler(async ({ data }) => {
    await ensureSeeded();
    const [driver] = await db
      .select()
      .from(drivers)
      .where(and(eq(drivers.name, data.name), eq(drivers.pin, data.pin)));
    if (!driver) throw new Error("Nombre o PIN incorrecto");
    return driver;
  });

export const setDriverOnline = createServerFn({ method: "POST" })
  .inputValidator(z.object({ driverId: z.number(), online: z.boolean() }))
  .handler(async ({ data }) => {
    const [driver] = await db
      .update(drivers)
      .set({ online: data.online })
      .where(eq(drivers.id, data.driverId))
      .returning();
    return driver;
  });

export const updateDriverLocation = createServerFn({ method: "POST" })
  .inputValidator(z.object({ driverId: z.number(), lat: z.number(), lng: z.number() }))
  .handler(async ({ data }) => {
    await db
      .update(drivers)
      .set({ lat: data.lat, lng: data.lng })
      .where(eq(drivers.id, data.driverId));
    return { ok: true };
  });

const DriverSchema = z.object({
  name: z.string().min(1),
  pin: z.string().min(1),
  vehicleType: z.enum(["taxi", "moto"]),
  lineId: z.number().nullable().optional(),
  phone: z.string().default(""),
});

export const createDriver = createServerFn({ method: "POST" })
  .inputValidator(DriverSchema)
  .handler(async ({ data }) => {
    const [driver] = await db.insert(drivers).values(data).returning();
    return driver;
  });

export const updateDriver = createServerFn({ method: "POST" })
  .inputValidator(DriverSchema.extend({ id: z.number() }))
  .handler(async ({ data }) => {
    const { id, ...values } = data;
    const [driver] = await db.update(drivers).set(values).where(eq(drivers.id, id)).returning();
    return driver;
  });

export const deleteDriver = createServerFn({ method: "POST" })
  .inputValidator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    await db.delete(drivers).where(eq(drivers.id, data.id));
    return { ok: true };
  });
