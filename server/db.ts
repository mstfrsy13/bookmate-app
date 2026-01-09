import { eq, and, or, sql, desc, asc, gte, lte, ne, like } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users, 
  books, 
  InsertBook,
  swipes,
  InsertSwipe,
  matches,
  InsertMatch,
  messages,
  InsertMessage,
  transactions,
  InsertTransaction,
  quizAttempts,
  InsertQuizAttempt,
  cafes,
  InsertCafe,
  reports,
  InsertReport,
  otpCodes,
  InsertOtpCode,
  payments,
  InsertPayment,
  adminSettings,
  InsertAdminSetting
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

// ==================== USER QUERIES ====================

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

    const textFields = ["name", "email", "loginMethod", "phoneNumber"] as const;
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

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserByPhone(phoneNumber: string) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(users).where(eq(users.phoneNumber, phoneNumber)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserProfile(userId: number, data: Partial<InsertUser>) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(users).set(data).where(eq(users.id, userId));
}

export async function updateUserLocation(userId: number, latitude: string, longitude: string) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(users).set({ latitude, longitude }).where(eq(users.id, userId));
}

// ==================== OTP QUERIES ====================

export async function createOtp(data: InsertOtpCode) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.insert(otpCodes).values(data);
  return result[0].insertId;
}

export async function getLatestOtp(phoneNumber: string) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select()
    .from(otpCodes)
    .where(
      and(
        eq(otpCodes.phoneNumber, phoneNumber),
        eq(otpCodes.verified, false),
        gte(otpCodes.expiresAt, new Date())
      )
    )
    .orderBy(desc(otpCodes.createdAt))
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function incrementOtpAttempts(otpId: number) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(otpCodes)
    .set({ attempts: sql`${otpCodes.attempts} + 1` })
    .where(eq(otpCodes.id, otpId));
}

export async function verifyOtp(otpId: number) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(otpCodes)
    .set({ verified: true })
    .where(eq(otpCodes.id, otpId));
}

export async function countRecentOtpRequests(phoneNumber: string, minutes: number = 60) {
  const db = await getDb();
  if (!db) return 0;
  
  const cutoff = new Date(Date.now() - minutes * 60 * 1000);
  const result = await db.select({ count: sql<number>`count(*)` })
    .from(otpCodes)
    .where(
      and(
        eq(otpCodes.phoneNumber, phoneNumber),
        gte(otpCodes.createdAt, cutoff)
      )
    );
  
  return result[0]?.count ?? 0;
}

// ==================== BOOK QUERIES ====================

export async function createBook(data: InsertBook) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.insert(books).values(data);
  return result[0].insertId;
}

export async function getBookById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(books).where(eq(books.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserBooks(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(books).where(eq(books.userId, userId)).orderBy(desc(books.createdAt));
}

export async function getUserReadBooks(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select()
    .from(books)
    .where(and(eq(books.userId, userId), eq(books.isRead, true)))
    .orderBy(desc(books.createdAt));
}

export async function updateBook(bookId: number, data: Partial<InsertBook>) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(books).set(data).where(eq(books.id, bookId));
}

export async function getAvailableBooks(excludeUserId: number, status?: string) {
  const db = await getDb();
  if (!db) return [];
  
  const conditions = [ne(books.userId, excludeUserId), ne(books.status, "private")];
  if (status) {
    conditions.push(eq(books.status, status as any));
  }
  
  return await db.select().from(books).where(and(...conditions)).orderBy(desc(books.createdAt));
}

// ==================== SWIPE & MATCH QUERIES ====================

export async function createSwipe(data: InsertSwipe) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.insert(swipes).values(data);
  return result[0].insertId;
}

export async function getSwipe(swiperId: number, swipedId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select()
    .from(swipes)
    .where(and(eq(swipes.swiperId, swiperId), eq(swipes.swipedId, swipedId)))
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function checkMutualLike(user1Id: number, user2Id: number) {
  const db = await getDb();
  if (!db) return false;
  
  const result = await db.select()
    .from(swipes)
    .where(
      and(
        eq(swipes.swiperId, user2Id),
        eq(swipes.swipedId, user1Id),
        eq(swipes.liked, true)
      )
    )
    .limit(1);
  
  return result.length > 0;
}

export async function createMatch(data: InsertMatch) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.insert(matches).values(data);
  return result[0].insertId;
}

