import { createServerFn } from "@tanstack/react-start";
import { eq, inArray, and } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db/index.js";
import { trips, drivers, stops } from "../../db/schema.js";
import { haversineKm } from "../lib/geo.js";

const ACTIVE_STATUSES = ["pending", "assigned"];

export const listActiveTrips = createServerFn({ method: "GET" }).handler(async () => {
  return db.select().from(trips).where(inArray(trips.status, ACTIVE_STATUSES));
});

export const listAllTrips = createServerFn({ method: "GET" }).handler(async () => {
  return db.select().from(trips).orderBy(trips.id);
});

export const getTrip = createServerFn({ method: "GET" })
  .inputValidator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    const [trip] = await db.select().from(trips).where(eq(trips.id, data.id));
    return trip ?? null;
  });

async function assignNearestDriver(trip: typeof trips.$inferSelect) {
  const candidates = await db
    .select()
    .from(drivers)
    .where(and(eq(drivers.online, true), eq(drivers.vehicleType, trip.kind)));

  let pool = candidates;
  if (trip.kind === "taxi" && trip.lineId) {
    const onLine = candidates.filter((d) => d.lineId === trip.lineId);
    if (onLine.length > 0) pool = onLine;
  }

  const withLocation = pool.filter((d) => d.lat != null && d.lng != null);
  if (withLocation.length === 0) return null;

  const refLat = trip.passengerLat;
  const refLng = trip.passengerLng;
  if (refLat == null || refLng == null) return withLocation[0];

  let best = withLocation[0];
  let bestDist = haversineKm(refLat, refLng, best.lat!, best.lng!);
  for (const d of withLocation.slice(1)) {
    const dist = haversineKm(refLat, refLng, d.lat!, d.lng!);
    if (dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  return best;
}

export const createTaxiTrip = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      lineId: z.number(),
      stopId: z.number(),
      passengerName: z.string().default(""),
      passengerPhone: z.string().default(""),
    }),
  )
  .handler(async ({ data }) => {
    const [stop] = await db.select().from(stops).where(eq(stops.id, data.stopId));
    const [trip] = await db
      .insert(trips)
      .values({
        kind: "taxi",
        status: "pending",
        lineId: data.lineId,
        stopId: data.stopId,
        passengerLat: stop?.lat ?? null,
        passengerLng: stop?.lng ?? null,
        passengerName: data.passengerName,
        passengerPhone: data.passengerPhone,
      })
      .returning();

    const driver = await assignNearestDriver(trip);
    if (driver) {
      const [updated] = await db
        .update(trips)
        .set({ status: "assigned", driverId: driver.id, updatedAt: new Date() })
        .where(eq(trips.id, trip.id))
        .returning();
      return updated;
    }
    return trip;
  });

export const createMotoTrip = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      passengerLat: z.number(),
      passengerLng: z.number(),
      passengerName: z.string().default(""),
      passengerPhone: z.string().default(""),
    }),
  )
  .handler(async ({ data }) => {
    const [trip] = await db
      .insert(trips)
      .values({
        kind: "moto",
        status: "pending",
        passengerLat: data.passengerLat,
        passengerLng: data.passengerLng,
        passengerName: data.passengerName,
        passengerPhone: data.passengerPhone,
      })
      .returning();

    const driver = await assignNearestDriver(trip);
    if (driver) {
      const [updated] = await db
        .update(trips)
        .set({ status: "assigned", driverId: driver.id, updatedAt: new Date() })
        .where(eq(trips.id, trip.id))
        .returning();
      return updated;
    }
    return trip;
  });

export const listTripsForDriver = createServerFn({ method: "GET" })
  .inputValidator((data: { driverId: number }) => data)
  .handler(async ({ data }) => {
    return db
      .select()
      .from(trips)
      .where(and(eq(trips.driverId, data.driverId), inArray(trips.status, ACTIVE_STATUSES)));
  });

export const acceptTrip = createServerFn({ method: "POST" })
  .inputValidator(z.object({ tripId: z.number(), driverId: z.number() }))
  .handler(async ({ data }) => {
    const [trip] = await db
      .update(trips)
      .set({ status: "in_progress", driverId: data.driverId, updatedAt: new Date() })
      .where(eq(trips.id, data.tripId))
      .returning();
    return trip;
  });

export const finishTrip = createServerFn({ method: "POST" })
  .inputValidator((data: { tripId: number }) => data)
  .handler(async ({ data }) => {
    const [trip] = await db
      .update(trips)
      .set({ status: "finished", updatedAt: new Date() })
      .where(eq(trips.id, data.tripId))
      .returning();
    return trip;
  });

export const cancelTrip = createServerFn({ method: "POST" })
  .inputValidator((data: { tripId: number }) => data)
  .handler(async ({ data }) => {
    const [trip] = await db
      .update(trips)
      .set({ status: "cancelled", updatedAt: new Date() })
      .where(eq(trips.id, data.tripId))
      .returning();
    return trip;
  });
