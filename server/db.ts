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
  
  const matchList = await db.select()
    .from(matches)
    .where(
      and(
        or(eq(matches.user1Id, userId), eq(matches.user2Id, userId)),
        eq(matches.isActive, true)
      )
    )
    .orderBy(desc(matches.createdAt));
  
  // Fetch other user details for each match
  const matchesWithUsers = await Promise.all(
    matchList.map(async (match) => {
      const otherUserId = match.user1Id === userId ? match.user2Id : match.user1Id;
      const otherUser = await getUserById(otherUserId);
      return {
        matchId: match.id,
        ...match,
        otherUser: otherUser ? {
          id: otherUser.id,
          name: otherUser.name,
          profilePhotoUrl: otherUser.profilePhotoUrl,
          bio: otherUser.bio,
        } : null
      };
    })
  );
  
  return matchesWithUsers;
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

export async function getMatchMessages(matchId: number, userId: number, limit: number = 50, offset: number = 0) {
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
    .orderBy(desc(messages.createdAt))
    .limit(limit)
    .offset(offset);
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


// ==================== PASSWORD AUTH QUERIES ====================

export async function createUserWithPassword(data: {
  openId: string;
  phoneNumber: string;
  name: string;
  passwordHash: string;
  isPhoneVerified: boolean;
  loginMethod: string;
}): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(users).values({
    openId: data.openId,
    phoneNumber: data.phoneNumber,
    name: data.name,
    passwordHash: data.passwordHash,
    isPhoneVerified: data.isPhoneVerified,
    loginMethod: data.loginMethod,
  });
  
  return result[0].insertId;
}

export async function updateUserPassword(userId: number, passwordHash: string) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(users)
    .set({ passwordHash })
    .where(eq(users.id, userId));
}

export async function updateUserLastSignedIn(userId: number) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(users)
    .set({ lastSignedIn: new Date() })
    .where(eq(users.id, userId));
}

// ==================== ADDITIONAL HELPER QUERIES ====================

export async function getUserBookCount(userId: number): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  
  const result = await db.select({ count: sql<number>`count(*)` })
    .from(books)
    .where(eq(books.userId, userId));
  
  return result[0]?.count ?? 0;
}

export async function getUserMatchCount(userId: number): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  
  const result = await db.select({ count: sql<number>`count(*)` })
    .from(matches)
    .where(
      and(
        or(eq(matches.user1Id, userId), eq(matches.user2Id, userId)),
        eq(matches.isActive, true)
      )
    );
  
  return result[0]?.count ?? 0;
}

export async function getUserTrustPoints(userId: number): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  
  const result = await db.select({ trustPoints: users.trustPoints })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  
  return result[0]?.trustPoints ?? 0;
}

export async function addTrustPoints(userId: number, points: number) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(users)
    .set({ trustPoints: sql`${users.trustPoints} + ${points}` })
    .where(eq(users.id, userId));
}

export async function updateUserDeposit(userId: number, amount: number) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(users)
    .set({ depositBalance: sql`${users.depositBalance} + ${amount}` })
    .where(eq(users.id, userId));
}

export async function decrementMatchesLeft(userId: number) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(users)
    .set({ matchesLeft: sql`GREATEST(${users.matchesLeft} - 1, 0)` })
    .where(eq(users.id, userId));
}

