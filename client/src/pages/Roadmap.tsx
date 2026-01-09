/**
 * Roadmap Page - Project Timeline and Milestones
 * 
 * Design: Editorial style with timeline and phase cards
 */

import Layout from "@/components/Layout";
import { motion } from "framer-motion";
import { 
  Rocket, 
  Target, 
  CheckCircle2, 
  Clock, 
  Calendar,
  Zap,
  TrendingUp,
  Award
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const phases = [
  {
    phase: "MVP",
    title: "Minimum Viable Product",
    duration: "8-10 Hafta",
    status: "planned",
    progress: 0,
    features: [
      { name: "SMS ile kayıt/giriş", status: "planned" },
      { name: "Temel profil yönetimi", status: "planned" },
      { name: "AI destekli kitap ekleme", status: "planned" },
      { name: "Basit eşleşme algoritması", status: "planned" },
      { name: "Temel sohbet", status: "planned" },
      { name: "Hediye/ödünç kitap işlemleri", status: "planned" }
    ]
  },
  {
    phase: "Phase 2",
    title: "Monetizasyon",
    duration: "4-6 Hafta",
    status: "upcoming",
    progress: 0,
    features: [
      { name: "PayTR ödeme entegrasyonu", status: "upcoming" },
      { name: "Üyelik sistemi (3 tier)", status: "upcoming" },
      { name: "Kiralama ve satış işlemleri", status: "upcoming" },
      { name: "Depozito sistemi", status: "upcoming" },
      { name: "Komisyon altyapısı", status: "upcoming" }
    ]
  },
  {
    phase: "Phase 3",
    title: "Gamification & Trust",
    duration: "3-4 Hafta",
    status: "upcoming",
    progress: 0,
    features: [
      { name: "Okuma doğrulama quiz", status: "upcoming" },
      { name: "Güven puanı sistemi", status: "upcoming" },
      { name: "Rozetler ve başarılar", status: "upcoming" },
      { name: "Liderlik tablosu", status: "upcoming" }
    ]
  },
  {
    phase: "Phase 4",
    title: "Kafe Partnerlikleri",
    duration: "2-3 Hafta",
    status: "upcoming",
    progress: 0,
    features: [
      { name: "Kafe harita entegrasyonu", status: "upcoming" },
      { name: "Partner kafe yönetimi", status: "upcoming" },
      { name: "Kafe abonelik sistemi", status: "upcoming" },
      { name: "Buluşma noktası seçimi", status: "upcoming" }
    ]
  },
  {
    phase: "Phase 5",
    title: "Gelişmiş Özellikler",
    duration: "4-6 Hafta",
    status: "future",
    progress: 0,
    features: [
      { name: "Gelişmiş eşleşme algoritması", status: "future" },
      { name: "Kitap kulüpleri", status: "future" },
      { name: "Etkinlik organizasyonu", status: "future" },
      { name: "Çoklu dil desteği", status: "future" },
      { name: "Push notification optimizasyonu", status: "future" }
    ]
  }
];

const successCriteria = [
  {
    category: "Kullanıcı Metrikleri",
    icon: TrendingUp,
    metrics: [
      { name: "Aylık Aktif Kullanıcı", target: "10.000+", period: "6 ay" },
      { name: "Günlük Aktif Kullanıcı", target: "2.000+", period: "6 ay" },
      { name: "Kullanıcı Tutma Oranı", target: "%40+", period: "30 gün" }
    ]
  },
  {
    category: "Eşleşme Metrikleri",
    icon: Target,
    metrics: [
      { name: "Günlük Eşleşme", target: "500+", period: "6 ay" },
      { name: "Eşleşme Başarı Oranı", target: "%15+", period: "Beğeni/Eşleşme" },
      { name: "Sohbet Başlatma Oranı", target: "%70+", period: "Eşleşme sonrası" }
    ]
  },
  {
    category: "İşlem Metrikleri",
    icon: Zap,
    metrics: [
      { name: "Aylık Kitap İşlemi", target: "1.000+", period: "6 ay" },
      { name: "İşlem Tamamlama Oranı", target: "%85+", period: "Başarılı teslimat" },
      { name: "Aylık Gelir", target: "50.000 TL+", period: "6 ay" }
    ]
  },
  {
    category: "Kalite Metrikleri",
    icon: Award,
    metrics: [
      { name: "App Store Puanı", target: "4.5+", period: "Ortalama" },
      { name: "Crash-Free Oranı", target: "%99+", period: "Günlük" },
      { name: "API Yanıt Süresi", target: "<500ms", period: "P95" }
    ]
  }
];

const statusColors: Record<string, string> = {
  completed: "bg-green-500",
  planned: "bg-blue-500",
  upcoming: "bg-yellow-500",
  future: "bg-gray-400"
};

const statusLabels: Record<string, string> = {
  completed: "Tamamlandı",
  planned: "Planlandı",
  upcoming: "Yaklaşan",
  future: "Gelecek"
};

export default function Roadmap() {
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
            <Rocket className="w-4 h-4" />
            Proje Planı
          </span>
          <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            Yol <span className="text-primary">Haritası</span>
          </h1>
          <div className="decorative-line mb-6" />
          <p className="text-lg text-muted-foreground max-w-3xl">
            BookMate'in geliştirme aşamaları, zaman çizelgesi ve başarı kriterleri. 
            Proje, MVP'den başlayarak kademeli olarak genişleyecektir.
          </p>
        </motion.div>
      </section>

      {/* Timeline Overview */}
      <section className="container pb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { value: "5", label: "Geliştirme Fazı" },
            { value: "21-29", label: "Hafta (Toplam)" },
            { value: "MVP", label: "İlk Hedef" },
            { value: "Q2 2026", label: "Lansman" }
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

      {/* Development Phases */}
      <section className="container pb-16 lg:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-8"
        >
          <h2 className="font-serif text-2xl font-bold mb-2">
            Geliştirme <span className="text-primary">Fazları</span>
          </h2>
          <p className="text-muted-foreground">
            Her faz, önceki fazın tamamlanmasına bağlıdır
          </p>
        </motion.div>

        <div className="space-y-6">
          {phases.map((phase, index) => (
            <motion.div
              key={phase.phase}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Card className={`overflow-hidden ${phase.status === 'planned' ? 'border-primary' : ''}`}>
                <CardHeader className="pb-3">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${statusColors[phase.status]}`} />
                      <div>
                        <CardTitle className="font-serif text-xl">
                          {phase.phase}: {phase.title}
                        </CardTitle>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {phase.duration}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {statusLabels[phase.status]}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Progress value={phase.progress} className="w-32 h-2" />
                      <span className="text-sm text-muted-foreground">{phase.progress}%</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {phase.features.map((feature) => (
                      <div
                        key={feature.name}
                        className="flex items-center gap-2 p-2 bg-secondary/30 rounded-lg"
                      >
                        {feature.status === 'completed' ? (
                          <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                        ) : (
                          <div className={`w-2 h-2 rounded-full ${statusColors[feature.status]} flex-shrink-0`} />
                        )}
                        <span className="text-sm">{feature.name}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Success Criteria */}
      <section className="bg-secondary/30 py-16 lg:py-24">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-serif text-3xl font-bold mb-4">
              Başarı <span className="text-primary">Kriterleri</span>
            </h2>
            <div className="decorative-line mx-auto mb-4" />
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Projenin başarısını ölçmek için belirlenen hedef metrikler
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            {successCriteria.map((category, index) => {
              const Icon = category.icon;
              return (
                <motion.div
                  key={category.category}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <Card className="h-full">
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Icon className="w-5 h-5 text-primary" />
                        </div>
                        <CardTitle className="font-serif">{category.category}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {category.metrics.map((metric) => (
                          <div key={metric.name} className="flex justify-between items-center">
                            <div>
                              <p className="font-medium text-sm">{metric.name}</p>
                              <p className="text-xs text-muted-foreground">{metric.period}</p>
                            </div>
                            <span className="font-serif font-bold text-primary">{metric.target}</span>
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

      {/* Risks and Mitigations */}
      <section className="container py-16 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="font-serif text-2xl font-bold mb-6">
            Riskler ve <span className="text-primary">Önlemler</span>
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            {[
              {
                risk: "Düşük Kullanıcı Edinimi",
                impact: "Yüksek",
                mitigation: "Sosyal medya kampanyaları, üniversite ortaklıkları, referans programı"
              },
              {
                risk: "Sahte Profiller",
                impact: "Orta",
                mitigation: "SMS doğrulama, fotoğraf doğrulama, AI moderasyon"
              },
              {
                risk: "Kitap İade Sorunları",
                impact: "Orta",
                mitigation: "Depozito sistemi, güven puanı, şikayet mekanizması"
              },
              {
                risk: "Teknik Ölçekleme",
                impact: "Orta",
                mitigation: "Serverless mimari, CDN kullanımı, veritabanı optimizasyonu"
              }
            ].map((item, index) => (
              <motion.div
                key={item.risk}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="font-semibold">{item.risk}</h3>
                      <span className={`text-xs px-2 py-1 rounded ${
                        item.impact === 'Yüksek' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {item.impact} Etki
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      <strong>Önlem:</strong> {item.mitigation}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Call to Action */}
      <section className="bg-primary py-16">
        <div className="container text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-serif text-3xl font-bold text-primary-foreground mb-4">
              Geliştirmeye Hazır
            </h2>
            <p className="text-primary-foreground/80 max-w-2xl mx-auto mb-6">
              Bu PRD dokümanı, BookMate projesinin tüm teknik ve fonksiyonel gereksinimlerini 
              kapsamaktadır. Agent Mode'da geliştirme için hazırdır.
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm text-primary-foreground/70">
              <span>📱 React Native + Expo</span>
              <span>🔧 NestJS Backend</span>
              <span>🗄️ PostgreSQL + PostGIS</span>
              <span>🤖 Google Gemini AI</span>
              <span>📨 Netgsm SMS</span>
            </div>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
