/**
 * Features Page - Detailed Feature Documentation
 * 
 * Design: Editorial style with feature cards and detailed descriptions
 */

import Layout from "@/components/Layout";
import { motion } from "framer-motion";
import { 
  Smartphone, 
  BookOpen, 
  Brain, 
  Heart, 
  ShoppingBag, 
  MessageCircle,
  Shield,
  Coffee,
  Users,
  Award,
  CreditCard,
  Bell
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const featureCategories = [
  {
    id: "auth",
    title: "Kullanıcı Yönetimi",
    icon: Smartphone,
    features: [
      {
        title: "SMS ile Kayıt ve Giriş",
        description: "Kullanıcılar sadece cep telefonu numarası ile kayıt olur ve giriş yapar. Netgsm OTP API kullanılarak güvenli doğrulama sağlanır.",
        details: [
          "4 haneli OTP kodu ile doğrulama",
          "Rate limiting ile kötüye kullanım önleme",
          "Aynı numaradan 3 dakikada 1 istek sınırı",
          "Yanlış kod girişinde 3 deneme hakkı"
        ]
      },
      {
        title: "Profil Oluşturma",
        description: "Ad, soyad, doğum tarihi, cinsiyet, profil fotoğrafı, hakkında yazısı ve konum bilgileri alınır.",
        details: [
          "GPS üzerinden konum alımı",
          "Yaş otomatik hesaplama",
          "Profil fotoğrafı yükleme",
          "Eşleşme ayarları yönetimi"
        ]
      }
    ]
  },
  {
    id: "books",
    title: "Kitap Yönetimi",
    icon: BookOpen,
    features: [
      {
        title: "AI Destekli Kitap Ekleme",
        description: "Kullanıcılar kitap kapağı fotoğrafını yükler, Google Gemini API kitabı tanıyarak başlık, yazar, açıklama ve yorum oluşturur.",
        details: [
          "Gemini Vision ile görsel analiz",
          "Otomatik başlık ve yazar tespiti",
          "AI tarafından oluşturulan tanıtım metni",
          "500 kelimelik eleştirel yorum"
        ]
      },
      {
        title: "Okuma Doğrulama Quiz",
        description: "Kullanıcılar okuduklarını iddia ettikleri kitaplar için AI tarafından oluşturulan sınava girebilirler.",
        details: [
          "5 çoktan seçmeli soru",
          "Orta seviye zorluk",
          "%50 başarı kriteri (3/5)",
          "Başarılı olanlara +50 Güven Puanı",
          "Başarısızlıkta 3 gün bekleme"
        ]
      }
    ]
  },
  {
    id: "discovery",
    title: "Keşfet ve Eşleşme",
    icon: Heart,
    features: [
      {
        title: "Tinder Benzeri Arayüz",
        description: "Kart tabanlı kaydırma arayüzü ile kullanıcılar profilleri beğenir veya geçer.",
        details: [
          "Sağa kaydırma: Beğen",
          "Sola kaydırma: Geç",
          "Mobil uyumlu dokunmatik kontroller",
          "Akıcı CSS animasyonları"
        ]
      },
      {
        title: "Akıllı Eşleşme Algoritması",
        description: "Sistem, belirlenen kriterlere göre uygun kullanıcıları birbirine gösterir.",
        details: [
          "Min. %30 ortak kitap oranı",
          "Max. 5 yaş farkı",
          "Max. 20 km mesafe (GPS)",
          "Karşı cinsiyet filtresi",
          "Eşleşme ayarı açık olmalı"
        ]
      }
    ]
  },
  {
    id: "transactions",
    title: "Kitap İşlemleri",
    icon: ShoppingBag,
    features: [
      {
        title: "İlan Verme",
        description: "Kullanıcılar kitaplarını farklı durumlarda listeleyebilir.",
        details: [
          "Hediye: Ücretsiz verme",
          "Ödünç: Geri alma şartıyla",
          "Kiralık: 5-10 gün arası süre",
          "Satılık: Fiyat belirleme"
        ]
      },
      {
        title: "Depozito Sistemi",
        description: "Kiralama veya ödünç alma için minimum 500 TL veya kitap fiyatı kadar depozito gerekir.",
        details: [
          "Cüzdan bakiyesi sistemi",
          "İade edilmezse kesinti",
          "Hasar durumunda tazminat",
          "%10 sistem komisyonu"
        ]
      },
      {
        title: "SMS Onay Sistemi",
        description: "Teslimat ve iade işlemleri SMS tabanlı kod sistemi ile doğrulanır.",
        details: [
          "6 haneli teslimat kodu",
          "Alıcı kodu talep eder",
          "Veren kodu sisteme girer",
          "Çift taraflı onay"
        ]
      }
    ]
  },
  {
    id: "chat",
    title: "Sohbet",
    icon: MessageCircle,
    features: [
      {
        title: "Mesajlaşma",
        description: "Eşleşen kullanıcılar birbirlerine metin mesajı ve fotoğraf gönderebilir.",
        details: [
          "Anlık mesajlaşma",
          "Fotoğraf gönderme",
          "Push bildirimler",
          "Mesaj geçmişi"
        ]
      },
      {
        title: "Veri Saklama",
        description: "Tüm yazışmalar ve fotoğraflar kalıcı olarak saklanır.",
        details: [
          "Mesajlar silinmez, sadece gizlenir",
          "Şikayet durumunda kanıt",
          "Moderasyon desteği",
          "Kullanıcı bilgilendirilmez"
        ]
      }
    ]
  },
  {
    id: "security",
    title: "Güvenlik",
    icon: Shield,
    features: [
      {
        title: "Şikayet Sistemi",
        description: "Kullanıcılar uygunsuz davranış sergileyen diğer kullanıcıları şikayet edebilir.",
        details: [
          "Profil ve mesaj şikayeti",
          "Admin paneline düşer",
          "AI ön analizi",
          "İnsan moderatör kararı"
        ]
      },
      {
        title: "Yaptırımlar",
        description: "Kuralları ihlal eden kullanıcılara kademeli ceza sistemi uygulanır.",
        details: [
          "1. İhlal: 1 hafta askıya alma",
          "2. İhlal: 1 ay askıya alma",
          "3. İhlal: Kalıcı silme"
        ]
      }
    ]
  },
  {
    id: "cafes",
    title: "Kafe Partnerlikleri",
    icon: Coffee,
    features: [
      {
        title: "Buluşma Noktaları",
        description: "Kullanıcılar kitap teslimatı veya ilk buluşma için anlaşmalı kafeleri harita üzerinde görebilir.",
        details: [
          "Harita entegrasyonu",
          "Kafe listesi",
          "Mesafe gösterimi",
          "Güvenli buluşma"
        ]
      },
      {
        title: "Kafe Aboneliği",
        description: "Kafeler uygulamada öne çıkan buluşma noktası olmak için aylık abonelik satın alır.",
        details: [
          "Aylık 5.000 TL",
          "Öne çıkan konum",
          "Manuel yönetim",
          "Ayrı panel yok"
        ]
      }
    ]
  }
];

export default function Features() {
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
            <Brain className="w-4 h-4" />
            Fonksiyonel Gereksinimler
          </span>
          <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            Temel <span className="text-primary">Özellikler</span>
          </h1>
          <div className="decorative-line mb-6" />
          <p className="text-lg text-muted-foreground max-w-3xl">
            BookMate'in tüm fonksiyonel gereksinimlerini ve özelliklerini detaylı olarak inceleyin. 
            Her özellik, kullanıcı deneyimini optimize etmek için dikkatle tasarlanmıştır.
          </p>
        </motion.div>
      </section>

      {/* Feature Categories */}
      <section className="container pb-16 lg:pb-24">
        <Tabs defaultValue="auth" className="w-full">
          <TabsList className="flex flex-wrap h-auto gap-2 bg-transparent mb-8">
            {featureCategories.map((category) => {
              const Icon = category.icon;
              return (
                <TabsTrigger
                  key={category.id}
                  value={category.id}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:border-primary"
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{category.title}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>

          {featureCategories.map((category) => (
            <TabsContent key={category.id} value={category.id}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <category.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-serif text-2xl font-bold">{category.title}</h2>
                    <p className="text-muted-foreground text-sm">
                      {category.features.length} özellik
                    </p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {category.features.map((feature, index) => (
                    <motion.div
                      key={feature.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.1 }}
                    >
                      <Card className="h-full card-hover">
                        <CardHeader>
                          <CardTitle className="font-serif text-xl">{feature.title}</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-muted-foreground mb-4">{feature.description}</p>
                          <ul className="space-y-2">
                            {feature.details.map((detail, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm">
                                <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                                <span>{detail}</span>
                              </li>
                            ))}
                          </ul>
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

      {/* Additional Features Grid */}
      <section className="bg-secondary/30 py-16 lg:py-24">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-serif text-3xl font-bold mb-4">
              Ek <span className="text-primary">Özellikler</span>
            </h2>
            <div className="decorative-line mx-auto" />
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Users, title: "Üyelik Sistemi", desc: "3 katmanlı üyelik modeli" },
              { icon: Award, title: "Gamification", desc: "Puan ve rozet sistemi" },
              { icon: CreditCard, title: "Ödeme", desc: "PayTR entegrasyonu" },
              { icon: Bell, title: "Bildirimler", desc: "Push notification desteği" }
            ].map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <Card className="text-center card-hover">
                    <CardContent className="pt-6">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                        <Icon className="w-6 h-6 text-primary" />
                      </div>
                      <h3 className="font-serif font-bold mb-1">{item.title}</h3>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </Layout>
  );
}
