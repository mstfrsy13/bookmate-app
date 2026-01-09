/**
 * Database Page - Database Schema Documentation
 * 
 * Design: Editorial style with ER diagram and table details
 */

import Layout from "@/components/Layout";
import { motion } from "framer-motion";
import { Database as DatabaseIcon, Table2, Key, Link2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const tables = [
  {
    id: "users",
    name: "USERS",
    description: "Kullanıcı bilgileri ve profil verileri",
    columns: [
      { name: "id", type: "UUID", pk: true, desc: "Birincil anahtar" },
      { name: "phone_number", type: "VARCHAR(15)", pk: false, desc: "Benzersiz telefon numarası" },
      { name: "name", type: "VARCHAR(100)", pk: false, desc: "Kullanıcı adı" },
      { name: "birth_date", type: "DATE", pk: false, desc: "Doğum tarihi" },
      { name: "gender", type: "ENUM", pk: false, desc: "male, female, other" },
      { name: "profile_photo_url", type: "TEXT", pk: false, desc: "Profil fotoğrafı URL" },
      { name: "bio", type: "TEXT", pk: false, desc: "Hakkında yazısı" },
      { name: "latitude", type: "DECIMAL(10,8)", pk: false, desc: "Enlem (GPS)" },
      { name: "longitude", type: "DECIMAL(11,8)", pk: false, desc: "Boylam (GPS)" },
      { name: "trust_points", type: "INTEGER", pk: false, desc: "Güven puanı" },
      { name: "membership_tier", type: "ENUM", pk: false, desc: "free, silver, gold" },
      { name: "matches_left", type: "INTEGER", pk: false, desc: "Kalan eşleşme hakkı" },
      { name: "wallet_balance", type: "DECIMAL(10,2)", pk: false, desc: "Cüzdan bakiyesi" }
    ]
  },
  {
    id: "books",
    name: "BOOKS",
    description: "Kitap bilgileri ve durumları",
    columns: [
      { name: "id", type: "UUID", pk: true, desc: "Birincil anahtar" },
      { name: "owner_id", type: "UUID", pk: false, desc: "FK -> USERS" },
      { name: "title", type: "VARCHAR(255)", pk: false, desc: "Kitap başlığı" },
      { name: "author", type: "VARCHAR(255)", pk: false, desc: "Yazar adı" },
      { name: "cover_url", type: "TEXT", pk: false, desc: "Kapak fotoğrafı URL" },
      { name: "description", type: "TEXT", pk: false, desc: "AI tanıtım metni" },
      { name: "ai_review", type: "TEXT", pk: false, desc: "AI yorumu" },
      { name: "status", type: "ENUM", pk: false, desc: "private, gift, lend, rent, sell" },
      { name: "price", type: "DECIMAL(10,2)", pk: false, desc: "Satış/kiralama fiyatı" },
      { name: "rental_days", type: "INTEGER", pk: false, desc: "Kiralama süresi (5-10)" },
      { name: "is_verified", type: "BOOLEAN", pk: false, desc: "Okuma doğrulaması" }
    ]
  },
  {
    id: "matches",
    name: "MATCHES",
    description: "Kullanıcı eşleşmeleri",
    columns: [
      { name: "id", type: "UUID", pk: true, desc: "Birincil anahtar" },
      { name: "user1_id", type: "UUID", pk: false, desc: "FK -> USERS" },
      { name: "user2_id", type: "UUID", pk: false, desc: "FK -> USERS" },
      { name: "user1_liked", type: "BOOLEAN", pk: false, desc: "User1 beğendi mi" },
      { name: "user2_liked", type: "BOOLEAN", pk: false, desc: "User2 beğendi mi" },
      { name: "is_matched", type: "BOOLEAN", pk: false, desc: "Karşılıklı eşleşme" },
      { name: "matched_at", type: "TIMESTAMP", pk: false, desc: "Eşleşme tarihi" }
    ]
  },
  {
    id: "messages",
    name: "MESSAGES",
    description: "Sohbet mesajları",
    columns: [
      { name: "id", type: "UUID", pk: true, desc: "Birincil anahtar" },
      { name: "match_id", type: "UUID", pk: false, desc: "FK -> MATCHES" },
      { name: "sender_id", type: "UUID", pk: false, desc: "FK -> USERS" },
      { name: "content", type: "TEXT", pk: false, desc: "Mesaj içeriği" },
      { name: "media_url", type: "TEXT", pk: false, desc: "Fotoğraf URL" },
      { name: "is_deleted_by_sender", type: "BOOLEAN", pk: false, desc: "Gönderen sildi mi" },
      { name: "is_deleted_by_receiver", type: "BOOLEAN", pk: false, desc: "Alıcı sildi mi" }
    ]
  },
  {
    id: "transactions",
    name: "TRANSACTIONS",
    description: "Kitap işlemleri",
    columns: [
      { name: "id", type: "UUID", pk: true, desc: "Birincil anahtar" },
      { name: "book_id", type: "UUID", pk: false, desc: "FK -> BOOKS" },
      { name: "seller_id", type: "UUID", pk: false, desc: "FK -> USERS (satıcı)" },
      { name: "buyer_id", type: "UUID", pk: false, desc: "FK -> USERS (alıcı)" },
      { name: "cafe_id", type: "UUID", pk: false, desc: "FK -> CAFES" },
      { name: "type", type: "ENUM", pk: false, desc: "gift, lend, rent, sell" },
      { name: "status", type: "ENUM", pk: false, desc: "pending, delivered, returned, completed" },
      { name: "amount", type: "DECIMAL(10,2)", pk: false, desc: "İşlem tutarı" },
      { name: "deposit_amount", type: "DECIMAL(10,2)", pk: false, desc: "Depozito" },
      { name: "commission", type: "DECIMAL(10,2)", pk: false, desc: "Sistem komisyonu" },
      { name: "delivery_code", type: "VARCHAR(6)", pk: false, desc: "Teslimat kodu" },
      { name: "return_code", type: "VARCHAR(6)", pk: false, desc: "İade kodu" }
    ]
  },
  {
    id: "quiz_attempts",
    name: "QUIZ_ATTEMPTS",
    description: "Okuma doğrulama quiz denemeleri",
    columns: [
      { name: "id", type: "UUID", pk: true, desc: "Birincil anahtar" },
      { name: "user_id", type: "UUID", pk: false, desc: "FK -> USERS" },
      { name: "book_id", type: "UUID", pk: false, desc: "FK -> BOOKS" },
      { name: "questions", type: "JSONB", pk: false, desc: "AI soruları" },
      { name: "answers", type: "JSONB", pk: false, desc: "Kullanıcı cevapları" },
      { name: "score", type: "INTEGER", pk: false, desc: "Doğru cevap sayısı" },
      { name: "passed", type: "BOOLEAN", pk: false, desc: "Geçti mi (score >= 3)" }
    ]
  },
  {
    id: "cafes",
    name: "CAFES",
    description: "Partner kafeler",
    columns: [
      { name: "id", type: "UUID", pk: true, desc: "Birincil anahtar" },
      { name: "name", type: "VARCHAR(255)", pk: false, desc: "Kafe adı" },
      { name: "address", type: "TEXT", pk: false, desc: "Adres" },
      { name: "latitude", type: "DECIMAL(10,8)", pk: false, desc: "Enlem" },
      { name: "longitude", type: "DECIMAL(11,8)", pk: false, desc: "Boylam" },
      { name: "is_active", type: "BOOLEAN", pk: false, desc: "Aktif mi" },
      { name: "subscription_end_date", type: "DATE", pk: false, desc: "Abonelik bitiş" }
    ]
  },
  {
    id: "reports",
    name: "REPORTS",
    description: "Kullanıcı şikayetleri",
    columns: [
      { name: "id", type: "UUID", pk: true, desc: "Birincil anahtar" },
      { name: "reporter_id", type: "UUID", pk: false, desc: "FK -> USERS (şikayet eden)" },
      { name: "reported_user_id", type: "UUID", pk: false, desc: "FK -> USERS (şikayet edilen)" },
      { name: "message_id", type: "UUID", pk: false, desc: "FK -> MESSAGES (nullable)" },
      { name: "reason", type: "TEXT", pk: false, desc: "Şikayet nedeni" },
      { name: "status", type: "ENUM", pk: false, desc: "pending, reviewed, resolved" },
      { name: "ai_analysis", type: "TEXT", pk: false, desc: "AI analiz sonucu" },
      { name: "admin_decision", type: "TEXT", pk: false, desc: "Admin kararı" }
    ]
  }
];

const enums = [
  { name: "gender_type", values: ["male", "female", "other"] },
  { name: "membership_tier", values: ["free", "silver", "gold"] },
  { name: "book_status", values: ["private", "gift", "lend", "rent", "sell"] },
  { name: "transaction_type", values: ["gift", "lend", "rent", "sell"] },
  { name: "transaction_status", values: ["pending", "delivered", "returned", "completed", "disputed"] },
  { name: "report_status", values: ["pending", "reviewed", "resolved"] }
];

export default function Database() {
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
            <DatabaseIcon className="w-4 h-4" />
            Veri Modelleri
          </span>
          <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            Veritabanı <span className="text-primary">Şeması</span>
          </h1>
          <div className="decorative-line mb-6" />
          <p className="text-lg text-muted-foreground max-w-3xl">
            BookMate'in PostgreSQL veritabanı şeması, tüm tabloları, ilişkileri ve enum tanımlarını 
            içerir. PostGIS eklentisi ile coğrafi sorgular desteklenir.
          </p>
        </motion.div>
      </section>

      {/* Stats */}
      <section className="container pb-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { value: "8", label: "Tablo" },
            { value: "6", label: "Enum Tipi" },
            { value: "PostGIS", label: "Coğrafi Destek" },
            { value: "JSONB", label: "Esnek Veri" }
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Card className="text-center">
                <CardContent className="pt-6">
                  <p className="font-serif text-2xl font-bold text-primary">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Tables */}
      <section className="container pb-16 lg:pb-24">
        <Tabs defaultValue="users" className="w-full">
          <TabsList className="flex flex-wrap h-auto gap-2 bg-transparent mb-8">
            {tables.map((table) => (
              <TabsTrigger
                key={table.id}
                value={table.id}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:border-primary"
              >
                <Table2 className="w-4 h-4" />
                {table.name}
              </TabsTrigger>
            ))}
          </TabsList>

          {tables.map((table) => (
            <TabsContent key={table.id} value={table.id}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Table2 className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="font-serif">{table.name}</CardTitle>
                        <p className="text-sm text-muted-foreground">{table.description}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-[180px]">Sütun</TableHead>
                            <TableHead className="w-[150px]">Tip</TableHead>
                            <TableHead className="w-[80px]">Anahtar</TableHead>
                            <TableHead>Açıklama</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {table.columns.map((col) => (
                            <TableRow key={col.name}>
                              <TableCell className="font-mono text-sm font-medium">
                                {col.name}
                              </TableCell>
                              <TableCell className="font-mono text-sm text-muted-foreground">
                                {col.type}
                              </TableCell>
                              <TableCell>
                                {col.pk && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-primary/10 text-primary text-xs">
                                    <Key className="w-3 h-3" />
                                    PK
                                  </span>
                                )}
                                {col.desc.includes("FK") && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 text-xs">
                                    <Link2 className="w-3 h-3" />
                                    FK
                                  </span>
                                )}
                              </TableCell>
                              <TableCell className="text-sm">{col.desc}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>
          ))}
        </Tabs>
      </section>

      {/* Enums */}
      <section className="bg-secondary/30 py-16 lg:py-24">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-serif text-3xl font-bold mb-4">
              Enum <span className="text-primary">Tanımları</span>
            </h2>
            <div className="decorative-line mx-auto" />
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enums.map((enumType, index) => (
              <motion.div
                key={enumType.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle className="font-mono text-sm text-primary">
                      {enumType.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {enumType.values.map((value) => (
                        <span
                          key={value}
                          className="px-2 py-1 rounded bg-secondary text-sm font-mono"
                        >
                          '{value}'
                        </span>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Indexes */}
      <section className="container py-16 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="font-serif text-2xl font-bold mb-6">
            Önerilen <span className="text-primary">İndeksler</span>
          </h2>
          <Card>
            <CardContent className="pt-6">
              <pre className="font-mono text-sm overflow-x-auto p-4 bg-secondary rounded-lg">
{`-- Performans için önerilen indeksler
CREATE INDEX idx_users_location ON users 
  USING GIST (ll_to_earth(latitude, longitude));
CREATE INDEX idx_users_phone ON users (phone_number);
CREATE INDEX idx_books_owner ON books (owner_id);
CREATE INDEX idx_books_status ON books (status);
CREATE INDEX idx_matches_users ON matches (user1_id, user2_id);
CREATE INDEX idx_messages_match ON messages (match_id, created_at);
CREATE INDEX idx_transactions_status ON transactions (status);
CREATE INDEX idx_quiz_user_book ON quiz_attempts (user_id, book_id);`}
              </pre>
            </CardContent>
          </Card>
        </motion.div>
      </section>
    </Layout>
  );
}