export async function getMutualSwipe(swiperId: number, swipedId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select()
    .from(swipes)
    .where(
      and(
        eq(swipes.swiperId, swiperId),
        eq(swipes.swipedId, swipedId),
        eq(swipes.liked, true)
      )
    )
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function getCommonBooksPercentage(user1Id: number, user2Id: number) {
  return await calculateCommonBooks(user1Id, user2Id);
}

export async function getAdminSettings(): Promise<Record<string, string>> {
  const db = await getDb();
  if (!db) return {};
  
  const settings = await db.select().from(adminSettings);
  const result: Record<string, string> = {};
  for (const setting of settings) {
    result[setting.key] = setting.value;
  }
  return result;
}

export async function updateAdminSetting(key: string, value: string) {
  const db = await getDb();
  if (!db) return;
  
  await db.insert(adminSettings)
    .values({ key, value })
    .onDuplicateKeyUpdate({ set: { value } });
}

export async function getPotentialMatches(userId: number, criteria: {
  minBookPercentage: number;
  maxAgeDiff: number;
  maxDistanceKm: number;
  userLat: number | null;
  userLng: number | null;
  userGender: string | null;
  userBirthDate: Date | null;
}) {
  const db = await getDb();
  if (!db) return [];
  
  // If user doesn't have required info, return empty
  if (!criteria.userGender || !criteria.userBirthDate) {
    return [];
  }
  
  // Get already swiped users
  const swipedIds = await getSwipedUserIds(userId);
  
  // Determine target gender (opposite)
  const targetGender = criteria.userGender === "male" ? "female" : "male";
  
  // Calculate age range
  const now = new Date();
  const userAge = now.getFullYear() - criteria.userBirthDate.getFullYear();
  
  // Get potential candidates
  const candidates = await db.select()
    .from(users)
    .where(
      and(
        ne(users.id, userId),
        eq(users.gender, targetGender),
        eq(users.matchingEnabled, true),
        eq(users.status, "active")
      )
    );
  
  // Filter candidates
  const validCandidates = [];
  for (const candidate of candidates) {
    // Skip already swiped
    if (swipedIds.includes(candidate.id)) continue;
    
    // Check age
    if (candidate.birthDate) {
      const candidateAge = now.getFullYear() - candidate.birthDate.getFullYear();
      if (Math.abs(candidateAge - userAge) > criteria.maxAgeDiff) continue;
    }
    
    // Check distance if user has location
    if (criteria.userLat && criteria.userLng && candidate.latitude && candidate.longitude) {
      const distance = calculateDistance(
        criteria.userLat, criteria.userLng,
        parseFloat(candidate.latitude), parseFloat(candidate.longitude)
      );
      if (distance > criteria.maxDistanceKm) continue;
    }
    
    // Check book compatibility
    const { percentage, count } = await calculateCommonBooks(userId, candidate.id);
    if (percentage >= criteria.minBookPercentage || count >= 1) {
      // Get candidate's books for display
      const candidateBooks = await getUserReadBooks(candidate.id);
      validCandidates.push({ 
        ...candidate, 
        commonBooksPercentage: percentage,
        commonBooksCount: count,
        books: candidateBooks.slice(0, 5) // Show first 5 books
      });
    }
  }
  
  return validCandidates;
}

export async function deleteBook(bookId: number) {
  const db = await getDb();
  if (!db) return;
  
  await db.delete(books).where(eq(books.id, bookId));
}

export async function getMessageById(messageId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select()
    .from(messages)
    .where(eq(messages.id, messageId))
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function completeQuizAttempt(attemptId: number, answers: number[], score: number, passed: boolean) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(quizAttempts)
    .set({ 
      answers: JSON.stringify(answers), 
      score, 
      passed, 
      completedAt: new Date() 
    })
    .where(eq(quizAttempts.id, attemptId));
}

export async function updateBookQuizStatus(bookId: number, score: number) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(books)
    .set({ 
      quizPassed: true, 
      quizScore: score, 
      isRead: true,
      lastQuizAttempt: new Date() 
    })
    .where(eq(books.id, bookId));
}

export async function updateBookLastQuizAttempt(bookId: number) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(books)
    .set({ lastQuizAttempt: new Date() })
    .where(eq(books.id, bookId));
}

export async function getNearbyPartnerCafes(latitude?: number, longitude?: number, maxDistance: number = 20) {
  const db = await getDb();
  if (!db) return [];
  
  const allCafes = await db.select()
    .from(cafes)
    .where(
      and(
        eq(cafes.isPartner, true),
        eq(cafes.isActive, true)
      )
    );
  
  if (!latitude || !longitude) {
    return allCafes;
  }
  
  // Filter by distance
  return allCafes.filter(cafe => {
    const distance = calculateDistance(
      latitude, longitude,
      parseFloat(cafe.latitude), parseFloat(cafe.longitude)
    );
    return distance <= maxDistance;
  });
}

export async function getAllCafes() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(cafes).orderBy(desc(cafes.createdAt));
}

export async function getUsers(page: number = 1, limit: number = 20, search?: string) {
  const db = await getDb();
  if (!db) return { users: [], total: 0 };
  
  const offset = (page - 1) * limit;
  
  let query = db.select().from(users);
  
  if (search) {
    query = query.where(
      or(
        like(users.name, `%${search}%`),
        like(users.phoneNumber, `%${search}%`)
      )
    ) as any;
  }
  
  const userList = await query.limit(limit).offset(offset);
  
  const countResult = await db.select({ count: sql<number>`count(*)` }).from(users);
  const total = countResult[0]?.count ?? 0;
  
  return { users: userList, total };
}

export async function updateUserStatus(userId: number, status: 'active' | 'suspended_week' | 'suspended_month' | 'banned', suspendedUntil?: Date) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(users)
    .set({ status, suspendedUntil })
    .where(eq(users.id, userId));
}

export async function incrementViolationCount(userId: number) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(users)
    .set({ violationCount: sql`${users.violationCount} + 1` })
    .where(eq(users.id, userId));
}

export async function resolveReport(reportId: number, resolvedBy: number, decision: string, notes?: string) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(reports)
    .set({ 
      status: 'resolved',
      resolvedAt: new Date(),
      resolvedBy,
      aiDecision: decision,
      adminNotes: notes
    })
    .where(eq(reports.id, reportId));
}

export async function confirmDelivery(transactionId: number) {
  const db = await getDb();
  if (!db) return;
  
  // Generate return code for lend/rent transactions
  const returnCode = Math.random().toString().slice(2, 8);
  
  await db.update(transactions)
    .set({ 
      status: 'in_progress',
      deliveryConfirmedAt: new Date(),
      returnCode
    })
    .where(eq(transactions.id, transactionId));
}

export async function confirmReturn(transactionId: number) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(transactions)
    .set({ 
      status: 'completed',
      returnConfirmedAt: new Date()
    })
    .where(eq(transactions.id, transactionId));
}

export async function returnDeposit(userId: number, amount: number) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(users)
    .set({ depositBalance: sql`${users.depositBalance} + ${amount}` })
    .where(eq(users.id, userId));
}
