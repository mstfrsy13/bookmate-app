/**
 * API Page - API Endpoints Documentation
 * 
 * Design: Editorial style with endpoint cards and code examples
 */

import Layout from "@/components/Layout";
import { motion } from "framer-motion";
import { 
  Code2, 
  Lock, 
  User, 
  BookOpen, 
  Heart, 
  ShoppingBag, 
  MessageCircle,
  Wallet,
  Award,
  Flag,
  Coffee
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

const apiCategories = [
  {
    id: "auth",
    title: "Auth",
    icon: Lock,
    description: "Kimlik doğrulama endpoint'leri",
    endpoints: [
      {
        method: "POST",
        path: "/auth/send-otp",
        description: "Kullanıcının telefon numarasına OTP kodu gönderir",
        request: `{
  "phone_number": "+905551234567"
}`,
        response: `{
  "success": true,
  "message": "OTP kodu gönderildi",
  "expires_in": 180
}`
      },
      {
        method: "POST",
        path: "/auth/verify-otp",
        description: "OTP kodunu doğrular ve JWT token döner",
        request: `{
  "phone_number": "+905551234567",
  "otp_code": "1234"
}`,
        response: `{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "is_new_user": true
  }
}`
      }
    ]
  },
  {
    id: "users",
    title: "Users",
    icon: User,
    description: "Kullanıcı profil yönetimi",
    endpoints: [
      {
        method: "PUT",
        path: "/users/profile",
        description: "Profil oluşturur veya günceller",
        request: `{
  "name": "Ahmet Yılmaz",
  "birth_date": "1995-05-15",
  "gender": "male",
  "bio": "Kitap kurdu..."
}`,
        response: `{
  "success": true,
  "user": {
    "id": "uuid",
    "name": "Ahmet Yılmaz",
    "trust_points": 0,
    "membership_tier": "free"
  }
}`
      },
      {
        method: "PATCH",
        path: "/users/location",
        description: "Kullanıcı konumunu günceller",
        request: `{
  "latitude": 41.0082,
  "longitude": 28.9784
}`,
        response: `{
  "success": true
}`
      }
    ]
  },
  {
    id: "books",
    title: "Books",
    icon: BookOpen,
    description: "Kitap yönetimi ve AI entegrasyonu",
    endpoints: [
      {
        method: "POST",
        path: "/books",
        description: "AI ile kitap kapağından bilgi çıkarır ve ekler",
        request: `FormData: cover_photo (file)`,
        response: `{
  "success": true,
  "book": {
    "id": "uuid",
    "title": "Suç ve Ceza",
    "author": "Dostoyevski",
    "description": "AI tanıtım...",
    "ai_review": "AI yorum..."
  }
}`
      },
      {
        method: "POST",
        path: "/books/:id/quiz/start",
        description: "Okuma doğrulama quizini başlatır",
        request: `(No body)`,
        response: `{
  "success": true,
  "quiz": {
    "attempt_id": "uuid",
    "questions": [
      {
        "id": 1,
        "question": "Soru metni?",
        "options": ["A", "B", "C", "D"]
      }
    ]
  }
}`
      }
    ]
  },
  {
    id: "discovery",
    title: "Discovery",
    icon: Heart,
    description: "Keşfet ve eşleşme",
    endpoints: [
      {
        method: "GET",
        path: "/discovery/cards",
        description: "Eşleşme kartlarını getirir",
        request: `Query: ?limit=10`,
        response: `{
  "success": true,
  "cards": [
    {
      "user_id": "uuid",
      "name": "Zeynep",
      "age": 27,
      "distance_km": 3.5,
      "match_percentage": 45,
      "featured_book": {...}
    }
  ]
}`
      },
      {
        method: "POST",
        path: "/discovery/like/:user_id",
        description: "Kullanıcıyı beğenir",
        request: `(No body)`,
        response: `{
  "success": true,
  "is_match": true,
  "match": {
    "id": "uuid",
    "user": {...}
  }
}`
      }
    ]
  },
  {
    id: "chat",
    title: "Chat",
    icon: MessageCircle,
    description: "Sohbet yönetimi",
    endpoints: [
      {
        method: "GET",
        path: "/matches",
        description: "Eşleşmeleri listeler",
        request: `(No body)`,
        response: `{
  "success": true,
  "matches": [
    {
      "id": "uuid",
      "user": {...},
      "last_message": {...}
    }
  ]
}`
      },
      {
        method: "POST",
        path: "/matches/:id/messages",
        description: "Mesaj gönderir",
        request: `{
  "content": "Merhaba!"
}`,
        response: `{
  "success": true,
  "message": {
    "id": "uuid",
    "content": "Merhaba!",
    "created_at": "..."
  }
}`
      }
    ]
  },
  {
    id: "transactions",
    title: "Transactions",
    icon: ShoppingBag,
    description: "Kitap işlemleri",
    endpoints: [
      {
        method: "POST",
        path: "/transactions/request",
        description: "Kitap talep eder",
        request: `{
  "book_id": "uuid",
  "cafe_id": "uuid"
}`,
        response: `{
  "success": true,
  "transaction": {
    "id": "uuid",
    "status": "pending",
    "deposit_required": 500.00
  }
}`
      },
      {
        method: "POST",
        path: "/transactions/:id/confirm-delivery",
        description: "Teslimatı onaylar",
        request: `{
  "code": "482917"
}`,
        response: `{
  "success": true
}`
      }
    ]
  }
];

const errorCodes = [
  { code: "400", desc: "Bad Request - Geçersiz istek" },
  { code: "401", desc: "Unauthorized - Token geçersiz veya eksik" },
  { code: "403", desc: "Forbidden - Bu işlem için yetki yok" },
  { code: "404", desc: "Not Found - Kaynak bulunamadı" },
  { code: "409", desc: "Conflict - Çakışma (örn: zaten eşleşme var)" },
  { code: "429", desc: "Too Many Requests - Rate limit aşıldı" },
  { code: "500", desc: "Internal Server Error - Sunucu hatası" }
];

const methodColors: Record<string, string> = {
  GET: "bg-green-500/10 text-green-600 border-green-500/20",
  POST: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  PUT: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  PATCH: "bg-purple-500/10 text-purple-600 border-purple-500/20",
  DELETE: "bg-red-500/10 text-red-600 border-red-500/20"
};

export default function API() {
  return (
    <Layout>
      {/* Hero */}
      <section className="container py-12 lg:py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <Code2 className="w-4 h-4" />
            RESTful API
          </span>
          <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            API <span className="text-primary">Endpoints</span>
          </h1>
          <div className="decorative-line mb-6" />
          <p className="text-lg text-muted-foreground max-w-3xl">
            BookMate API, RESTful prensiplerine uygun olarak tasarlanmıştır. Tüm korumalı 
            endpoint'ler JWT token ile kimlik doğrulama gerektirir.
          </p>
        </motion.div>
      </section>

      {/* Base URL */}
      <section className="container pb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <p className="text-sm text-muted-foreground mb-1">Production</p>
                <code className="font-mono text-sm bg-secondary px-3 py-1.5 rounded block">
                  https://api.bookmate.app/v1
                </code>
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground mb-1">Development</p>
                <code className="font-mono text-sm bg-secondary px-3 py-1.5 rounded block">
                  http://localhost:3000/v1
                </code>
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground mb-1">Authentication</p>
                <code className="font-mono text-sm bg-secondary px-3 py-1.5 rounded block">
                  Authorization: Bearer &lt;token&gt;
                </code>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Endpoints */}
      <section className="container pb-16 lg:pb-24">
        <Tabs defaultValue="auth" className="w-full">
          <TabsList className="flex flex-wrap h-auto gap-2 bg-transparent mb-8">
            {apiCategories.map((category) => {
              const Icon = category.icon;
              return (
                <TabsTrigger
                  key={category.id}
                  value={category.id}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:border-primary"
                >
                  <Icon className="w-4 h-4" />
                  {category.title}
                </TabsTrigger>
              );
            })}
          </TabsList>

          {apiCategories.map((category) => (
            <TabsContent key={category.id} value={category.id}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <category.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-serif text-2xl font-bold">{category.title}</h2>
                    <p className="text-muted-foreground text-sm">{category.description}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {category.endpoints.map((endpoint, index) => (
                    <motion.div
                      key={endpoint.path}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.1 }}
                    >
                      <Card>
                        <CardHeader className="pb-3">
                          <div className="flex items-center gap-3">
                            <Badge 
                              variant="outline" 
                              className={`font-mono ${methodColors[endpoint.method]}`}
                            >
                              {endpoint.method}
                            </Badge>
                            <code className="font-mono text-sm">{endpoint.path}</code>
                          </div>
                          <p className="text-sm text-muted-foreground mt-2">
                            {endpoint.description}
                          </p>
                        </CardHeader>
                        <CardContent>
                          <div className="grid md:grid-cols-2 gap-4">
                            <div>
                              <p className="text-xs font-medium text-muted-foreground mb-2">Request</p>
                              <pre className="font-mono text-xs bg-secondary p-3 rounded-lg overflow-x-auto">
                                {endpoint.request}
                              </pre>
                            </div>
                            <div>
                              <p className="text-xs font-medium text-muted-foreground mb-2">Response (200)</p>
                              <pre className="font-mono text-xs bg-secondary p-3 rounded-lg overflow-x-auto">
                                {endpoint.response}
                              </pre>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </TabsContent>
          ))}
        </Tabs>
      </section>

      {/* Error Codes */}
      <section className="bg-secondary/30 py-16 lg:py-24">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-serif text-3xl font-bold mb-4">
              Hata <span className="text-primary">Kodları</span>
            </h2>
            <div className="decorative-line mx-auto" />
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 max-w-5xl mx-auto">
            {errorCodes.map((error, index) => (
              <motion.div
                key={error.code}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
              >
                <Card className="h-full">
                  <CardContent className="pt-6">
                    <p className="font-mono text-2xl font-bold text-primary mb-1">{error.code}</p>
                    <p className="text-sm text-muted-foreground">{error.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
