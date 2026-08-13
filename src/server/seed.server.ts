import { eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { settings, lines, stops, drivers } from "../../db/schema.js";

const SEED_LINES: Array<{ name: string; color: string; stops: Array<{ name: string; lat: number; lng: number; x: number; y: number }> }> = [
  {
    name: "Línea 1 - Centro",
    color: "#2563eb",
    stops: [
      { name: "Terminal", lat: -22.5378, lng: -63.7995, x: 40, y: 260 },
      { name: "Plaza San Martín", lat: -22.5355, lng: -63.7981, x: 140, y: 200 },
      { name: "Hospital", lat: -22.5321, lng: -63.7962, x: 240, y: 150 },
      { name: "Barrio Norte", lat: -22.5289, lng: -63.7940, x: 340, y: 90 },
    ],
  },
  {
    name: "Línea 2 - Sur",
    color: "#16a34a",
    stops: [
      { name: "Terminal", lat: -22.5378, lng: -63.7995, x: 40, y: 260 },
      { name: "Mercado", lat: -22.5401, lng: -63.8021, x: 120, y: 320 },
      { name: "Barrio Sur", lat: -22.5432, lng: -63.8055, x: 220, y: 380 },
    ],
  },
  {
    name: "Línea 3 - Este",
    color: "#d97706",
    stops: [
      { name: "Plaza San Martín", lat: -22.5355, lng: -63.7981, x: 140, y: 200 },
      { name: "Estación", lat: -22.5340, lng: -63.7930, x: 260, y: 210 },
      { name: "Barrio Este", lat: -22.5322, lng: -63.7885, x: 380, y: 220 },
    ],
  },
  {
    name: "Línea 4 - Oeste",
    color: "#7c3aed",
    stops: [
      { name: "Terminal", lat: -22.5378, lng: -63.7995, x: 40, y: 260 },
      { name: "Escuela N°1", lat: -22.5365, lng: -63.8040, x: 100, y: 180 },
      { name: "Barrio Oeste", lat: -22.5350, lng: -63.8090, x: 60, y: 100 },
    ],
  },
  {
    name: "Línea 5 - Circunvalación",
    color: "#dc2626",
    stops: [
      { name: "Terminal", lat: -22.5378, lng: -63.7995, x: 40, y: 260 },
      { name: "Hospital", lat: -22.5321, lng: -63.7962, x: 240, y: 150 },
      { name: "Mercado", lat: -22.5401, lng: -63.8021, x: 120, y: 320 },
      { name: "Estación", lat: -22.5340, lng: -63.7930, x: 260, y: 210 },
    ],
  },
];

const SEED_DRIVERS = [
  { name: "Carlos Gómez", pin: "1111", vehicleType: "taxi", phone: "5493874000001" },
  { name: "Miguel Torres", pin: "2222", vehicleType: "taxi", phone: "5493874000002" },
  { name: "Rubén Díaz", pin: "3333", vehicleType: "taxi", phone: "5493874000003" },
  { name: "Ana López", pin: "4444", vehicleType: "moto", phone: "5493874000004" },
  { name: "Jorge Fernández", pin: "5555", vehicleType: "moto", phone: "5493874000005" },
  { name: "Luis Cruz", pin: "6666", vehicleType: "moto", phone: "5493874000006" },
  { name: "Pedro Ríos", pin: "7777", vehicleType: "moto", phone: "5493874000007" },
  { name: "Marta Sosa", pin: "8888", vehicleType: "taxi", phone: "5493874000008" },
];

export async function ensureSeeded() {
  const existingLines = await db.select().from(lines).limit(1);
  if (existingLines.length === 0) {
    for (let i = 0; i < SEED_LINES.length; i++) {
      const seed = SEED_LINES[i];
      const [line] = await db.insert(lines).values({ name: seed.name, color: seed.color, sortOrder: i }).returning();
      for (let j = 0; j < seed.stops.length; j++) {
        const s = seed.stops[j];
        await db.insert(stops).values({ lineId: line.id, name: s.name, lat: s.lat, lng: s.lng, x: s.x, y: s.y, sortOrder: j });
      }
    }
  }

  const existingDrivers = await db.select().from(drivers).limit(1);
  if (existingDrivers.length === 0) {
    const allLines = await db.select().from(lines);
    for (let i = 0; i < SEED_DRIVERS.length; i++) {
      const d = SEED_DRIVERS[i];
      const line = d.vehicleType === "taxi" ? allLines[i % allLines.length] : null;
      await db.insert(drivers).values({
        name: d.name,
        pin: d.pin,
        vehicleType: d.vehicleType,
        phone: d.phone,
        lineId: line ? line.id : null,
        online: false,
      });
    }
  }

  const existingSettings = await db.select().from(settings).where(eq(settings.key, "adminPassword"));
  if (existingSettings.length === 0) {
    await db.insert(settings).values({ key: "adminPassword", value: "admin123" });
  }
}
