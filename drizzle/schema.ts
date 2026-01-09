import { decimal, int, mysqlEnum, mysqlTable, text, timestamp, varchar, json } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Food Listings Table
 * Stores all food items available for rescue
 */
export const foodListings = mysqlTable("food_listings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  category: mysqlEnum("category", [
    "vegetables",
    "fruits",
    "bakery",
    "dairy",
    "meat",
    "prepared_meals",
    "pantry",
    "other",
  ]).notNull(),
  quantity: varchar("quantity", { length: 100 }).notNull(),
  status: mysqlEnum("status", ["available", "taken", "unavailable"]).default("available").notNull(),
  pickupLocation: varchar("pickupLocation", { length: 255 }).notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  expiryDate: timestamp("expiryDate"),
  pickupTimeStart: timestamp("pickupTimeStart"),
  pickupTimeEnd: timestamp("pickupTimeEnd"),
  dietaryInfo: json("dietaryInfo"),
  imageUrl: varchar("imageUrl", { length: 512 }),
  claimedBy: int("claimedBy"),
  claimedAt: timestamp("claimedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type FoodListing = typeof foodListings.$inferSelect;
export type InsertFoodListing = typeof foodListings.$inferInsert;

/**
 * Notifications Table
 * Stores user notification preferences and history
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content"),
  type: mysqlEnum("type", [
    "new_listing",
    "item_claimed",
    "pickup_reminder",
    "system",
  ]).notNull(),
  relatedListingId: int("relatedListingId"),
  isRead: mysqlEnum("isRead", ["true", "false"]).default("false").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

/**
 * Chat Messages Table
 * Stores chatbot conversation history
 */
export const chatMessages = mysqlTable("chat_messages", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  role: mysqlEnum("role", ["user", "assistant"]).notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = typeof chatMessages.$inferInsert;

/**
 * User Preferences Table
 * Stores user notification and search preferences
 */
export const userPreferences = mysqlTable("user_preferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  notificationsEnabled: mysqlEnum("notificationsEnabled", ["true", "false"]).default("true").notNull(),
  preferredCategories: json("preferredCategories"),
  preferredRadius: int("preferredRadius").default(5),
  dietaryRestrictions: json("dietaryRestrictions"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserPreference = typeof userPreferences.$inferSelect;
export type InsertUserPreference = typeof userPreferences.$inferInsert;

// Relations
export const userRelations = relations(users, ({ many }) => ({
  foodListings: many(foodListings),
  notifications: many(notifications),
  chatMessages: many(chatMessages),
}));

export const foodListingRelations = relations(foodListings, ({ one }) => ({
  user: one(users, {
    fields: [foodListings.userId],
    references: [users.id],
  }),
}));