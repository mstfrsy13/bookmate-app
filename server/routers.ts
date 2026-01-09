import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import { invokeLLM } from "./_core/llm";
import { storagePut } from "./storage";
import { nanoid } from "nanoid";
import { sendSms, generateOtpCode, createOtpMessage } from "./sms";
import { SignJWT } from "jose";
import { ENV } from "./_core/env";

// Password hashing using Web Crypto API
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const passwordHash = await hashPassword(password);
  return passwordHash === hash;
}

// Create JWT session token
async function createSessionToken(userId: number, openId: string): Promise<string> {
  const secret = new TextEncoder().encode(ENV.jwtSecret);
  const token = await new SignJWT({ sub: openId, userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('30d')
    .sign(secret);
  return token;
}

// ==================== AUTH ROUTER ====================

const authRouter = router({
  me: publicProcedure.query(opts => opts.ctx.user),
  
  logout: publicProcedure.mutation(({ ctx }) => {
    const cookieOptions = getSessionCookieOptions(ctx.req);
    ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
    return { success: true } as const;
  }),
  
  // Send OTP to phone number (for registration or password reset)
  sendOtp: publicProcedure
    .input(z.object({
      phoneNumber: z.string().regex(/^[0-9]{10}$/, "Geçerli bir telefon numarası giriniz (10 haneli)"),
      purpose: z.enum(["register", "reset_password"]).default("register")
    }))
    .mutation(async ({ input }) => {
      const formattedPhone = `+90${input.phoneNumber}`;
      
      // Check if user exists for registration
      const existingUser = await db.getUserByPhone(formattedPhone);
      if (input.purpose === "register" && existingUser) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "Bu telefon numarası zaten kayıtlı. Giriş yapmayı deneyin."
        });
      }
      
      if (input.purpose === "reset_password" && !existingUser) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Bu telefon numarası ile kayıtlı kullanıcı bulunamadı."
        });
      }
      
      // Rate limiting: max 5 OTP requests per hour
      const recentCount = await db.countRecentOtpRequests(formattedPhone, 60);
      if (recentCount >= 5) {
        throw new TRPCError({
          code: "TOO_MANY_REQUESTS",
          message: "Çok fazla OTP isteği gönderildi. Lütfen 1 saat sonra tekrar deneyin."
        });
      }
      
      // Generate 6-digit OTP
      const code = generateOtpCode();
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes
      
      // Save OTP to database
      await db.createOtp({
        phoneNumber: formattedPhone,
        code,
        expiresAt,
      });
      
      // Send SMS via Netgsm
      const smsResult = await sendSms({
        phone: formattedPhone,
        message: createOtpMessage(code)
      });
      
      if (!smsResult.success) {
        console.error(`[OTP] SMS send failed for ${formattedPhone}:`, smsResult.error);
        // In development, log the code
        console.log(`[OTP] Code for ${formattedPhone}: ${code}`);
      } else {
        console.log(`[OTP] SMS sent successfully to ${formattedPhone}, jobId: ${smsResult.jobId}`);
      }
      
      return { 
        success: true, 
        message: "Doğrulama kodu gönderildi",
        expiresIn: 300 // 5 minutes in seconds
      };
    }),
  
  // Verify OTP (returns a temporary token for password creation)
  verifyOtp: publicProcedure
    .input(z.object({
      phoneNumber: z.string(),
      code: z.string().length(6)
    }))
    .mutation(async ({ input }) => {
      const formattedPhone = input.phoneNumber.startsWith('+90') 
        ? input.phoneNumber 
        : `+90${input.phoneNumber}`;
      
      const otp = await db.getLatestOtp(formattedPhone);
      
      if (!otp) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Doğrulama kodu bulunamadı veya süresi dolmuş"
        });
      }
      
      if (otp.attempts >= 3) {
        throw new TRPCError({
          code: "TOO_MANY_REQUESTS",
          message: "Çok fazla yanlış deneme. Lütfen yeni bir kod isteyin."
        });
      }
      
      if (otp.code !== input.code) {
        await db.incrementOtpAttempts(otp.id);
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Yanlış doğrulama kodu"
        });
      }
      
      // Mark OTP as verified
      await db.verifyOtp(otp.id);
      
      // Check if user exists
      const existingUser = await db.getUserByPhone(formattedPhone);
      
      return {
        success: true,
        isNewUser: !existingUser,
        phoneNumber: formattedPhone,
        userId: existingUser?.id
      };
    }),
  
  // Register with password (after OTP verification)
  register: publicProcedure
    .input(z.object({
      phoneNumber: z.string(),
      password: z.string().min(6, "Şifre en az 6 karakter olmalıdır"),
      name: z.string().min(2, "İsim en az 2 karakter olmalıdır").max(100),
    }))
    .mutation(async ({ ctx, input }) => {
      const formattedPhone = input.phoneNumber.startsWith('+90') 
        ? input.phoneNumber 
        : `+90${input.phoneNumber}`;
      
      // Check if OTP was verified recently
      const otp = await db.getLatestOtp(formattedPhone);
      if (!otp || !otp.verified) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Lütfen önce telefon numaranızı doğrulayın"
        });
      }
      
      // Check if user already exists
      const existingUser = await db.getUserByPhone(formattedPhone);
      if (existingUser) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "Bu telefon numarası zaten kayıtlı"
        });
      }
      
      // Hash password
      const passwordHash = await hashPassword(input.password);
      
      // Create user with openId based on phone
      const openId = `phone_${formattedPhone.replace('+', '')}`;
      
      // Create user
      const userId = await db.createUserWithPassword({
        openId,
        phoneNumber: formattedPhone,
        name: input.name,
        passwordHash,
        isPhoneVerified: true,
        loginMethod: 'phone',
      });
      
      // Create session token
      const token = await createSessionToken(userId, openId);
      
      // Set session cookie
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.cookie(COOKIE_NAME, token, {
        ...cookieOptions,
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      });
      
      return {
        success: true,
        userId,
        message: "Kayıt başarılı"
      };
    }),
  
  // Login with phone + password
  login: publicProcedure
    .input(z.object({
      phoneNumber: z.string().regex(/^[0-9]{10}$/, "Geçerli bir telefon numarası giriniz (10 haneli)"),
      password: z.string().min(1, "Şifre gereklidir"),
    }))
    .mutation(async ({ ctx, input }) => {
      const formattedPhone = `+90${input.phoneNumber}`;
      
      // Get user by phone
      const user = await db.getUserByPhone(formattedPhone);
      if (!user) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Bu telefon numarası ile kayıtlı kullanıcı bulunamadı"
        });
      }
      
      // Check if user has password
      if (!user.passwordHash) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Bu hesap için şifre belirlenmemiş. Lütfen şifre sıfırlama yapın."
        });
      }
      
      // Verify password
      const isValid = await verifyPassword(input.password, user.passwordHash);
      if (!isValid) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Yanlış şifre"
        });
      }
      
      // Check if user is banned/suspended
      if (user.status === 'banned') {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Hesabınız kalıcı olarak askıya alınmıştır"
        });
      }
      
      if ((user.status === 'suspended_week' || user.status === 'suspended_month') && user.suspendedUntil) {
        if (new Date() < user.suspendedUntil) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: `Hesabınız ${user.suspendedUntil.toLocaleDateString('tr-TR')} tarihine kadar askıya alınmıştır`
          });
        }
      }
      
      // Update last signed in
      await db.updateUserLastSignedIn(user.id);
      
      // Create session token
      const token = await createSessionToken(user.id, user.openId);
      
      // Set session cookie
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.cookie(COOKIE_NAME, token, {
        ...cookieOptions,
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      });
      
      return {
        success: true,
        userId: user.id,
        name: user.name,
        message: "Giriş başarılı"
      };
    }),
  
  // Reset password (after OTP verification)
  resetPassword: publicProcedure
    .input(z.object({
      phoneNumber: z.string(),
      newPassword: z.string().min(6, "Şifre en az 6 karakter olmalıdır"),
    }))
    .mutation(async ({ input }) => {
      const formattedPhone = input.phoneNumber.startsWith('+90') 
        ? input.phoneNumber 
        : `+90${input.phoneNumber}`;
      
      // Check if OTP was verified recently
      const otp = await db.getLatestOtp(formattedPhone);
      if (!otp || !otp.verified) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Lütfen önce telefon numaranızı doğrulayın"
        });
      }
      
      // Get user
      const user = await db.getUserByPhone(formattedPhone);
      if (!user) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Kullanıcı bulunamadı"
        });
      }
      
      // Hash new password
      const passwordHash = await hashPassword(input.newPassword);
      
      // Update password
      await db.updateUserPassword(user.id, passwordHash);
      
      return {
        success: true,
        message: "Şifreniz başarıyla güncellendi"
      };
    }),
  
  // Change password (for logged in users)
  changePassword: protectedProcedure
    .input(z.object({
      currentPassword: z.string().min(1, "Mevcut şifre gereklidir"),
      newPassword: z.string().min(6, "Yeni şifre en az 6 karakter olmalıdır"),
    }))
    .mutation(async ({ ctx, input }) => {
      const user = await db.getUserById(ctx.user.id);
      if (!user) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Kullanıcı bulunamadı"
        });
      }
      
      // Verify current password
      if (user.passwordHash) {
        const isValid = await verifyPassword(input.currentPassword, user.passwordHash);
        if (!isValid) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Mevcut şifre yanlış"
          });
        }
      }
      
      // Hash new password
      const passwordHash = await hashPassword(input.newPassword);
      
      // Update password
      await db.updateUserPassword(ctx.user.id, passwordHash);
      
      return {
        success: true,
        message: "Şifreniz başarıyla güncellendi"
      };
    }),
});

