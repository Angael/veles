CREATE TABLE "user_nutrition_setting" (
	"user_id" text PRIMARY KEY NOT NULL,
	"show_extra_nutrients" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "calorie_goal" ADD COLUMN "saturated_fat_limit_hundredths" integer;--> statement-breakpoint
ALTER TABLE "calorie_goal" ADD COLUMN "salt_limit_hundredths" integer;--> statement-breakpoint
ALTER TABLE "calorie_goal" ADD COLUMN "fiber_limit_hundredths" integer;--> statement-breakpoint
ALTER TABLE "food_log_share_item" ADD COLUMN "saturated_fat_hundredths" integer;--> statement-breakpoint
ALTER TABLE "food_log_share_item" ADD COLUMN "salt_hundredths" integer;--> statement-breakpoint
ALTER TABLE "food_log_share_item" ADD COLUMN "fiber_hundredths" integer;--> statement-breakpoint
ALTER TABLE "food_log" ADD COLUMN "saturated_fat_hundredths" integer;--> statement-breakpoint
ALTER TABLE "food_log" ADD COLUMN "salt_hundredths" integer;--> statement-breakpoint
ALTER TABLE "food_log" ADD COLUMN "fiber_hundredths" integer;--> statement-breakpoint
ALTER TABLE "food_product" ADD COLUMN "saturated_fat_per_100g_hundredths" integer;--> statement-breakpoint
ALTER TABLE "food_product" ADD COLUMN "salt_per_100g_hundredths" integer;--> statement-breakpoint
ALTER TABLE "food_product" ADD COLUMN "fiber_per_100g_hundredths" integer;--> statement-breakpoint
ALTER TABLE "user_nutrition_setting" ADD CONSTRAINT "user_nutrition_setting_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;