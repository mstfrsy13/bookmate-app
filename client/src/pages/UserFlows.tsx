/**
 * User Flows Page - User Journey Documentation
 * 
 * Design: Editorial style with flow diagrams and step descriptions
 */

import Layout from "@/components/Layout";
import { motion } from "framer-motion";
import { 
  GitBranch, 
  UserPlus, 
  BookPlus, 
  Heart, 
  ClipboardCheck, 
  ShoppingBag,
  Shield,
  ArrowRight
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const userFlows = [
  {
    id: "registration",
    title: "Kayıt Akışı",
    icon: UserPlus,
    description: "Yeni kullanıcı kayıt süreci",
    steps: [
      { step: 1, title: "Telefon Numarası Girişi", desc: "Kullanıcı telefon numarasını girer" },
      { step: 2, title: "OTP Gönderimi", desc: "Netgsm API ile 4 haneli kod gönderilir" },
      { step: 3, title: "Kod Doğrulama", desc: "Kullanıcı SMS'teki kodu girer" },
      { step: 4, title: "Profil Oluşturma", desc: "Ad, doğum tarihi, cinsiyet bilgileri alınır" },
      { step: 5, title: "Fotoğraf Yükleme", desc: "Profil fotoğrafı yüklenir" },
      { step: 6, title: "Konum İzni", desc: "GPS konumu alınır" },
      { step: 7, title: "Tamamlandı", desc: "Ana sayfaya yönlendirilir" }
    ]
  },
  {
    id: "book-add",
    title: "Kitap Ekleme",
    icon: BookPlus,
    description: "AI destekli kitap ekleme süreci",
    steps: [
      { step: 1, title: "Fotoğraf Çekme", desc: "Kitap kapağı fotoğraflanır" },
      { step: 2, title: "AI Analizi", desc: "Gemini Vision kapağı analiz eder" },
      { step: 3, title: "Bilgi Çıkarma", desc: "Başlık, yazar, açıklama oluşturulur" },
      { step: 4, title: "Yorum Oluşturma", desc: "AI 500 kelimelik yorum yazar" },
      { step: 5, title: "Onay", desc: "Kullanıcı bilgileri onaylar/düzenler" },
      { step: 6, title: "Durum Seçimi", desc: "Özel, hediye, ödünç, kiralık, satılık" },
      { step: 7, title: "Kayıt", desc: "Kitap kütüphaneye eklenir" }
    ]
  },
  {
    id: "matching",
    title: "Eşleşme Akışı",
    icon: Heart,
    description: "Kullanıcı eşleşme süreci",
    steps: [
      { step: 1, title: "Kart Görüntüleme", desc: "Uygun profiller gösterilir" },
      { step: 2, title: "Kriterlerin Kontrolü", desc: "%30 kitap, 5 yaş, 20 km, karşı cins" },
      { step: 3, title: "Beğeni/Geçme", desc: "Sağa veya sola kaydırma" },
      { step: 4, title: "Eşleşme Kontrolü", desc: "Karşılıklı beğeni kontrolü" },
      { step: 5, title: "Match!", desc: "Eşleşme bildirimi gösterilir" },
      { step: 6, title: "Sohbet Başlatma", desc: "Mesajlaşma aktif olur" }
    ]
  },
  {
    id: "quiz",
    title: "Quiz Akışı",
    icon: ClipboardCheck,
    description: "Okuma doğrulama quiz süreci",
    steps: [
      { step: 1, title: "Quiz Başlatma", desc: "Kitap detayından quiz'e tıklanır" },
      { step: 2, title: "Soru Oluşturma", desc: "AI 5 çoktan seçmeli soru üretir" },
      { step: 3, title: "Cevaplama", desc: "Kullanıcı soruları cevaplar" },
      { step: 4, title: "Değerlendirme", desc: "Cevaplar kontrol edilir" },
      { step: 5, title: "Sonuç", desc: "3/5 ve üzeri başarılı" },
      { step: 6, title: "Puan Kazanma", desc: "Başarılı: +50 Güven Puanı" },
      { step: 7, title: "Tekrar Hakkı", desc: "Başarısız: 3 gün bekleme" }
    ]
  },
  {
    id: "transaction",
    title: "İşlem Akışı",
    icon: ShoppingBag,
    description: "Kitap alım/satım/kiralama süreci",
    steps: [
      { step: 1, title: "İlan Görüntüleme", desc: "Kitap detayları incelenir" },
      { step: 2, title: "Talep Gönderme", desc: "Alıcı talep oluşturur" },
      { step: 3, title: "Depozito Kontrolü", desc: "Min. 500 TL veya kitap fiyatı" },
      { step: 4, title: "Kafe Seçimi", desc: "Buluşma noktası belirlenir" },
      { step: 5, title: "Onay Bekleme", desc: "Satıcı talebi onaylar" },
      { step: 6, title: "Buluşma", desc: "Kafede buluşma gerçekleşir" },
      { step: 7, title: "Teslimat Kodu", desc: "Alıcı 6 haneli kod talep eder" },
      { step: 8, title: "Kod Onayı", desc: "Satıcı kodu sisteme girer" },
      { step: 9, title: "Tamamlandı", desc: "İşlem sonuçlandırılır" }
    ]
  },
  {
    id: "moderation",
    title: "Moderasyon Akışı",
    icon: Shield,
    description: "Şikayet ve yaptırım süreci",
    steps: [
      { step: 1, title: "Şikayet Oluşturma", desc: "Kullanıcı şikayet gönderir" },
      { step: 2, title: "AI Ön Analizi", desc: "İçerik otomatik analiz edilir" },
      { step: 3, title: "Admin İncelemesi", desc: "Moderatör şikayeti inceler" },
      { step: 4, title: "Karar", desc: "Geçerli/geçersiz belirlenir" },
      { step: 5, title: "1. İhlal", desc: "1 hafta askıya alma" },
      { step: 6, title: "2. İhlal", desc: "1 ay askıya alma" },
      { step: 7, title: "3. İhlal", desc: "Kalıcı hesap silme" }
    ]
  }
];

export default function UserFlows() {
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
            <GitBranch className="w-4 h-4" />
            Kullanıcı Deneyimi
          </span>
          <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            Kullanıcı <span className="text-primary">Akışları</span>
          </h1>
          <div className="decorative-line mb-6" />
          <p className="text-lg text-muted-foreground max-w-3xl">
            BookMate'in temel kullanıcı yolculuklarını ve iş akışlarını adım adım inceleyin. 
            Her akış, kullanıcı deneyimini optimize etmek için tasarlanmıştır.
          </p>
        </motion.div>
      </section>

      {/* User Flows */}
      <section className="container pb-16 lg:pb-24">
        <Tabs defaultValue="registration" className="w-full">
          <TabsList className="flex flex-wrap h-auto gap-2 bg-transparent mb-8">
            {userFlows.map((flow) => {
              const Icon = flow.icon;
              return (
                <TabsTrigger
                  key={flow.id}
                  value={flow.id}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:border-primary"
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{flow.title}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>

          {userFlows.map((flow) => (
            <TabsContent key={flow.id} value={flow.id}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                        <flow.icon className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="font-serif text-2xl">{flow.title}</CardTitle>
                        <p className="text-muted-foreground">{flow.description}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {/* Flow Steps */}
                    <div className="relative">
                      {flow.steps.map((step, index) => (
                        <motion.div
                          key={step.step}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.4, delay: index * 0.1 }}
                          className="flex gap-4 mb-6 last:mb-0"
                        >
                          {/* Step Number */}
                          <div className="relative flex flex-col items-center">
                            <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm z-10">
                              {step.step}
                            </div>
                            {index < flow.steps.length - 1 && (
                              <div className="w-0.5 h-full bg-border absolute top-10 left-1/2 -translate-x-1/2" />
                            )}
                          </div>
                          
                          {/* Step Content */}
                          <div className="flex-1 pb-6">
                            <div className="bg-secondary/50 rounded-lg p-4">
                              <h4 className="font-semibold mb-1">{step.title}</h4>
                              <p className="text-sm text-muted-foreground">{step.desc}</p>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>
          ))}
        </Tabs>
      </section>

      {/* Key Decisions */}
      <section className="bg-secondary/30 py-16 lg:py-24">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-serif text-3xl font-bold mb-4">
              Kritik <span className="text-primary">Kararlar</span>
            </h2>
            <div className="decorative-line mx-auto mb-4" />
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Kullanıcı akışlarında alınan önemli tasarım kararları
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {[
              {
                title: "Neden SMS Doğrulama?",
                desc: "E-posta yerine SMS, sahte hesap oluşturmayı zorlaştırır ve Türkiye'deki kullanıcı alışkanlıklarına uygundur."
              },
              {
                title: "Neden %30 Kitap Uyumu?",
                desc: "Çok düşük oran anlamsız eşleşmelere, çok yüksek oran ise eşleşme azlığına neden olur. %30 optimal denge sağlar."
              },
              {
                title: "Neden 5 Soru Quiz?",
                desc: "3 soru yetersiz doğrulama sağlar, 10 soru kullanıcıyı yorar. 5 soru ideal denge noktasıdır."
              },
              {
                title: "Neden Depozito Sistemi?",
                desc: "Kitap iadesi garantisi için finansal güvence gereklidir. 500 TL minimum, kitap değerini korur."
              },
              {
                title: "Neden Kafe Buluşma Noktaları?",
                desc: "Güvenli, kamuya açık alanlar hem kitap teslimi hem de ilk buluşmalar için ideal ortam sağlar."
              },
              {
                title: "Neden Mesajlar Silinmez?",
                desc: "Şikayet durumunda kanıt olarak kullanılır. Kullanıcı deneyimi için silindi gibi gösterilir."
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
                  <CardContent className="pt-6">
                    <h3 className="font-serif font-bold mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* User Stories Summary */}
      <section className="container py-16 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="font-serif text-2xl font-bold mb-6">
            Kullanıcı <span className="text-primary">Hikayeleri</span>
          </h2>
          
          <div className="grid gap-4">
            {[
              "Bir kullanıcı olarak, telefon numaram ile hızlıca kayıt olabilmek istiyorum.",
              "Bir kullanıcı olarak, kitap kapağı fotoğrafı çekerek kitabı otomatik ekleyebilmek istiyorum.",
              "Bir kullanıcı olarak, benimle ortak kitap zevkine sahip kişileri keşfetmek istiyorum.",
              "Bir kullanıcı olarak, okuduğum kitabı quiz ile doğrulayarak güvenilirliğimi artırmak istiyorum.",
              "Bir kullanıcı olarak, kitaplarımı güvenli bir şekilde satmak veya kiralamak istiyorum.",
              "Bir kullanıcı olarak, eşleştiğim kişilerle güvenli bir ortamda mesajlaşmak istiyorum."
            ].map((story, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="flex items-start gap-3 p-4 bg-secondary/30 rounded-lg"
              >
                <ArrowRight className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <p className="text-foreground/80">{story}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>
    </Layout>
  );
}
