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

// ==================== AUTH ROUTER ====================

const authRouter = router({
  me: publicProcedure.query(opts => opts.ctx.user),
  
  logout: publicProcedure.mutation(({ ctx }) => {
    const cookieOptions = getSessionCookieOptions(ctx.req);
    ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
    return { success: true } as const;
  }),
  
  // Send OTP to phone number
  sendOtp: publicProcedure
    .input(z.object({
      phoneNumber: z.string().regex(/^\+90[0-9]{10}$/, "Geçerli bir Türkiye telefon numarası giriniz (+90XXXXXXXXXX)")
    }))
    .mutation(async ({ input }) => {
      // Rate limiting: max 5 OTP requests per hour
      const recentCount = await db.countRecentOtpRequests(input.phoneNumber, 60);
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
        phoneNumber: input.phoneNumber,
        code,
        expiresAt,
      });
      
      // Send SMS via Netgsm
      const smsResult = await sendSms({
        phone: input.phoneNumber,
        message: createOtpMessage(code)
      });
      
      if (!smsResult.success) {
        console.error(`[OTP] SMS send failed for ${input.phoneNumber}:`, smsResult.error);
        // In development, still allow the flow to continue
        console.log(`[OTP] Code for ${input.phoneNumber}: ${code}`);
      } else {
        console.log(`[OTP] SMS sent successfully to ${input.phoneNumber}, jobId: ${smsResult.jobId}`);
      }
      
      return { 
        success: true, 
        message: "OTP kodu gönderildi",
        expiresIn: 180 // seconds
      };
    }),
  
  // Verify OTP
  verifyOtp: publicProcedure
    .input(z.object({
      phoneNumber: z.string(),
      code: z.string().length(6)
    }))
    .mutation(async ({ input }) => {
      const otp = await db.getLatestOtp(input.phoneNumber);
      
      if (!otp) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "OTP kodu bulunamadı veya süresi dolmuş"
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
          message: "Yanlış OTP kodu"
        });
      }
      
      // Mark OTP as verified
      await db.verifyOtp(otp.id);
      
      // Check if user exists
      const existingUser = await db.getUserByPhone(input.phoneNumber);
      
      return {
        success: true,
        isNewUser: !existingUser,
        userId: existingUser?.id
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
      mimeType: z.string().default("image/jpeg")
    }))
    .mutation(async ({ ctx, input }) => {
      const buffer = Buffer.from(input.imageBase64, "base64");
      const ext = input.mimeType.split("/")[1] || "jpg";
      const key = `profiles/${ctx.user.id}/${nanoid()}.${ext}`;
      
      const { url } = await storagePut(key, buffer, input.mimeType);
      await db.updateUserProfile(ctx.user.id, { profilePhotoUrl: url });
      
      return { success: true, url };
    }),
  
  getById: protectedProcedure
    .input(z.object({ userId: z.number() }))
    .query(async ({ input }) => {
      const user = await db.getUserById(input.userId);
      if (!user) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Kullanıcı bulunamadı" });
      }
      // Return public profile info only
      return {
        id: user.id,
        name: user.name,
        bio: user.bio,
        profilePhotoUrl: user.profilePhotoUrl,
        trustPoints: user.trustPoints,
        membershipTier: user.membershipTier,
      };
    }),
});

// ==================== BOOK ROUTER ====================

const bookRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    return await db.getUserBooks(ctx.user.id);
  }),
  
  getById: protectedProcedure
    .input(z.object({ bookId: z.number() }))
    .query(async ({ input }) => {
      const book = await db.getBookById(input.bookId);
      if (!book) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Kitap bulunamadı" });
      }
      return book;
    }),
  
  // AI-powered book creation from cover image
  createFromImage: protectedProcedure
    .input(z.object({
      imageBase64: z.string(),
      mimeType: z.string().default("image/jpeg")
    }))
    .mutation(async ({ ctx, input }) => {
      // Upload cover image to S3
      const buffer = Buffer.from(input.imageBase64, "base64");
      const ext = input.mimeType.split("/")[1] || "jpg";
      const key = `books/${ctx.user.id}/${nanoid()}.${ext}`;
      const { url: coverImageUrl } = await storagePut(key, buffer, input.mimeType);
      
      // Use AI to extract book info from cover
      const aiResponse = await invokeLLM({
        messages: [
          {
            role: "system",
            content: `Sen bir kitap tanıma uzmanısın. Verilen kitap kapağı görselinden kitap bilgilerini çıkar.
            JSON formatında yanıt ver:
            {
              "title": "Kitap başlığı",
              "author": "Yazar adı",
              "genre": "Tür (Roman, Şiir, Bilim Kurgu, vb.)",
              "description": "Kitap hakkında 2-3 cümlelik açıklama",
              "review": "Kitap hakkında 300-500 kelimelik detaylı bir yorum ve değerlendirme"
            }
            Eğer bilgi çıkaramazsan, ilgili alanı null olarak bırak.`
          },
          {
            role: "user",
            content: [
              {
                type: "image_url",
                image_url: { url: coverImageUrl, detail: "high" }
              },
              {
                type: "text",
                text: "Bu kitap kapağındaki bilgileri çıkar ve kitap hakkında yorum yaz."
              }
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
                title: { type: ["string", "null"] },
                author: { type: ["string", "null"] },
                genre: { type: ["string", "null"] },
                description: { type: ["string", "null"] },
                review: { type: ["string", "null"] }
              },
              required: ["title", "author", "genre", "description", "review"],
              additionalProperties: false
            }
          }
        }
      });
      
      const content = aiResponse.choices[0].message.content;
      const bookInfo = JSON.parse(typeof content === 'string' ? content : "{}");
      
      // Create book in database
      const bookId = await db.createBook({
        userId: ctx.user.id,
        title: bookInfo.title || "Bilinmeyen Kitap",
        author: bookInfo.author,
        genre: bookInfo.genre,
        coverImageUrl,
        description: bookInfo.description,
        aiGeneratedReview: bookInfo.review,
        status: "private",
        isRead: false,
      });
      
      return { 
        success: true, 
        bookId,
        bookInfo: {
          ...bookInfo,
          coverImageUrl
        }
      };
    }),
  
  create: protectedProcedure
    .input(z.object({
      title: z.string().min(1).max(255),
      author: z.string().max(255).optional(),
      isbn: z.string().max(20).optional(),
      coverImageUrl: z.string().optional(),
      description: z.string().optional(),
      genre: z.string().max(100).optional(),
      pageCount: z.number().positive().optional(),
      status: z.enum(["private", "gift", "lend", "rent", "sell"]).default("private"),
      price: z.number().positive().optional(),
      rentDays: z.number().min(5).max(10).optional(),
      isRead: z.boolean().default(false),
    }))
    .mutation(async ({ ctx, input }) => {
      const bookId = await db.createBook({
        userId: ctx.user.id,
        ...input,
        price: input.price?.toString(),
      });
      return { success: true, bookId };
    }),
  
  update: protectedProcedure
    .input(z.object({
      bookId: z.number(),
      title: z.string().min(1).max(255).optional(),
      author: z.string().max(255).optional(),
      description: z.string().optional(),
      status: z.enum(["private", "gift", "lend", "rent", "sell"]).optional(),
      price: z.number().positive().optional(),
      rentDays: z.number().min(5).max(10).optional(),
      isRead: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const book = await db.getBookById(input.bookId);
      if (!book || book.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Bu kitabı düzenleme yetkiniz yok" });
      }
      
      const { bookId, ...updateData } = input;
      await db.updateBook(bookId, {
        ...updateData,
        price: updateData.price?.toString(),
      });
      return { success: true };
    }),
  
  // Browse available books from other users
  browse: protectedProcedure
    .input(z.object({
      status: z.enum(["gift", "lend", "rent", "sell"]).optional(),
    }))
    .query(async ({ ctx, input }) => {
      return await db.getAvailableBooks(ctx.user.id, input.status);
    }),
});

// ==================== DISCOVERY/MATCHING ROUTER ====================

