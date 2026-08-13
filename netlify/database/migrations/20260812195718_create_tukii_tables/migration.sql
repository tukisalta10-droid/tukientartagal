CREATE TABLE "drivers" (
	"id" serial PRIMARY KEY,
	"name" text NOT NULL,
	"pin" text NOT NULL,
	"vehicle_type" text DEFAULT 'taxi' NOT NULL,
	"line_id" integer,
	"phone" text DEFAULT '' NOT NULL,
	"online" boolean DEFAULT false NOT NULL,
	"lat" real,
	"lng" real,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "lines" (
	"id" serial PRIMARY KEY,
	"name" text NOT NULL,
	"color" text DEFAULT '#2563eb' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"id" serial PRIMARY KEY,
	"key" text NOT NULL UNIQUE,
	"value" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "stops" (
	"id" serial PRIMARY KEY,
	"line_id" integer NOT NULL,
	"name" text NOT NULL,
	"lat" real,
	"lng" real,
	"x" real DEFAULT 0 NOT NULL,
	"y" real DEFAULT 0 NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "trips" (
	"id" serial PRIMARY KEY,
	"kind" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"line_id" integer,
	"stop_id" integer,
	"passenger_lat" real,
	"passenger_lng" real,
	"passenger_name" text DEFAULT '' NOT NULL,
	"passenger_phone" text DEFAULT '' NOT NULL,
	"driver_id" integer,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "drivers" ADD CONSTRAINT "drivers_line_id_lines_id_fkey" FOREIGN KEY ("line_id") REFERENCES "lines"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "stops" ADD CONSTRAINT "stops_line_id_lines_id_fkey" FOREIGN KEY ("line_id") REFERENCES "lines"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "trips" ADD CONSTRAINT "trips_line_id_lines_id_fkey" FOREIGN KEY ("line_id") REFERENCES "lines"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "trips" ADD CONSTRAINT "trips_stop_id_stops_id_fkey" FOREIGN KEY ("stop_id") REFERENCES "stops"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "trips" ADD CONSTRAINT "trips_driver_id_drivers_id_fkey" FOREIGN KEY ("driver_id") REFERENCES "drivers"("id") ON DELETE SET NULL;