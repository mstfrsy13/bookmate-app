import { 
  int, 
  mysqlEnum, 
  mysqlTable, 
  text, 
  timestamp, 
  varchar, 
  decimal, 
  boolean,
  json
} from "drizzle-orm/mysql-core";

// ==================== ENUMS ====================

export const genderEnum = mysqlEnum("gender", ["male", "female", "other"]);
export const membershipTierEnum = mysqlEnum("membershipTier", ["kitap_kurdu", "edebiyatci", "filozof"]);
export const bookStatusEnum = mysqlEnum("bookStatus", ["private", "gift", "lend", "rent", "sell"]);
export const transactionTypeEnum = mysqlEnum("transactionType", ["gift", "lend", "rent", "sell"]);
export const transactionStatusEnum = mysqlEnum("transactionStatus", ["pending", "accepted", "in_progress", "completed", "cancelled"]);
export const reportStatusEnum = mysqlEnum("reportStatus", ["pending", "reviewed", "resolved", "dismissed"]);
export const userStatusEnum = mysqlEnum("userStatus", ["active", "suspended_week", "suspended_month", "banned"]);

// ==================== USERS ====================

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  
  // Profile info
  phoneNumber: varchar("phoneNumber", { length: 15 }).unique(),
  name: varchar("name", { length: 100 }),
  email: varchar("email", { length: 320 }),
  birthDate: timestamp("birthDate"),
  gender: genderEnum,
  profilePhotoUrl: text("profilePhotoUrl"),
  bio: text("bio"),
  
  // Location (GPS)
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  
  // Membership & Points
  membershipTier: membershipTierEnum.default("kitap_kurdu").notNull(),
  membershipExpiresAt: timestamp("membershipExpiresAt"),
  matchesLeft: int("matchesLeft").default(2).notNull(),
  trustPoints: int("trustPoints").default(0).notNull(),
  
  // Wallet
  walletBalance: decimal("walletBalance", { precision: 10, scale: 2 }).default("0").notNull(),
  depositBalance: decimal("depositBalance", { precision: 10, scale: 2 }).default("0").notNull(),
  
  // Settings
  matchingEnabled: boolean("matchingEnabled").default(true).notNull(),
  
  // Status & Auth
  status: userStatusEnum.default("active").notNull(),
  suspendedUntil: timestamp("suspendedUntil"),
  violationCount: int("violationCount").default(0).notNull(),
  
  // Password auth
  passwordHash: varchar("passwordHash", { length: 255 }),
  isPhoneVerified: boolean("isPhoneVerified").default(false).notNull(),
  
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ==================== OTP VERIFICATION ====================

