import { sql } from 'drizzle-orm';
import {
  boolean,
  date,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { users } from './auth.schema.ts';
import { uploadObjects } from './uploads.schema.ts';

/** Global catalog entries. Nutrition values are stored in hundredths. */
export const foodProducts = pgTable(
  'food_product',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuidv7()`),
    barcode: text('barcode'),
    /** Stable key of a catalog seed; the deploy sync owns rows that have one. */
    seedKey: text('seed_key'),
    name: text('name').notNull(),
    /** Optional Polish search alias populated by seeds; product create/edit flows must not write it. */
    namePl: text('name_pl'),
    imageUploadObjectId: text('image_upload_object_id').references(() => uploadObjects.id, {
      onDelete: 'restrict',
    }),
    productSizeGramsHundredths: integer('product_size_grams_hundredths'),
    /** What one product size is (`FoodProductUnit`); null uses the seed default or "package". */
    unit: text('unit'),
    kcalPer100gHundredths: integer('kcal_per_100g_hundredths').notNull(),
    proteinPer100gHundredths: integer('protein_per_100g_hundredths'),
    fatPer100gHundredths: integer('fat_per_100g_hundredths'),
    carbsPer100gHundredths: integer('carbs_per_100g_hundredths'),
    saturatedFatPer100gHundredths: integer('saturated_fat_per_100g_hundredths'),
    saltPer100gHundredths: integer('salt_per_100g_hundredths'),
    fiberPer100gHundredths: integer('fiber_per_100g_hundredths'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('food_product_barcode_idx').on(table.barcode),
    uniqueIndex('food_product_seed_key_idx').on(table.seedKey),
    index('food_product_name_idx').on(table.name),
    index('food_product_image_upload_object_id_idx').on(table.imageUploadObjectId),
  ],
);

/** User-owned nutrition snapshots; product edits refresh all users' matching logs dated today. */
export const foodLogs = pgTable(
  'food_log',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuidv7()`),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    productId: uuid('product_id').references(() => foodProducts.id, { onDelete: 'set null' }),
    imageUploadObjectId: text('image_upload_object_id').references(() => uploadObjects.id, {
      onDelete: 'restrict',
    }),
    name: text('name').notNull(),
    gramsHundredths: integer('grams_hundredths'),
    logDate: date('log_date', { mode: 'string' }).notNull(),
    kcalHundredths: integer('kcal_hundredths').notNull(),
    proteinHundredths: integer('protein_hundredths'),
    fatHundredths: integer('fat_hundredths'),
    carbsHundredths: integer('carbs_hundredths'),
    saturatedFatHundredths: integer('saturated_fat_hundredths'),
    saltHundredths: integer('salt_hundredths'),
    fiberHundredths: integer('fiber_hundredths'),
    consumedAt: timestamp('consumed_at').notNull().defaultNow(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => [
    index('food_log_user_id_log_date_idx').on(table.userId, table.logDate),
    index('food_log_product_id_idx').on(table.productId),
    index('food_log_image_upload_object_id_idx').on(table.imageUploadObjectId),
  ],
);

/** Pending batch of food logs one user sent to a connected user; removed once accepted or declined. */
export const foodLogShares = pgTable(
  'food_log_share',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuidv7()`),
    senderUserId: text('sender_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    recipientUserId: text('recipient_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** Diary day the recipient gets the products on. The default only fills rows from before this column. */
    logDate: date('log_date', { mode: 'string' }).notNull().defaultNow(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => [
    index('food_log_share_recipient_user_id_idx').on(table.recipientUserId),
    index('food_log_share_sender_user_id_idx').on(table.senderUserId),
  ],
);

/** Copy of a sender's log taken when shared, so later edits or deletes of the log cannot change a pending share. */
export const foodLogShareItems = pgTable(
  'food_log_share_item',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuidv7()`),
    shareId: uuid('share_id')
      .notNull()
      .references(() => foodLogShares.id, { onDelete: 'cascade' }),
    productId: uuid('product_id').references(() => foodProducts.id, { onDelete: 'set null' }),
    imageUploadObjectId: text('image_upload_object_id').references(() => uploadObjects.id, {
      onDelete: 'restrict',
    }),
    name: text('name').notNull(),
    /** Amount chosen in the share dialog; null for custom entries without grams. */
    gramsHundredths: integer('grams_hundredths'),
    kcalHundredths: integer('kcal_hundredths').notNull(),
    proteinHundredths: integer('protein_hundredths'),
    fatHundredths: integer('fat_hundredths'),
    carbsHundredths: integer('carbs_hundredths'),
    saturatedFatHundredths: integer('saturated_fat_hundredths'),
    saltHundredths: integer('salt_hundredths'),
    fiberHundredths: integer('fiber_hundredths'),
  },
  (table) => [
    index('food_log_share_item_share_id_idx').on(table.shareId),
    index('food_log_share_item_product_id_idx').on(table.productId),
    index('food_log_share_item_image_upload_object_id_idx').on(table.imageUploadObjectId),
  ],
);

