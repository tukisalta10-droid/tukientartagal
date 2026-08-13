import { pgTable, serial, text, integer, real, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";

export const settings = pgTable("settings", {
  id: serial().primaryKey(),
  key: text().notNull().unique(),
  value: jsonb().notNull(),
});

export const lines = pgTable("lines", {
  id: serial().primaryKey(),
  name: text().notNull(),
  color: text().notNull().default("#2563eb"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const stops = pgTable("stops", {
  id: serial().primaryKey(),
  lineId: integer("line_id").notNull().references(() => lines.id, { onDelete: "cascade" }),
  name: text().notNull(),
  lat: real(),
  lng: real(),
  x: real().notNull().default(0),
  y: real().notNull().default(0),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const drivers = pgTable("drivers", {
  id: serial().primaryKey(),
  name: text().notNull(),
  pin: text().notNull(),
  vehicleType: text("vehicle_type").notNull().default("taxi"),
  lineId: integer("line_id").references(() => lines.id, { onDelete: "set null" }),
  phone: text().notNull().default(""),
  online: boolean().notNull().default(false),
  lat: real(),
  lng: real(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const trips = pgTable("trips", {
  id: serial().primaryKey(),
  kind: text().notNull(),
  status: text().notNull().default("pending"),
  lineId: integer("line_id").references(() => lines.id, { onDelete: "set null" }),
  stopId: integer("stop_id").references(() => stops.id, { onDelete: "set null" }),
  passengerLat: real("passenger_lat"),
  passengerLng: real("passenger_lng"),
  passengerName: text("passenger_name").notNull().default(""),
  passengerPhone: text("passenger_phone").notNull().default(""),
  driverId: integer("driver_id").references(() => drivers.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