const discoveryRouter = router({
  // Get potential matches
  getCandidates: protectedProcedure.query(async ({ ctx }) => {
    const user = await db.getUserById(ctx.user.id);
    if (!user) {
      throw new TRPCError({ code: "NOT_FOUND", message: "Kullanıcı bulunamadı" });
    }
    
    if (!user.birthDate || !user.gender || !user.latitude || !user.longitude) {
      throw new TRPCError({ 
        code: "BAD_REQUEST", 
        message: "Eşleşme için profil bilgilerinizi tamamlayın" 
      });
    }
    
    if (!user.matchingEnabled) {
      return [];
    }
    
    // Get settings
    const maxAgeDiff = parseInt(await db.getSetting("match_max_age_diff") || "5");
    const maxDistance = parseInt(await db.getSetting("match_max_distance_km") || "20");
    const minBookPercentage = parseInt(await db.getSetting("match_book_percentage") || "30");
    
    const candidates = await db.getMatchCandidates(
      ctx.user.id,
      user.gender,
      user.birthDate,
      parseFloat(user.latitude),
      parseFloat(user.longitude),
      maxAgeDiff,
      maxDistance,
      minBookPercentage
    );
    
    // Get read books for each candidate
    const candidatesWithBooks = await Promise.all(
      candidates.map(async (candidate) => {
        const books = await db.getUserReadBooks(candidate.id);
        return {
          id: candidate.id,
          name: candidate.name,
          bio: candidate.bio,
          profilePhotoUrl: candidate.profilePhotoUrl,
          trustPoints: candidate.trustPoints,
          commonBooksPercentage: candidate.commonBooksPercentage,
          readBooksCount: books.length,
          sampleBooks: books.slice(0, 5).map(b => ({ title: b.title, author: b.author })),
        };
      })
    );
    
    return candidatesWithBooks;
  }),
  
  // Swipe action
  swipe: protectedProcedure
    .input(z.object({
      targetUserId: z.number(),
      liked: z.boolean(),
    }))
    .mutation(async ({ ctx, input }) => {
      const user = await db.getUserById(ctx.user.id);
      if (!user) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      
      // Check if already swiped
      const existingSwipe = await db.getSwipe(ctx.user.id, input.targetUserId);
      if (existingSwipe) {
        throw new TRPCError({ code: "CONFLICT", message: "Bu kullanıcıyı zaten değerlendirdiniz" });
      }
      
      // Create swipe
      await db.createSwipe({
        swiperId: ctx.user.id,
        swipedId: input.targetUserId,
        liked: input.liked,
      });
      
      // If liked, check for mutual match
      if (input.liked) {
        const isMutual = await db.checkMutualLike(ctx.user.id, input.targetUserId);
        
        if (isMutual) {
          // Check match limits
          if (user.matchesLeft <= 0) {
            return { 
              success: true, 
              matched: false, 
              message: "Aylık eşleşme hakkınız doldu" 
            };
          }
          
          // Calculate common books
          const { count, percentage } = await db.calculateCommonBooks(ctx.user.id, input.targetUserId);
          
          // Create match
          await db.createMatch({
            user1Id: Math.min(ctx.user.id, input.targetUserId),
            user2Id: Math.max(ctx.user.id, input.targetUserId),
            commonBooksCount: count,
            commonBooksPercentage: percentage.toFixed(2),
          });
          
          // Decrease match count for both users
          await db.updateUserProfile(ctx.user.id, { matchesLeft: user.matchesLeft - 1 });
          const targetUser = await db.getUserById(input.targetUserId);
          if (targetUser && targetUser.matchesLeft > 0) {
            await db.updateUserProfile(input.targetUserId, { matchesLeft: targetUser.matchesLeft - 1 });
          }
          
          return { success: true, matched: true };
        }
      }
      
      return { success: true, matched: false };
    }),
  
  // Get user's matches
  getMatches: protectedProcedure.query(async ({ ctx }) => {
    const matches = await db.getUserMatches(ctx.user.id);
    
    // Get other user info for each match
    const matchesWithUsers = await Promise.all(
      matches.map(async (match) => {
        const otherUserId = match.user1Id === ctx.user.id ? match.user2Id : match.user1Id;
        const otherUser = await db.getUserById(otherUserId);
        return {
          matchId: match.id,
          commonBooksCount: match.commonBooksCount,
          commonBooksPercentage: match.commonBooksPercentage,
          createdAt: match.createdAt,
          otherUser: otherUser ? {
            id: otherUser.id,
            name: otherUser.name,
            profilePhotoUrl: otherUser.profilePhotoUrl,
          } : null,
        };
      })
    );
    
    return matchesWithUsers;
  }),
});

// ==================== CHAT ROUTER ====================