// ==================== USER ROUTER ====================

const userRouter = router({
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    return await db.getUserById(ctx.user.id);
  }),
  
  updateProfile: protectedProcedure
    .input(z.object({
      name: z.string().min(2).max(100).optional(),
      bio: z.string().max(500).optional(),
      birthDate: z.string().optional(),
      gender: z.enum(["male", "female", "other"]).optional(),
      matchingEnabled: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const updateData: any = { ...input };
      if (input.birthDate) {
        updateData.birthDate = new Date(input.birthDate);
      }
      await db.updateUserProfile(ctx.user.id, updateData);
      return { success: true };
    }),
  
  updateLocation: protectedProcedure
    .input(z.object({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
    }))
    .mutation(async ({ ctx, input }) => {
      await db.updateUserLocation(
        ctx.user.id, 
        input.latitude.toString(), 
        input.longitude.toString()
      );
      return { success: true };
    }),
  
  uploadProfilePhoto: protectedProcedure
    .input(z.object({
      imageBase64: z.string(),
      mimeType: z.string().default("image/jpeg"),
    }))
    .mutation(async ({ ctx, input }) => {
      const buffer = Buffer.from(input.imageBase64, 'base64');
      const fileKey = `profiles/${ctx.user.id}/${nanoid()}.jpg`;
      const { url } = await storagePut(fileKey, buffer, input.mimeType);
      
      await db.updateUserProfile(ctx.user.id, { profilePhotoUrl: url });
      return { success: true, url };
    }),
  
  addDeposit: protectedProcedure
    .input(z.object({
      amount: z.number().min(500, "Minimum depozito 500 TL'dir"),
    }))
    .mutation(async ({ ctx, input }) => {
      await db.updateUserDeposit(ctx.user.id, input.amount);
      return { success: true };
    }),
    
  getStats: protectedProcedure.query(async ({ ctx }) => {
    const [bookCount, matchCount, trustPoints] = await Promise.all([
      db.getUserBookCount(ctx.user.id),
      db.getUserMatchCount(ctx.user.id),
      db.getUserTrustPoints(ctx.user.id),
    ]);
    
    const user = await db.getUserById(ctx.user.id);
    
    return {
      bookCount,
      matchCount,
      trustPoints,
      matchesLeft: user?.matchesLeft ?? 0,
      membershipTier: user?.membershipTier ?? 'kitap_kurdu',
    };
  }),
});

