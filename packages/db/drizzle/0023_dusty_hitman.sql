CREATE TABLE "body_measurement" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"user_id" text NOT NULL,
	"date" date NOT NULL,
	"site" text NOT NULL,
	"length_mm" integer NOT NULL,
	CONSTRAINT "body_measurement_site_check" CHECK ("body_measurement"."site" IN ('waist', 'belly', 'hips', 'chest', 'arm', 'thigh', 'calf', 'neck')),
	CONSTRAINT "body_measurement_length_check" CHECK ("body_measurement"."length_mm" BETWEEN 100 AND 3000)
);
--> statement-breakpoint
ALTER TABLE "weight_entry" ALTER COLUMN "weight_grams" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "body_measurement" ADD CONSTRAINT "body_measurement_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "body_measurement_user_date_site_idx" ON "body_measurement" USING btree ("user_id","date","site");