/**
 * Home Page - BookMate PRD Overview
 * 
 * Design: Editorial Book Magazine Style
 * - Hero section with vintage book imagery
 * - Project summary with key metrics
 * - Feature highlights in magazine-style cards
 */

import Layout from "@/components/Layout";
import { motion } from "framer-motion";
import { 
  BookOpen, 
  Heart, 
  Users, 
  Sparkles, 
  Shield, 
  MapPin,
  ArrowRight,
  CheckCircle2
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const highlights = [
  {
    icon: Sparkles,
    title: "Yapay Zeka Destekli",
    description: "Kitap kapağından otomatik bilgi çıkarma ve okuma doğrulama quizleri"
  },
  {
    icon: Heart,
    title: "Akıllı Eşleşme",
    description: "Okunan kitaplara göre %30 uyum, 5 yaş farkı ve 20 km mesafe kriterleri"
  },
  {
    icon: Users,
    title: "Kitap Ekonomisi",
    description: "Hediye, ödünç, kiralama ve satış işlemleri ile topluluk ekonomisi"
  },
  {
    icon: Shield,
    title: "Güvenli Etkileşim",
    description: "SMS doğrulama, depozito sistemi ve güvenli buluşma noktaları"
  },
  {
    icon: MapPin,
    title: "Kafe Partnerlikleri",
    description: "Anlaşmalı kafeler ile güvenli kitap teslimat noktaları"
  },
  {
    icon: BookOpen,
    title: "Gamification",
    description: "Puan sistemi, rozetler ve okuma doğrulama ile kullanıcı motivasyonu"
  }
];

const stats = [
  { value: "3", label: "Üyelik Seviyesi" },
  { value: "%30", label: "Min. Kitap Uyumu" },
  { value: "20 km", label: "Max. Mesafe" },
  { value: "%10", label: "Komisyon Oranı" }
];

export default function Home() {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img 
            src="/images/hero-books.png" 
            alt="Vintage books" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/95 to-background/70" />
        </div>
        
        <div className="container relative z-10 py-16 lg:py-24">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                <BookOpen className="w-4 h-4" />
                Ürün Gereksinim Belgesi v1.0
              </span>
              
              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
                Book<span className="text-primary">Mate</span>
              </h1>
              
              <p className="text-xl md:text-2xl text-muted-foreground mb-4 font-serif italic">
                "Kitaplar aracılığıyla anlamlı bağlar kurun"
              </p>
              
              <p className="text-lg text-foreground/80 mb-8 leading-relaxed">
                BookMate, kitap severleri bir araya getiren, okuma alışkanlıkları ve kitap zevkleri 
                üzerinden sosyal ve romantik bağlar kurmalarını sağlayan, yapay zeka destekli bir 
                mobil platformdur.
              </p>
              
              <div className="flex flex-wrap gap-4">
                <Link href="/features">
                  <Button size="lg" className="gap-2">
                    Özellikleri Keşfet
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/tech-stack">
                  <Button size="lg" variant="outline" className="gap-2 bg-background/50 backdrop-blur-sm">
                    Teknik Detaylar
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-y border-border bg-secondary/30">
        <div className="container py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="text-center"
              >
                <p className="font-serif text-3xl md:text-4xl font-bold text-primary">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Project Summary */}
      <section className="container py-16 lg:py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-6">
              Proje <span className="text-primary">Hedefleri</span>
            </h2>
            <div className="decorative-line mb-6" />
            
            <div className="space-y-4">
              {[
                "Kitap okuma ortak paydasında insanları bir araya getirerek anlamlı sosyal ve romantik ilişkiler kurmalarını sağlamak",
                "Kullanıcıların sahip oldukları kitaplar üzerinden pasif gelir elde etmelerine veya kütüphanelerini maliyetsiz genişletmelerine olanak tanımak",
                "Yapay zeka destekli quizler ve puanlama sistemi ile kullanıcıları daha fazla okumaya teşvik etmek",
                "SMS doğrulaması, depozito sistemi ve güvenli buluşma noktaları ile güvenliği en üst düzeye çıkarmak"
              ].map((goal, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="flex gap-3"
                >
                  <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <p className="text-foreground/80">{goal}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="aspect-square rounded-2xl overflow-hidden shadow-2xl">
              <img 
                src="/images/feature-match.png" 
                alt="BookMate eşleşme" 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 bg-card p-4 rounded-xl shadow-lg border border-border">
              <p className="font-serif text-2xl font-bold text-primary">18-40</p>
              <p className="text-sm text-muted-foreground">Yaş Aralığı</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="bg-secondary/30 py-16 lg:py-24">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
              Temel <span className="text-primary">Özellikler</span>
            </h2>
            <div className="decorative-line mx-auto mb-4" />
            <p className="text-muted-foreground max-w-2xl mx-auto">
              BookMate, kitap severlere benzersiz bir deneyim sunmak için tasarlanmış 
              kapsamlı özellikler içerir.
            </p>
          </motion.div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {highlights.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <Card className="h-full card-hover border-border/50 bg-card/80 backdrop-blur-sm">
                    <CardContent className="p-6">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                        <Icon className="w-6 h-6 text-primary" />
                      </div>
                      <h3 className="font-serif text-xl font-bold mb-2">{item.title}</h3>
                      <p className="text-muted-foreground">{item.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-10"
          >
            <Link href="/features">
              <Button variant="outline" size="lg" className="gap-2">
                Tüm Özellikleri Gör
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Membership Tiers */}
      <section className="container py-16 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
            Üyelik <span className="text-primary">Seviyeleri</span>
          </h2>
          <div className="decorative-line mx-auto mb-4" />
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Kitap temalı üyelik isimleriyle kullanıcılara farklı seviyeler sunuyoruz.
          </p>
        </motion.div>
        
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {[
            { 
              name: "Kitap Kurdu", 
              price: "Ücretsiz", 
              matches: "2 / Ay",
              features: ["Temel özellikler", "Kitap ekleme", "Sohbet"],
              popular: false
            },
            { 
              name: "Edebiyatçı", 
              price: "100 ₺", 
              matches: "4 / Ay",
              features: ["Tüm temel özellikler", "Gelişmiş filtreler", "Beğenenleri görme"],
              popular: true
            },
            { 
              name: "Filozof", 
              price: "200 ₺", 
              matches: "8 / Ay",
              features: ["Tüm özellikler", "Sınırsız geri alma", "Haftalık Super Like"],
              popular: false
            }
          ].map((tier, index) => (
            <motion.div
              key={tier.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Card className={`h-full relative overflow-hidden ${tier.popular ? 'border-primary shadow-lg' : 'border-border/50'}`}>
                {tier.popular && (
                  <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs px-3 py-1 rounded-bl-lg font-medium">
                    Popüler
                  </div>
                )}
                <CardContent className="p-6">
                  <h3 className="font-serif text-2xl font-bold mb-2">{tier.name}</h3>
                  <p className="text-3xl font-bold text-primary mb-1">{tier.price}</p>
                  <p className="text-sm text-muted-foreground mb-4">/ aylık</p>
                  <div className="py-4 border-y border-border mb-4">
                    <p className="text-sm text-muted-foreground">Eşleşme Hakkı</p>
                    <p className="text-xl font-bold">{tier.matches}</p>
                  </div>
                  <ul className="space-y-2">
                    {tier.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-primary" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="/images/feature-community.png" 
            alt="BookMate community" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-primary/95 to-primary/80" />
        </div>
        
        <div className="container relative z-10 py-16 lg:py-24 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              PRD Dokümanlarını Keşfedin
            </h2>
            <p className="text-primary-foreground/80 max-w-2xl mx-auto mb-8">
              Teknik detaylar, veritabanı şeması, API endpoint'leri ve kullanıcı akışları 
              hakkında detaylı bilgi için diğer bölümleri inceleyin.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/tech-stack">
                <Button size="lg" variant="secondary" className="gap-2">
                  Teknik Yığın
                </Button>
              </Link>
              <Link href="/database">
                <Button size="lg" variant="outline" className="gap-2 bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
                  Veritabanı Şeması
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="container">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Heart className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-serif font-bold">BookMate PRD</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Sürüm 1.0 • 09 Ocak 2026 • Manus AI tarafından hazırlandı
            </p>
          </div>
        </div>
      </footer>
    </Layout>
  );
}