// ==================== BOOK ROUTER ====================

const bookRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    return await db.getUserBooks(ctx.user.id);
  }),
  
  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return await db.getBookById(input.id);
    }),
  
  analyzeFromImage: protectedProcedure
    .input(z.object({
      imageBase64: z.string(),
      mimeType: z.string().default("image/jpeg"),
    }))
    .mutation(async ({ ctx, input }) => {
      // Upload image to S3
      const buffer = Buffer.from(input.imageBase64, 'base64');
      const fileKey = `books/${ctx.user.id}/${nanoid()}.jpg`;
      const { url: coverImageUrl } = await storagePut(fileKey, buffer, input.mimeType);
      
      // Use AI to analyze book cover
      const response = await invokeLLM({
        messages: [
          {
            role: "system",
            content: `Sen bir kitap tanıma asistanısın. Kitap kapağı fotoğrafından kitap bilgilerini çıkar.
            JSON formatında yanıt ver: { "title": "...", "author": "...", "genre": "...", "description": "...", "review": "..." }
            - title: Kitabın tam adı
            - author: Yazarın adı
            - genre: Kitap türü (Roman, Şiir, Tarih, Bilim, Felsefe, vb.)
            - description: Kitap hakkında kısa açıklama (2-3 cümle)
            - review: Kitap hakkında öznel bir yorum/değerlendirme (3-4 cümle)`
          },
          {
            role: "user",
            content: [
              { type: "text", text: "Bu kitap kapağındaki kitabı tanımla ve bilgilerini çıkar." },
              { type: "image_url", image_url: { url: coverImageUrl } }
            ]
          }
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "book_info",
            strict: true,
            schema: {
              type: "object",
              properties: {
                title: { type: "string" },
                author: { type: "string" },
                genre: { type: "string" },
                description: { type: "string" },
                review: { type: "string" }
              },
              required: ["title", "author", "genre", "description", "review"],
              additionalProperties: false
            }
          }
        }
      });
      
      const content = response.choices[0]?.message?.content;
      let bookInfo;
      try {
        bookInfo = typeof content === 'string' ? JSON.parse(content) : content;
      } catch {
        bookInfo = {
          title: "Bilinmeyen Kitap",
          author: "Bilinmeyen Yazar",
          genre: "Genel",
          description: "Kitap bilgileri çıkarılamadı.",
          review: ""
        };
      }
      
      return {
        ...bookInfo,
        coverImageUrl,
      };
    }),
  
  add: protectedProcedure
    .input(z.object({
      title: z.string().min(1),
      author: z.string().optional(),
      genre: z.string().optional(),
      description: z.string().optional(),
      aiGeneratedReview: z.string().optional(),
      coverImageUrl: z.string().optional(),
      isbn: z.string().optional(),
      pageCount: z.number().optional(),
      isRead: z.boolean().default(false),
      status: z.enum(["private", "gift", "lend", "rent", "sell"]).default("private"),
      price: z.number().optional(),
      rentDays: z.number().min(5).max(10).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const bookId = await db.createBook({
        userId: ctx.user.id,
        ...input,
        price: input.price?.toString(),
      });
      
      // Award trust points for adding books
      if (input.status === 'gift' || input.status === 'lend') {
        await db.addTrustPoints(ctx.user.id, 10);
      }
      
      return { success: true, bookId };
    }),
  
  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      status: z.enum(["private", "gift", "lend", "rent", "sell"]).optional(),
      price: z.number().optional(),
      rentDays: z.number().min(5).max(10).optional(),
      isRead: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const book = await db.getBookById(input.id);
      if (!book || book.userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Kitap bulunamadı" });
      }
      
      await db.updateBook(input.id, {
        status: input.status,
        price: input.price?.toString(),
        rentDays: input.rentDays,
        isRead: input.isRead,
      });
      
      return { success: true };
    }),
  
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const book = await db.getBookById(input.id);
      if (!book || book.userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Kitap bulunamadı" });
      }
      
      await db.deleteBook(input.id);
      return { success: true };
    }),
});