export async function getUserMatches(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select()
    .from(matches)
    .where(
      and(
        or(eq(matches.user1Id, userId), eq(matches.user2Id, userId)),
        eq(matches.isActive, true)
      )
    )
    .orderBy(desc(matches.createdAt));
}

export async function getMatchById(matchId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(matches).where(eq(matches.id, matchId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getSwipedUserIds(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select({ swipedId: swipes.swipedId })
    .from(swipes)
    .where(eq(swipes.swiperId, userId));
  
  return result.map(r => r.swipedId);
}

// ==================== MESSAGE QUERIES ====================

export async function createMessage(data: InsertMessage) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.insert(messages).values(data);
  return result[0].insertId;
}

export async function getMatchMessages(matchId: number, userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select()
    .from(messages)
    .where(
      and(
        eq(messages.matchId, matchId),
        or(
          and(eq(messages.senderId, userId), eq(messages.deletedBySender, false)),
          and(eq(messages.receiverId, userId), eq(messages.deletedByReceiver, false))
        )
      )
    )
    .orderBy(asc(messages.createdAt));
}

export async function markMessagesAsRead(matchId: number, receiverId: number) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(messages)
    .set({ readAt: new Date() })
    .where(
      and(
        eq(messages.matchId, matchId),
        eq(messages.receiverId, receiverId),
        sql`${messages.readAt} IS NULL`
      )
    );
}

export async function softDeleteMessage(messageId: number, userId: number, isSender: boolean) {
  const db = await getDb();
  if (!db) return;
  
  const updateData = isSender ? { deletedBySender: true } : { deletedByReceiver: true };
  await db.update(messages).set(updateData).where(eq(messages.id, messageId));
}

// ==================== TRANSACTION QUERIES ====================

export async function createTransaction(data: InsertTransaction) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.insert(transactions).values(data);
  return result[0].insertId;
}

export async function getTransactionById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(transactions).where(eq(transactions.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserTransactions(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select()
    .from(transactions)
    .where(or(eq(transactions.sellerId, userId), eq(transactions.buyerId, userId)))
    .orderBy(desc(transactions.createdAt));
}

export async function updateTransaction(transactionId: number, data: Partial<InsertTransaction>) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(transactions).set(data).where(eq(transactions.id, transactionId));
}

// ==================== QUIZ QUERIES ====================

export async function createQuizAttempt(data: InsertQuizAttempt) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.insert(quizAttempts).values(data);
  return result[0].insertId;
}

export async function getQuizAttemptById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(quizAttempts).where(eq(quizAttempts.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getLastQuizAttempt(userId: number, bookId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select()
    .from(quizAttempts)
    .where(and(eq(quizAttempts.userId, userId), eq(quizAttempts.bookId, bookId)))
    .orderBy(desc(quizAttempts.createdAt))
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function updateQuizAttempt(attemptId: number, data: Partial<InsertQuizAttempt>) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(quizAttempts).set(data).where(eq(quizAttempts.id, attemptId));
}

// ==================== CAFE QUERIES ====================

export async function createCafe(data: InsertCafe) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.insert(cafes).values(data);
  return result[0].insertId;
}

export async function getCafeById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(cafes).where(eq(cafes.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getActiveCafes() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select()
    .from(cafes)
    .where(and(eq(cafes.isActive, true), eq(cafes.isPartner, true)))
    .orderBy(asc(cafes.name));
}

export async function updateCafe(cafeId: number, data: Partial<InsertCafe>) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(cafes).set(data).where(eq(cafes.id, cafeId));
}

// ==================== REPORT QUERIES ====================

export async function createReport(data: InsertReport) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.insert(reports).values(data);
  return result[0].insertId;
}

export async function getReportById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(reports).where(eq(reports.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getPendingReports() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select()
    .from(reports)
    .where(eq(reports.status, "pending"))
    .orderBy(asc(reports.createdAt));
}

export async function updateReport(reportId: number, data: Partial<InsertReport>) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(reports).set(data).where(eq(reports.id, reportId));
}

