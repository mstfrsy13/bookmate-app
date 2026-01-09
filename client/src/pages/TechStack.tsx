/**
 * Tech Stack Page - Technical Architecture Documentation
 * 
 * Design: Editorial style with architecture diagram and tech cards
 */

import Layout from "@/components/Layout";
import { motion } from "framer-motion";
import { 
  Layers, 
  Smartphone, 
  Server, 
  Database, 
  Cloud,
  MessageSquare,
  CreditCard,
  Brain,
  FolderTree
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const techStack = [
  {
    category: "Mobil Uygulama",
    icon: Smartphone,
    color: "from-blue-500 to-cyan-500",
    items: [
      { name: "React Native", desc: "Cross-platform framework", version: "Expo" },
      { name: "TypeScript", desc: "Tip güvenliği", version: "5.x" },
      { name: "Zustand", desc: "State yönetimi", version: "4.x" }
    ]
  },
  {
    category: "Backend API",
    icon: Server,
    color: "from-purple-500 to-pink-500",
    items: [
      { name: "Node.js", desc: "Runtime environment", version: "20 LTS" },
      { name: "NestJS", desc: "Backend framework", version: "10.x" },
      { name: "TypeScript", desc: "Tip güvenliği", version: "5.x" }
    ]
  },
  {
    category: "Veritabanı",
    icon: Database,
    color: "from-green-500 to-emerald-500",
    items: [
      { name: "PostgreSQL", desc: "İlişkisel veritabanı", version: "15.x" },
      { name: "PostGIS", desc: "Coğrafi sorgular", version: "3.x" },
      { name: "Prisma", desc: "ORM", version: "5.x" }
    ]
  },
  {
    category: "Deployment",
    icon: Cloud,
    color: "from-orange-500 to-red-500",
    items: [
      { name: "Vercel", desc: "Backend hosting", version: "Edge" },
      { name: "Expo", desc: "Mobil dağıtım", version: "EAS" },
      { name: "Cloudflare", desc: "CDN & DNS", version: "Pro" }
    ]
  },
  {
    category: "SMS Servisi",
    icon: MessageSquare,
    color: "from-teal-500 to-cyan-500",
    items: [
      { name: "Netgsm", desc: "SMS sağlayıcı", version: "API v2" },
      { name: "OTP", desc: "Doğrulama kodu", version: "4 haneli" }
    ]
  },
  {
    category: "Yapay Zeka",
    icon: Brain,
    color: "from-violet-500 to-purple-500",
    items: [
      { name: "Google Gemini", desc: "AI servisi", version: "Pro Vision" },
      { name: "Vision API", desc: "Görsel analiz", version: "gemini-pro" }
    ]
  },
  {
    category: "Ödeme",
    icon: CreditCard,
    color: "from-yellow-500 to-orange-500",
    items: [
      { name: "PayTR", desc: "Ödeme geçidi", version: "API v1" },
      { name: "Webhook", desc: "Bildirimler", version: "HTTPS" }
    ]
  }
];

const backendStructure = [
  { path: "/src/auth", desc: "Kimlik doğrulama, JWT, Netgsm" },
  { path: "/src/users", desc: "Kullanıcı profilleri, ayarlar" },
  { path: "/src/books", desc: "Kitap yönetimi, AI entegrasyonu" },
  { path: "/src/discovery", desc: "Eşleşme algoritması" },
  { path: "/src/transactions", desc: "Kiralama, satış, depozito" },
  { path: "/src/chat", desc: "Sohbet yönetimi" }
];

const frontendStructure = [
  { path: "/app/(tabs)", desc: "Ana tab navigasyonu" },
  { path: "/app/auth", desc: "Giriş ve kayıt ekranları" },
  { path: "/app/chat", desc: "Birebir sohbet ekranı" },
  { path: "/components", desc: "Paylaşılan bileşenler" },
  { path: "/hooks", desc: "Custom hook'lar" },
  { path: "/lib", desc: "Yardımcı fonksiyonlar" }
];

export default function TechStack() {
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
            <Layers className="w-4 h-4" />
            Teknik Gereksinimler
          </span>
          <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            Teknik <span className="text-primary">Yığın</span>
          </h1>
          <div className="decorative-line mb-6" />
          <p className="text-lg text-muted-foreground max-w-3xl">
            BookMate'in teknik altyapısı, modern ve ölçeklenebilir teknolojiler üzerine kurulmuştur. 
            Cross-platform mobil uygulama, güçlü backend API ve yapay zeka entegrasyonu ile 
            kullanıcılara kesintisiz bir deneyim sunar.
          </p>
        </motion.div>
      </section>

      {/* Architecture Diagram */}
      <section className="container pb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="font-serif text-2xl font-bold mb-6">
            Sistem <span className="text-primary">Mimarisi</span>
          </h2>
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <img 
                src="/images/architecture.png" 
                alt="BookMate Sistem Mimarisi" 
                className="w-full h-auto"
              />
            </CardContent>
          </Card>
        </motion.div>
      </section>

      {/* Tech Stack Grid */}
      <section className="bg-secondary/30 py-16 lg:py-24">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-serif text-3xl font-bold mb-4">
              Teknoloji <span className="text-primary">Seçimleri</span>
            </h2>
            <div className="decorative-line mx-auto mb-4" />
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Her teknoloji, performans, ölçeklenebilirlik ve geliştirici deneyimi göz önünde 
              bulundurularak seçilmiştir.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {techStack.map((category, index) => {
              const Icon = category.icon;
              return (
                <motion.div
                  key={category.category}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <Card className="h-full card-hover">
                    <CardHeader className="pb-3">
                      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${category.color} flex items-center justify-center mb-2`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <CardTitle className="font-serif text-lg">{category.category}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {category.items.map((item) => (
                          <div key={item.name} className="flex justify-between items-start">
                            <div>
                              <p className="font-medium text-sm">{item.name}</p>
                              <p className="text-xs text-muted-foreground">{item.desc}</p>
                            </div>
                            <span className="text-xs bg-secondary px-2 py-0.5 rounded">
                              {item.version}
                            </span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* File Structure */}
      <section className="container py-16 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="font-serif text-3xl font-bold mb-4">
            Dosya <span className="text-primary">Yapısı</span>
          </h2>
          <div className="decorative-line mx-auto mb-4" />
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Backend Structure */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                    <Server className="w-5 h-5 text-purple-500" />
                  </div>
                  <div>
                    <CardTitle className="font-serif">Backend (NestJS)</CardTitle>
                    <p className="text-sm text-muted-foreground">Node.js / TypeScript</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="font-mono text-sm space-y-2">
                  {backendStructure.map((item) => (
                    <div key={item.path} className="flex items-start gap-3 py-2 border-b border-border last:border-0">
                      <FolderTree className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <code className="text-primary">{item.path}</code>
                        <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Frontend Structure */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <Smartphone className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <CardTitle className="font-serif">Frontend (Expo)</CardTitle>
                    <p className="text-sm text-muted-foreground">React Native / TypeScript</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="font-mono text-sm space-y-2">
                  {frontendStructure.map((item) => (
                    <div key={item.path} className="flex items-start gap-3 py-2 border-b border-border last:border-0">
                      <FolderTree className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <code className="text-primary">{item.path}</code>
                        <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Non-Functional Requirements */}
      <section className="bg-secondary/30 py-16 lg:py-24">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-serif text-3xl font-bold mb-4">
              Gayri Fonksiyonel <span className="text-primary">Gereksinimler</span>
            </h2>
            <div className="decorative-line mx-auto" />
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: "Performans",
                items: ["60 FPS animasyonlar", "< 500ms API yanıtı", "Lazy loading"]
              },
              {
                title: "Güvenlik",
                items: ["HTTPS zorunlu", "JWT authentication", "Şifreli veri saklama"]
              },
              {
                title: "Ölçeklenebilirlik",
                items: ["Serverless fonksiyonlar", "Connection pooling", "Yatay ölçekleme"]
              },
              {
                title: "Lokalizasyon",
                items: ["Türkçe (varsayılan)", "İngilizce", "Merkezi dil dosyaları"]
              }
            ].map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle className="font-serif text-lg">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {item.items.map((i) => (
                        <li key={i} className="flex items-center gap-2 text-sm">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                          {i}
                        </li>
                      ))}
                    </ul>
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
