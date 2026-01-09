import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  foodListings,
  InsertFoodListing,
  notifications,
  InsertNotification,
  chatMessages,
  InsertChatMessage,
  userPreferences,
  InsertUserPreference,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Food Listing Queries
 */
export async function getFoodListings(filters?: {
  category?: string;
  status?: string;
  latitude?: number;
  longitude?: number;
  radius?: number;
}) {
  const db = await getDb();
  if (!db) return [];

  // Build query with filters
  let query = db.select().from(foodListings);

  // Apply filters as needed
  if (filters?.status) {
    query = query.where(eq(foodListings.status, filters.status as any)) as any;
  }

  if (filters?.category) {
    query = query.where(eq(foodListings.category, filters.category as any)) as any;
  }

  const results = await (query as any).orderBy(foodListings.createdAt);
  return results;
}

export async function getFoodListingById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(foodListings)
    .where(eq(foodListings.id, id))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserFoodListings(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(foodListings)
    .where(eq(foodListings.userId, userId))
    .orderBy(foodListings.createdAt);
}

export async function createFoodListing(listing: InsertFoodListing) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(foodListings).values(listing);
  return result;
}

export async function updateFoodListing(
  id: number,
  updates: Partial<InsertFoodListing>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .update(foodListings)
    .set(updates)
    .where(eq(foodListings.id, id));
}

export async function claimFoodListing(listingId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .update(foodListings)
    .set({
      status: "taken",
      claimedBy: userId,
      claimedAt: new Date(),
    })
    .where(eq(foodListings.id, listingId));
}

/**
 * Notification Queries
 */
export async function getUserNotifications(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(notifications.createdAt);
}

export async function createNotification(
  notification: InsertNotification
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(notifications).values(notification);
}

/**
 * Chat Message Queries
 */
export async function getUserChatMessages(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.userId, userId))
    .orderBy(chatMessages.createdAt);
}

export async function createChatMessage(
  message: InsertChatMessage
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(chatMessages).values(message);
}

/**
 * User Preferences Queries
 */
export async function getUserPreferences(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(userPreferences)
    .where(eq(userPreferences.userId, userId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createOrUpdateUserPreferences(
  userId: number,
  prefs: Partial<InsertUserPreference>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await getUserPreferences(userId);

  if (existing) {
    return db
      .update(userPreferences)
      .set(prefs)
      .where(eq(userPreferences.userId, userId));
  } else {
    return db.insert(userPreferences).values({
      userId,
      ...prefs,
    } as InsertUserPreference);
  }
}