const chatRouter = router({
  // Get messages for a match
  getMessages: protectedProcedure
    .input(z.object({ matchId: z.number() }))
    .query(async ({ ctx, input }) => {
      const match = await db.getMatchById(input.matchId);
      if (!match || (match.user1Id !== ctx.user.id && match.user2Id !== ctx.user.id)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Bu sohbete erişim yetkiniz yok" });
      }
      
      // Mark messages as read
      await db.markMessagesAsRead(input.matchId, ctx.user.id);
      
      return await db.getMatchMessages(input.matchId, ctx.user.id);
    }),
  
  // Send a message
  sendMessage: protectedProcedure
    .input(z.object({
      matchId: z.number(),
      content: z.string().max(2000).optional(),
      imageBase64: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const match = await db.getMatchById(input.matchId);
      if (!match || (match.user1Id !== ctx.user.id && match.user2Id !== ctx.user.id)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Bu sohbete mesaj gönderme yetkiniz yok" });
      }
      
      if (!input.content && !input.imageBase64) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Mesaj veya görsel gerekli" });
      }
      
      const receiverId = match.user1Id === ctx.user.id ? match.user2Id : match.user1Id;
      
      let imageUrl: string | undefined;
      if (input.imageBase64) {
        const buffer = Buffer.from(input.imageBase64, "base64");
        const key = `chat/${input.matchId}/${nanoid()}.jpg`;
        const result = await storagePut(key, buffer, "image/jpeg");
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
  
  // Delete message (soft delete - only hides from user's view)
  deleteMessage: protectedProcedure
    .input(z.object({ messageId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      // Note: Messages are never truly deleted, just hidden from user's view
      // This is for moderation purposes
      await db.softDeleteMessage(input.messageId, ctx.user.id, true);
      return { success: true };
    }),
});

// ==================== TRANSACTION ROUTER ====================

const transactionRouter = router({
  // Request a book (gift, lend, rent, or buy)
  request: protectedProcedure
    .input(z.object({
      bookId: z.number(),
      cafeId: z.number().optional(),
      meetingTime: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const book = await db.getBookById(input.bookId);
      if (!book) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Kitap bulunamadı" });
      }
      
      if (book.userId === ctx.user.id) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Kendi kitabınızı talep edemezsiniz" });
      }
      
      if (book.status === "private") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Bu kitap talep edilemez" });
      }
      
      // Check deposit for non-gift transactions
      const user = await db.getUserById(ctx.user.id);
      if (!user) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      
      const minDeposit = book.price ? parseFloat(book.price) : 500;
      if (book.status !== "gift" && parseFloat(user.depositBalance) < minDeposit) {
        throw new TRPCError({ 
          code: "BAD_REQUEST", 
          message: `Bu işlem için en az ${minDeposit} TL depozito gerekli` 
        });
      }
      
      // Calculate commission (10%)
      const price = book.price ? parseFloat(book.price) : 0;
      const commission = price * 0.10;
      
      // Generate delivery code
      const deliveryCode = Math.floor(100000 + Math.random() * 900000).toString();
      
      const transactionId = await db.createTransaction({
        bookId: input.bookId,
        sellerId: book.userId,
        buyerId: ctx.user.id,
        type: book.status as any,
        price: book.price,
        depositAmount: minDeposit.toString(),
        commission: commission.toString(),
        rentDays: book.rentDays,
        dueDate: book.rentDays ? new Date(Date.now() + book.rentDays * 24 * 60 * 60 * 1000) : undefined,
        cafeId: input.cafeId,
        meetingTime: input.meetingTime ? new Date(input.meetingTime) : undefined,
        deliveryCode,
      });
      
      return { success: true, transactionId };
    }),
  
  // Accept a transaction request
  accept: protectedProcedure
    .input(z.object({ transactionId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const transaction = await db.getTransactionById(input.transactionId);
      if (!transaction || transaction.sellerId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      
      if (transaction.status !== "pending") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Bu işlem zaten işlendi" });
      }
      
      await db.updateTransaction(input.transactionId, { status: "accepted" });
      return { success: true };
    }),
  
  // Confirm delivery with code
  confirmDelivery: protectedProcedure
    .input(z.object({
      transactionId: z.number(),
      code: z.string().length(6),
    }))
    .mutation(async ({ ctx, input }) => {
      const transaction = await db.getTransactionById(input.transactionId);
      if (!transaction || transaction.sellerId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      
      if (transaction.deliveryCode !== input.code) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Yanlış teslimat kodu" });
      }
      
      await db.updateTransaction(input.transactionId, { 
        status: "in_progress",
        deliveryConfirmedAt: new Date(),
      });
      
      // Award trust points for gift/lend
      if (transaction.type === "gift" || transaction.type === "lend") {
        const seller = await db.getUserById(transaction.sellerId);
        if (seller) {
          await db.updateUserProfile(transaction.sellerId, { 
            trustPoints: seller.trustPoints + 10 
          });
        }
      }
      
      return { success: true };
    }),
  
  // Confirm return (for lend/rent)
  confirmReturn: protectedProcedure
    .input(z.object({
      transactionId: z.number(),
      code: z.string().length(6),
    }))
    .mutation(async ({ ctx, input }) => {
      const transaction = await db.getTransactionById(input.transactionId);
      if (!transaction || transaction.buyerId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      
      if (transaction.returnCode !== input.code) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Yanlış iade kodu" });
      }
      
      await db.updateTransaction(input.transactionId, { 
        status: "completed",
        returnConfirmedAt: new Date(),
      });
      
      return { success: true };
    }),
  
  // Get user's transactions
  list: protectedProcedure.query(async ({ ctx }) => {
    return await db.getUserTransactions(ctx.user.id);
  }),
  
  // Get transaction details
  getById: protectedProcedure
    .input(z.object({ transactionId: z.number() }))
    .query(async ({ ctx, input }) => {
      const transaction = await db.getTransactionById(input.transactionId);
      if (!transaction || (transaction.sellerId !== ctx.user.id && transaction.buyerId !== ctx.user.id)) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return transaction;
    }),
});

// ==================== QUIZ ROUTER ====================

const quizRouter = router({
  // Start a quiz for a book
  start: protectedProcedure
    .input(z.object({ bookId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const book = await db.getBookById(input.bookId);
      if (!book || book.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Bu kitap size ait değil" });
      }
      
      // Check if quiz already passed
      if (book.quizPassed) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Bu kitap için quiz zaten geçildi" });
      }
      
      // Check retry cooldown (3 days)
      const lastAttempt = await db.getLastQuizAttempt(ctx.user.id, input.bookId);
      if (lastAttempt && !lastAttempt.passed) {
        const cooldownEnd = new Date(lastAttempt.createdAt.getTime() + 3 * 24 * 60 * 60 * 1000);
        if (new Date() < cooldownEnd) {
          throw new TRPCError({ 
            code: "BAD_REQUEST", 
            message: `Quiz için ${Math.ceil((cooldownEnd.getTime() - Date.now()) / (24 * 60 * 60 * 1000))} gün beklemeniz gerekiyor` 
          });
        }
      }
      
      // Generate quiz questions using AI
      const aiResponse = await invokeLLM({
        messages: [
          {
            role: "system",
            content: `Sen bir kitap quiz oluşturucususun. Verilen kitap hakkında 5 adet orta seviye çoktan seçmeli soru oluştur.
            Her soru için 4 seçenek olmalı ve doğru cevap belirtilmeli.
            JSON formatında yanıt ver:
            {
              "questions": [
                {
                  "question": "Soru metni",
                  "options": ["A) Seçenek 1", "B) Seçenek 2", "C) Seçenek 3", "D) Seçenek 4"],
                  "correctAnswer": 0
                }
              ]
            }
            correctAnswer, doğru seçeneğin index'i (0-3 arası).`
          },
          {
            role: "user",
            content: `Kitap: "${book.title}" - ${book.author || "Bilinmeyen Yazar"}
            ${book.description ? `Açıklama: ${book.description}` : ""}
            ${book.aiGeneratedReview ? `Yorum: ${book.aiGeneratedReview}` : ""}
            
            Bu kitap hakkında 5 soru oluştur.`
          }
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "quiz_questions",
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
      
      const quizContent = aiResponse.choices[0].message.content;
      const quizData = JSON.parse(typeof quizContent === 'string' ? quizContent : "{}");
      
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
  
  // Submit quiz answers
  submit: protectedProcedure
    .input(z.object({
      attemptId: z.number(),
      answers: z.array(z.number().min(0).max(3)),
    }))
    .mutation(async ({ ctx, input }) => {
      const attempt = await db.getQuizAttemptById(input.attemptId);
      if (!attempt || attempt.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      
      if (attempt.completedAt) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Bu quiz zaten tamamlandı" });
      }
      
      const questions = attempt.questions as any[];
      if (input.answers.length !== questions.length) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Tüm soruları cevaplayın" });
      }
      
      // Calculate score
      let correctCount = 0;
      questions.forEach((q, i) => {
        if (q.correctAnswer === input.answers[i]) {
          correctCount++;
        }
      });
      
      const passed = correctCount >= 3; // 3/5 to pass
      
      // Update quiz attempt
      await db.updateQuizAttempt(input.attemptId, {
        answers: input.answers,
        score: correctCount,
        passed,
        completedAt: new Date(),
      });
      
      // If passed, update book and user
      if (passed) {
        await db.updateBook(attempt.bookId, { 
          quizPassed: true, 
          quizScore: correctCount,
          lastQuizAttempt: new Date(),
        });
        
        // Award trust points
        const user = await db.getUserById(ctx.user.id);
        if (user) {
          await db.updateUserProfile(ctx.user.id, { 
            trustPoints: user.trustPoints + 50 
          });
        }
      } else {
        await db.updateBook(attempt.bookId, { 
          lastQuizAttempt: new Date(),
        });
      }
      
      return { 
        success: true, 
        score: correctCount, 
        total: questions.length,
        passed,
        correctAnswers: questions.map((q: any) => q.correctAnswer),
      };
    }),
});

// ==================== CAFE ROUTER ====================

const cafeRouter = router({
  list: protectedProcedure.query(async () => {
    return await db.getActiveCafes();
  }),
  
  getById: protectedProcedure
    .input(z.object({ cafeId: z.number() }))
    .query(async ({ input }) => {
      const cafe = await db.getCafeById(input.cafeId);
      if (!cafe) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Kafe bulunamadı" });
      }
      return cafe;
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
  // Get pending reports
  getReports: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.role !== "admin") {
      throw new TRPCError({ code: "FORBIDDEN" });
    }
    return await db.getPendingReports();
  }),
  
  // Resolve a report
  resolveReport: protectedProcedure
    .input(z.object({
      reportId: z.number(),
      decision: z.enum(["dismiss", "warn", "suspend_week", "suspend_month", "ban"]),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      
      const report = await db.getReportById(input.reportId);
      if (!report) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      
      // Update report
      await db.updateReport(input.reportId, {
        status: "resolved",
        adminNotes: input.notes,
        resolvedAt: new Date(),
        resolvedBy: ctx.user.id,
      });
      
      // Apply punishment if not dismissed
      if (input.decision !== "dismiss") {
        const reportedUser = await db.getUserById(report.reportedUserId);
        if (reportedUser) {
          let newStatus: any = "active";
          let suspendedUntil: Date | undefined;
          
          if (input.decision === "suspend_week") {
            newStatus = "suspended_week";
            suspendedUntil = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
          } else if (input.decision === "suspend_month") {
            newStatus = "suspended_month";
            suspendedUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
          } else if (input.decision === "ban") {
            newStatus = "banned";
          }
          
          await db.updateUserProfile(report.reportedUserId, {
            status: newStatus,
            suspendedUntil,
            violationCount: reportedUser.violationCount + 1,
          });
        }
      }
      
      return { success: true };
    }),
  
  // Get/Set admin settings
  getSettings: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.role !== "admin") {
      throw new TRPCError({ code: "FORBIDDEN" });
    }
    return await db.getAllSettings();
  }),
  
  updateSetting: protectedProcedure
    .input(z.object({
      key: z.string(),
      value: z.string(),
      description: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      await db.setSetting(input.key, input.value, input.description);
      return { success: true };
    }),
  
  // Manage cafes
  createCafe: protectedProcedure
    .input(z.object({
      name: z.string().min(2).max(255),
      address: z.string(),
      latitude: z.number(),
      longitude: z.number(),
      phoneNumber: z.string().optional(),
      imageUrl: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      
      const cafeId = await db.createCafe({
        ...input,
        latitude: input.latitude.toString(),
        longitude: input.longitude.toString(),
        isPartner: true,
        subscriptionExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });
      
      return { success: true, cafeId };
    }),
  
  updateCafe: protectedProcedure
    .input(z.object({
      cafeId: z.number(),
      name: z.string().optional(),
      address: z.string().optional(),
      isActive: z.boolean().optional(),
      isPartner: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      
      const { cafeId, ...updateData } = input;
      await db.updateCafe(cafeId, updateData);
      return { success: true };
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