// ==================== DISCOVERY ROUTER ====================

const discoveryRouter = router({
  getPotentialMatches: protectedProcedure.query(async ({ ctx }) => {
    const user = await db.getUserById(ctx.user.id);
    if (!user) {
      throw new TRPCError({ code: "NOT_FOUND", message: "Kullanıcı bulunamadı" });
    }
    
    // Get admin settings for matching criteria
    const settings = await db.getAdminSettings();
    const minBookPercentage = parseFloat(settings.match_book_percentage || "30");
    const maxAgeDiff = parseInt(settings.match_max_age_diff || "5");
    const maxDistanceKm = parseInt(settings.match_max_distance_km || "20");
    
    // Get potential matches based on criteria
    const matches = await db.getPotentialMatches(ctx.user.id, {
      minBookPercentage,
      maxAgeDiff,
      maxDistanceKm,
      userLat: user.latitude ? parseFloat(user.latitude) : null,
      userLng: user.longitude ? parseFloat(user.longitude) : null,
      userGender: user.gender,
      userBirthDate: user.birthDate,
    });
    
    return matches;
  }),
  
  swipe: protectedProcedure
    .input(z.object({
      targetUserId: z.number(),
      liked: z.boolean(),
    }))
    .mutation(async ({ ctx, input }) => {
      const user = await db.getUserById(ctx.user.id);
      if (!user) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Kullanıcı bulunamadı" });
      }
      
      // Check if user has matches left
      if (input.liked && user.matchesLeft <= 0) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Eşleşme hakkınız kalmadı. Üyeliğinizi yükseltin."
        });
      }
      
      // Record swipe
      await db.createSwipe({
        swiperId: ctx.user.id,
        swipedId: input.targetUserId,
        liked: input.liked,
      });
      
      // Check for mutual like
      let isMatch = false;
      if (input.liked) {
        const mutualSwipe = await db.getMutualSwipe(input.targetUserId, ctx.user.id);
        if (mutualSwipe) {
          // Calculate common books percentage
          const commonBooks = await db.getCommonBooksPercentage(ctx.user.id, input.targetUserId);
          
          // Create match
          await db.createMatch({
            user1Id: ctx.user.id,
            user2Id: input.targetUserId,
            commonBooksCount: commonBooks.count,
            commonBooksPercentage: commonBooks.percentage.toString(),
          });
          
          // Decrement matches left for both users
          await db.decrementMatchesLeft(ctx.user.id);
          await db.decrementMatchesLeft(input.targetUserId);
          
          isMatch = true;
        }
      }
      
      return { success: true, isMatch };
    }),
});