export const otpCodes = mysqlTable("otpCodes", {
  id: int("id").autoincrement().primaryKey(),
  phoneNumber: varchar("phoneNumber", { length: 15 }).notNull(),
  code: varchar("code", { length: 6 }).notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  attempts: int("attempts").default(0).notNull(),
  verified: boolean("verified").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type OtpCode = typeof otpCodes.$inferSelect;
export type InsertOtpCode = typeof otpCodes.$inferInsert;

// ==================== BOOKS ====================

export const books = mysqlTable("books", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  
  // Book info (AI extracted)
  title: varchar("title", { length: 255 }).notNull(),
  author: varchar("author", { length: 255 }),
  isbn: varchar("isbn", { length: 20 }),
  coverImageUrl: text("coverImageUrl"),
  description: text("description"),
  aiGeneratedReview: text("aiGeneratedReview"),
  genre: varchar("genre", { length: 100 }),
  pageCount: int("pageCount"),
  
  // Status
  status: bookStatusEnum.default("private").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }),
  rentDays: int("rentDays"), // 5-10 days for rent
  
  // Reading status
  isRead: boolean("isRead").default(false).notNull(),
  quizPassed: boolean("quizPassed").default(false).notNull(),
  quizScore: int("quizScore"),
  lastQuizAttempt: timestamp("lastQuizAttempt"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Book = typeof books.$inferSelect;
export type InsertBook = typeof books.$inferInsert;

// ==================== MATCHES ====================

export const swipes = mysqlTable("swipes", {
  id: int("id").autoincrement().primaryKey(),
  swiperId: int("swiperId").notNull(),
  swipedId: int("swipedId").notNull(),
  liked: boolean("liked").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Swipe = typeof swipes.$inferSelect;
export type InsertSwipe = typeof swipes.$inferInsert;

export const matches = mysqlTable("matches", {
  id: int("id").autoincrement().primaryKey(),
  user1Id: int("user1Id").notNull(),
  user2Id: int("user2Id").notNull(),
  commonBooksCount: int("commonBooksCount").default(0).notNull(),
  commonBooksPercentage: decimal("commonBooksPercentage", { precision: 5, scale: 2 }).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Match = typeof matches.$inferSelect;
export type InsertMatch = typeof matches.$inferInsert;

// ==================== MESSAGES ====================

export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  matchId: int("matchId").notNull(),
  senderId: int("senderId").notNull(),
  receiverId: int("receiverId").notNull(),
  content: text("content"),
  imageUrl: text("imageUrl"),
  
  // Soft delete (user sees as deleted, but stored for moderation)
  deletedBySender: boolean("deletedBySender").default(false).notNull(),
  deletedByReceiver: boolean("deletedByReceiver").default(false).notNull(),
  
  readAt: timestamp("readAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

// ==================== TRANSACTIONS ====================

export const transactions = mysqlTable("transactions", {
  id: int("id").autoincrement().primaryKey(),
  bookId: int("bookId").notNull(),
  sellerId: int("sellerId").notNull(),
  buyerId: int("buyerId").notNull(),
  
  type: transactionTypeEnum.notNull(),
  status: transactionStatusEnum.default("pending").notNull(),
  
  price: decimal("price", { precision: 10, scale: 2 }),
  depositAmount: decimal("depositAmount", { precision: 10, scale: 2 }),
  commission: decimal("commission", { precision: 10, scale: 2 }),
  
  // For lend/rent
  rentDays: int("rentDays"),
  dueDate: timestamp("dueDate"),
  
  // Meeting point
  cafeId: int("cafeId"),
  meetingTime: timestamp("meetingTime"),
  
  // Delivery confirmation
  deliveryCode: varchar("deliveryCode", { length: 6 }),
  deliveryConfirmedAt: timestamp("deliveryConfirmedAt"),
  
  // Return confirmation (for lend/rent)
  returnCode: varchar("returnCode", { length: 6 }),
  returnConfirmedAt: timestamp("returnConfirmedAt"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = typeof transactions.$inferInsert;

// ==================== QUIZ ====================

export const quizAttempts = mysqlTable("quizAttempts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  bookId: int("bookId").notNull(),
  
  questions: json("questions").notNull(), // Array of {question, options, correctAnswer}
  answers: json("answers"), // User's answers
  score: int("score"),
  passed: boolean("passed").default(false).notNull(),
  
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type QuizAttempt = typeof quizAttempts.$inferSelect;
export type InsertQuizAttempt = typeof quizAttempts.$inferInsert;

// ==================== CAFES ====================

export const cafes = mysqlTable("cafes", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  address: text("address").notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  
  phoneNumber: varchar("phoneNumber", { length: 15 }),
  imageUrl: text("imageUrl"),
  
  // Subscription
  isPartner: boolean("isPartner").default(false).notNull(),
  subscriptionExpiresAt: timestamp("subscriptionExpiresAt"),
  monthlyFee: decimal("monthlyFee", { precision: 10, scale: 2 }).default("5000").notNull(),
  
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Cafe = typeof cafes.$inferSelect;
export type InsertCafe = typeof cafes.$inferInsert;

// ==================== REPORTS ====================

export const reports = mysqlTable("reports", {
  id: int("id").autoincrement().primaryKey(),
  reporterId: int("reporterId").notNull(),
  reportedUserId: int("reportedUserId").notNull(),
  
  reason: text("reason").notNull(),
  evidence: json("evidence"), // Array of message IDs, image URLs, etc.
  
  status: reportStatusEnum.default("pending").notNull(),
  aiAnalysis: text("aiAnalysis"),
  aiDecision: varchar("aiDecision", { length: 50 }),
  adminNotes: text("adminNotes"),
  
  resolvedAt: timestamp("resolvedAt"),
  resolvedBy: int("resolvedBy"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Report = typeof reports.$inferSelect;
export type InsertReport = typeof reports.$inferInsert;

// ==================== PAYMENTS ====================

export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  
  type: mysqlEnum("type", ["membership", "deposit", "withdrawal", "commission"]).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  
  // PayTR integration
  paytrOrderId: varchar("paytrOrderId", { length: 100 }),
  paytrToken: varchar("paytrToken", { length: 255 }),
  status: mysqlEnum("status", ["pending", "completed", "failed", "refunded"]).default("pending").notNull(),
  
  metadata: json("metadata"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

// ==================== ADMIN SETTINGS ====================

export const adminSettings = mysqlTable("adminSettings", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value").notNull(),
  description: text("description"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AdminSetting = typeof adminSettings.$inferSelect;
export type InsertAdminSetting = typeof adminSettings.$inferInsert;

// Default settings:
// - match_book_percentage: 30
// - match_max_age_diff: 5
// - match_max_distance_km: 20
// - free_matches_per_month: 2
// - silver_matches_per_month: 4
// - gold_matches_per_month: 8
// - commission_rate: 10
// - min_deposit: 500
// - quiz_pass_score: 3
// - quiz_retry_days: 3
