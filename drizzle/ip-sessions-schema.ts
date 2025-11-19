import { mysqlTable, int, varchar, text, timestamp } from "drizzle-orm/mysql-core";

// IP sessions table - tracks anonymous users by IP address
export const ipSessions = mysqlTable("ipSessions", {
  id: int("id").autoincrement().primaryKey(),
  ipAddress: varchar("ipAddress", { length: 45 }).notNull(), // IPv6 max length
  sessionData: text("sessionData"), // JSON string for session state
  lastActivity: timestamp("lastActivity").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
});

export type IpSession = typeof ipSessions.$inferSelect;
export type InsertIpSession = typeof ipSessions.$inferInsert;