// ==================== CHAT ROUTER ====================

const chatRouter = router({
  getMatches: protectedProcedure.query(async ({ ctx }) => {
    return await db.getUserMatches(ctx.user.id);
  }),
  
  getMessages: protectedProcedure
    .input(z.object({
      matchId: z.number(),
      limit: z.number().default(50),
      offset: z.number().default(0),
    }))
    .query(async ({ ctx, input }) => {
      // Verify user is part of this match
      const match = await db.getMatchById(input.matchId);
      if (!match || (match.user1Id !== ctx.user.id && match.user2Id !== ctx.user.id)) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Eşleşme bulunamadı" });
      }
      
      return await db.getMatchMessages(input.matchId, ctx.user.id, input.limit, input.offset);
    }),
  
  sendMessage: protectedProcedure
    .input(z.object({
      matchId: z.number(),
      content: z.string().max(1000).optional(),
      imageBase64: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Verify user is part of this match
      const match = await db.getMatchById(input.matchId);
      if (!match || (match.user1Id !== ctx.user.id && match.user2Id !== ctx.user.id)) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Eşleşme bulunamadı" });
      }
      
      const receiverId = match.user1Id === ctx.user.id ? match.user2Id : match.user1Id;
      
      let imageUrl: string | undefined;
      if (input.imageBase64) {
        const buffer = Buffer.from(input.imageBase64, 'base64');
        const fileKey = `messages/${input.matchId}/${nanoid()}.jpg`;
        const result = await storagePut(fileKey, buffer, 'image/jpeg');
        imageUrl = result.url;
      }
      
      const messageId = await db.createMessage({
        matchId: input.matchId,
        senderId: ctx.user.id,
        receiverId,
        content: input.content,
        imageUrl,
      });
      
      return { success: true, messageId };
    }),
  
  deleteMessage: protectedProcedure
    .input(z.object({ messageId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const message = await db.getMessageById(input.messageId);
      if (!message || message.senderId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Mesaj bulunamadı" });
      }
      
      // Soft delete - only hide from sender's view
      const isSender = message.senderId === ctx.user.id;
      await db.softDeleteMessage(input.messageId, ctx.user.id, isSender);
      return { success: true };
    }),
  
  markAsRead: protectedProcedure
    .input(z.object({ matchId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await db.markMessagesAsRead(input.matchId, ctx.user.id);
      return { success: true };
    }),
});

// ==================== TRANSACTION ROUTER ====================

const transactionRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    return await db.getUserTransactions(ctx.user.id);
  }),
  
  create: protectedProcedure
    .input(z.object({
      bookId: z.number(),
      type: z.enum(["gift", "lend", "rent", "sell"]),
      cafeId: z.number().optional(),
      meetingTime: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const book = await db.getBookById(input.bookId);
      if (!book) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Kitap bulunamadı" });
      }
      
      if (book.userId === ctx.user.id) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Kendi kitabınızı alamazsınız" });
      }
      
      // Check deposit for non-gift transactions
      if (input.type !== 'gift') {
        const user = await db.getUserById(ctx.user.id);
        const minDeposit = book.price ? parseFloat(book.price) : 500;
        if (!user || parseFloat(user.depositBalance || "0") < minDeposit) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: `Bu işlem için en az ${minDeposit} TL depozito gereklidir`
          });
        }
      }
      
      // Calculate commission (10%)
      const price = book.price ? parseFloat(book.price) : 0;
      const commission = price * 0.1;
      
      // Generate delivery code
      const deliveryCode = Math.random().toString().slice(2, 8);
      
      const transactionId = await db.createTransaction({
        bookId: input.bookId,
        sellerId: book.userId,
        buyerId: ctx.user.id,
        type: input.type,
        price: price.toString(),
        depositAmount: (input.type !== 'gift' ? price : 0).toString(),
        commission: commission.toString(),
        rentDays: book.rentDays,
        dueDate: book.rentDays ? new Date(Date.now() + book.rentDays * 24 * 60 * 60 * 1000) : undefined,
        cafeId: input.cafeId,
        meetingTime: input.meetingTime ? new Date(input.meetingTime) : undefined,
        deliveryCode,
      });
      
      return { success: true, transactionId };
    }),
  
  confirmDelivery: protectedProcedure
    .input(z.object({
      transactionId: z.number(),
      code: z.string().length(6),
    }))
    .mutation(async ({ ctx, input }) => {
      const transaction = await db.getTransactionById(input.transactionId);
      if (!transaction || transaction.sellerId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "İşlem bulunamadı" });
      }
      
      if (transaction.deliveryCode !== input.code) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Yanlış teslimat kodu" });
      }
      
      await db.confirmDelivery(input.transactionId);
      
      // Award trust points
      await db.addTrustPoints(transaction.sellerId, 10);
      
      return { success: true };
    }),
  
  confirmReturn: protectedProcedure
    .input(z.object({
      transactionId: z.number(),
      code: z.string().length(6),
    }))
    .mutation(async ({ ctx, input }) => {
      const transaction = await db.getTransactionById(input.transactionId);
      if (!transaction || transaction.buyerId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "İşlem bulunamadı" });
      }
      
      if (transaction.returnCode !== input.code) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Yanlış iade kodu" });
      }
      
      await db.confirmReturn(input.transactionId);
      
      // Return deposit
      if (transaction.depositAmount) {
        await db.returnDeposit(transaction.buyerId, parseFloat(transaction.depositAmount));
      }
      
      return { success: true };
    }),
});