// ==================== PAYMENT QUERIES ====================

export async function createPayment(data: InsertPayment) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.insert(payments).values(data);
  return result[0].insertId;
}

export async function getPaymentById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(payments).where(eq(payments.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserPayments(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select()
    .from(payments)
    .where(eq(payments.userId, userId))
    .orderBy(desc(payments.createdAt));
}

export async function updatePayment(paymentId: number, data: Partial<InsertPayment>) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(payments).set(data).where(eq(payments.id, paymentId));
}

// ==================== ADMIN SETTINGS QUERIES ====================

export async function getSetting(key: string) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select()
    .from(adminSettings)
    .where(eq(adminSettings.key, key))
    .limit(1);
  
  return result.length > 0 ? result[0].value : undefined;
}

export async function setSetting(key: string, value: string, description?: string) {
  const db = await getDb();
  if (!db) return;
  
  await db.insert(adminSettings)
    .values({ key, value, description })
    .onDuplicateKeyUpdate({ set: { value, description } });
}

export async function getAllSettings() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(adminSettings);
}

// ==================== MATCHING ALGORITHM HELPERS ====================

export async function calculateCommonBooks(user1Id: number, user2Id: number) {
  const db = await getDb();
  if (!db) return { count: 0, percentage: 0 };
  
  // Get read books for both users
  const user1Books = await getUserReadBooks(user1Id);
  const user2Books = await getUserReadBooks(user2Id);
  
  if (user1Books.length === 0 || user2Books.length === 0) {
    return { count: 0, percentage: 0 };
  }
  
  // Find common books by title (case insensitive)
  const user1Titles = new Set(user1Books.map(b => b.title.toLowerCase()));
  const commonBooks = user2Books.filter(b => user1Titles.has(b.title.toLowerCase()));
  
  const minBookCount = Math.min(user1Books.length, user2Books.length);
  const percentage = (commonBooks.length / minBookCount) * 100;
  
  return { count: commonBooks.length, percentage };
}

export async function getMatchCandidates(
  userId: number,
  userGender: string,
  userBirthDate: Date,
  userLat: number,
  userLng: number,
  maxAgeDiff: number = 5,
  maxDistanceKm: number = 20,
  minBookPercentage: number = 30
) {
  const db = await getDb();
  if (!db) return [];
  
  // Get already swiped users
  const swipedIds = await getSwipedUserIds(userId);
  
  // Calculate age range
  const now = new Date();
  const userAge = now.getFullYear() - userBirthDate.getFullYear();
  const minBirthDate = new Date(now.getFullYear() - userAge - maxAgeDiff, now.getMonth(), now.getDate());
  const maxBirthDate = new Date(now.getFullYear() - userAge + maxAgeDiff, now.getMonth(), now.getDate());
  
  // Determine target gender (opposite)
  const targetGender = userGender === "male" ? "female" : "male";
  
  // Get potential candidates
  const candidates = await db.select()
    .from(users)
    .where(
      and(
        ne(users.id, userId),
        eq(users.gender, targetGender),
        eq(users.matchingEnabled, true),
        eq(users.status, "active"),
        gte(users.birthDate, minBirthDate),
        lte(users.birthDate, maxBirthDate)
      )
    );
  
  // Filter by distance and book compatibility
  const validCandidates = [];
  for (const candidate of candidates) {
    // Skip already swiped
    if (swipedIds.includes(candidate.id)) continue;
    
    // Check distance
    if (candidate.latitude && candidate.longitude) {
      const distance = calculateDistance(
        userLat, userLng,
        parseFloat(candidate.latitude), parseFloat(candidate.longitude)
      );
      if (distance > maxDistanceKm) continue;
    }
    
    // Check book compatibility
    const { percentage } = await calculateCommonBooks(userId, candidate.id);
    if (percentage >= minBookPercentage) {
      validCandidates.push({ ...candidate, commonBooksPercentage: percentage });
    }
  }
  
  return validCandidates;
}

// Haversine formula for distance calculation
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}