export const calorieGoals = pgTable(
  'calorie_goal',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuidv7()`),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    effectiveDate: date('effective_date', { mode: 'string' }).notNull(),
    kcalLimitHundredths: integer('kcal_limit_hundredths').notNull(),
    proteinLimitHundredths: integer('protein_limit_hundredths'),
    fatLimitHundredths: integer('fat_limit_hundredths'),
    carbsLimitHundredths: integer('carbs_limit_hundredths'),
    saturatedFatLimitHundredths: integer('saturated_fat_limit_hundredths'),
    saltLimitHundredths: integer('salt_limit_hundredths'),
    /** Fiber is a minimum to reach, not a maximum like the other limits. */
    fiberLimitHundredths: integer('fiber_limit_hundredths'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('calorie_goal_user_id_effective_date_idx').on(table.userId, table.effectiveDate),
  ],
);

/** Per-day food diary context: an off-plan flag and a free note. A row exists only while one is set. */
export const calorieDayNotes = pgTable(
  'calorie_day_note',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuidv7()`),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    date: date('date', { mode: 'string' }).notNull(),
    /** The user went off the plan; logged entries are only what was eaten before that. */
    offPlan: boolean('off_plan').notNull().default(false),
    note: text('note'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [uniqueIndex('calorie_day_note_user_id_date_idx').on(table.userId, table.date)],
);

/**
 * Photo product queue: the worker reads the photos, creates a catalog product and logs it when
 * the user gave an amount. Rows stay after success so the daily limit can count them.
 */
export const foodPhotoScans = pgTable(
  'food_photo_scan',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuidv7()`),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    logDate: date('log_date', { mode: 'string' }).notNull(),
    /** Eaten amount; null only adds the product to the catalog. */
    gramsHundredths: integer('grams_hundredths'),
    /** Barcode the user scanned or typed; the AI product gets it when it is still free. */
    barcode: text('barcode'),
    /** `BarcodeOwnerAction` for the product that has the barcode; null leaves it alone. */
    barcodeOwnerAction: text('barcode_owner_action'),
    /** Uploaded photos in shooting order. After success only the product's cover photo stays. */
    photoUploadObjectIds: text('photo_upload_object_ids').array().notNull(),
    /** `pending` → `processing` → `done` or `failed`. */
    status: text('status').notNull().default('pending'),
    attempts: integer('attempts').notNull().default(0),
    /** Last failed attempt as `<failure>: <detail>`; kept after a later success. */
    error: text('error'),
    foodLogId: uuid('food_log_id').references(() => foodLogs.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [
    index('food_photo_scan_user_id_log_date_idx').on(table.userId, table.logDate),
    index('food_photo_scan_status_idx').on(table.status, table.updatedAt),
  ],
);

/** Per-user nutrition display choices. A missing row means every default (all shown). */
export const userNutritionSettings = pgTable('user_nutrition_setting', {
  userId: text('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  /** Shows saturated fat, salt, and fiber beside the macros. Hiding them never deletes data. */
  showExtraNutrients: boolean('show_extra_nutrients').notNull().default(true),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});