// ==================== QUIZ ROUTER ====================

const quizRouter = router({
  generate: protectedProcedure
    .input(z.object({ bookId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const book = await db.getBookById(input.bookId);
      if (!book || book.userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Kitap bulunamadı" });
      }
      
      // Check if user can take quiz (3 day cooldown)
      if (book.lastQuizAttempt) {
        const daysSinceLastAttempt = (Date.now() - book.lastQuizAttempt.getTime()) / (1000 * 60 * 60 * 24);
        if (daysSinceLastAttempt < 3) {
          throw new TRPCError({
            code: "TOO_MANY_REQUESTS",
            message: `Quiz için ${Math.ceil(3 - daysSinceLastAttempt)} gün beklemeniz gerekiyor`
          });
        }
      }
      
      // Generate quiz questions using AI
      const response = await invokeLLM({
        messages: [
          {
            role: "system",
            content: `Sen bir kitap quiz oluşturucususun. "${book.title}" kitabı hakkında 5 orta seviye çoktan seçmeli soru oluştur.
            Her soru için 4 seçenek olmalı. JSON formatında yanıt ver:
            { "questions": [{ "question": "...", "options": ["A", "B", "C", "D"], "correctAnswer": 0 }] }
            correctAnswer 0-3 arası index olmalı.`
          },
          {
            role: "user",
            content: `"${book.title}" - ${book.author || 'Bilinmeyen Yazar'}\n${book.description || ''}\n\nBu kitap hakkında 5 soru oluştur.`
          }
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "quiz",
            strict: true,
            schema: {
              type: "object",
              properties: {
                questions: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      question: { type: "string" },
                      options: { type: "array", items: { type: "string" } },
                      correctAnswer: { type: "integer" }
                    },
                    required: ["question", "options", "correctAnswer"],
                    additionalProperties: false
                  }
                }
              },
              required: ["questions"],
              additionalProperties: false
            }
          }
        }
      });
      
      const content = response.choices[0]?.message?.content;
      let quizData;
      try {
        quizData = typeof content === 'string' ? JSON.parse(content) : content;
      } catch {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Quiz oluşturulamadı" });
      }
      
      // Create quiz attempt
      const attemptId = await db.createQuizAttempt({
        userId: ctx.user.id,
        bookId: input.bookId,
        questions: quizData.questions,
      });
      
      // Return questions without correct answers
      const questionsForUser = quizData.questions.map((q: any) => ({
        question: q.question,
        options: q.options,
      }));
      
      return { attemptId, questions: questionsForUser };
    }),
  
  submit: protectedProcedure
    .input(z.object({
      attemptId: z.number(),
      answers: z.array(z.number()),
    }))
    .mutation(async ({ ctx, input }) => {
      const attempt = await db.getQuizAttemptById(input.attemptId);
      if (!attempt || attempt.userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Quiz bulunamadı" });
      }
      
      if (attempt.completedAt) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Bu quiz zaten tamamlandı" });
      }
      
      // Calculate score
      const questions = attempt.questions as any[];
      let correctCount = 0;
      for (let i = 0; i < questions.length; i++) {
        if (input.answers[i] === questions[i].correctAnswer) {
          correctCount++;
        }
      }
      
      const score = Math.round((correctCount / questions.length) * 100);
      const passed = score >= 50;
      
      // Update quiz attempt
      await db.completeQuizAttempt(input.attemptId, input.answers, score, passed);
      
      // Update book if passed
      if (passed) {
        await db.updateBookQuizStatus(attempt.bookId, score);
      } else {
        await db.updateBookLastQuizAttempt(attempt.bookId);
      }
      
      return {
        score,
        passed,
        correctCount,
        totalQuestions: questions.length,
        message: passed 
          ? "Tebrikler! Kitabı okuduğunuz doğrulandı." 
          : "Maalesef geçemediniz. 3 gün sonra tekrar deneyebilirsiniz."
      };
    }),
});

// ==================== CAFE ROUTER ====================

const cafeRouter = router({
  list: publicProcedure
    .input(z.object({
      latitude: z.number().optional(),
      longitude: z.number().optional(),
      maxDistance: z.number().default(20),
    }))
    .query(async ({ input }) => {
      return await db.getNearbyPartnerCafes(
        input.latitude,
        input.longitude,
        input.maxDistance
      );
    }),
  
  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return await db.getCafeById(input.id);
    }),
});

// ==================== REPORT ROUTER ====================

const reportRouter = router({
  create: protectedProcedure
    .input(z.object({
      reportedUserId: z.number(),
      reason: z.string().min(10).max(1000),
      evidence: z.array(z.string()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (input.reportedUserId === ctx.user.id) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Kendinizi şikayet edemezsiniz" });
      }
      
      const reportId = await db.createReport({
        reporterId: ctx.user.id,
        reportedUserId: input.reportedUserId,
        reason: input.reason,
        evidence: input.evidence,
      });
      
      return { success: true, reportId };
    }),
});

// ==================== ADMIN ROUTER ====================

const adminRouter = router({
  getSettings: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.role !== 'admin') {
      throw new TRPCError({ code: "FORBIDDEN", message: "Yetkiniz yok" });
    }
    return await db.getAdminSettings();
  }),
  
  updateSetting: protectedProcedure
    .input(z.object({
      key: z.string(),
      value: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== 'admin') {
        throw new TRPCError({ code: "FORBIDDEN", message: "Yetkiniz yok" });
      }
      await db.updateAdminSetting(input.key, input.value);
      return { success: true };
    }),
  
  getPendingReports: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.role !== 'admin') {
      throw new TRPCError({ code: "FORBIDDEN", message: "Yetkiniz yok" });
    }
    return await db.getPendingReports();
  }),
  
  reviewReport: protectedProcedure
    .input(z.object({
      reportId: z.number(),
      decision: z.enum(["dismiss", "warn", "suspend_week", "suspend_month", "ban"]),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== 'admin') {
        throw new TRPCError({ code: "FORBIDDEN", message: "Yetkiniz yok" });
      }
      
      const report = await db.getReportById(input.reportId);
      if (!report) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Şikayet bulunamadı" });
      }
      
      // Apply decision
      if (input.decision !== 'dismiss') {
        let status: 'active' | 'suspended_week' | 'suspended_month' | 'banned' = 'active';
        let suspendedUntil: Date | undefined;
        
        switch (input.decision) {
          case 'suspend_week':
            status = 'suspended_week';
            suspendedUntil = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
            break;
          case 'suspend_month':
            status = 'suspended_month';
            suspendedUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
            break;
          case 'ban':
            status = 'banned';
            break;
        }
        
        await db.updateUserStatus(report.reportedUserId, status, suspendedUntil);
        await db.incrementViolationCount(report.reportedUserId);
      }
      
      await db.resolveReport(input.reportId, ctx.user.id, input.decision, input.notes);
      
      return { success: true };
    }),
  
  getUsers: protectedProcedure
    .input(z.object({
      page: z.number().default(1),
      limit: z.number().default(20),
      search: z.string().optional(),
    }))
    .query(async ({ ctx, input }) => {
      if (ctx.user.role !== 'admin') {
        throw new TRPCError({ code: "FORBIDDEN", message: "Yetkiniz yok" });
      }
      return await db.getUsers(input.page, input.limit, input.search);
    }),
  
  getCafes: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.role !== 'admin') {
      throw new TRPCError({ code: "FORBIDDEN", message: "Yetkiniz yok" });
    }
    return await db.getAllCafes();
  }),
  
  addCafe: protectedProcedure
    .input(z.object({
      name: z.string().min(2),
      address: z.string().min(5),
      latitude: z.number(),
      longitude: z.number(),
      phoneNumber: z.string().optional(),
      isPartner: z.boolean().default(false),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== 'admin') {
        throw new TRPCError({ code: "FORBIDDEN", message: "Yetkiniz yok" });
      }
      const cafeId = await db.createCafe({
        ...input,
        latitude: input.latitude.toString(),
        longitude: input.longitude.toString(),
      });
      return { success: true, cafeId };
    }),
});

// ==================== MAIN ROUTER ====================

export const appRouter = router({
  system: systemRouter,
  auth: authRouter,
  user: userRouter,
  book: bookRouter,
  discovery: discoveryRouter,
  chat: chatRouter,
  transaction: transactionRouter,
  quiz: quizRouter,
  cafe: cafeRouter,
  report: reportRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
