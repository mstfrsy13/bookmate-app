import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { 
  BookOpen, 
  Heart, 
  Users, 
  Sparkles, 
  Shield, 
  MapPin,
  ArrowRight,
  CheckCircle2,
  Star
} from "lucide-react";
import { Link } from "wouter";

const features = [
  {
    icon: Sparkles,
    title: "Yapay Zeka Destekli",
    description: "Kitap kapağından otomatik bilgi çıkarma ve kişiselleştirilmiş öneriler"
  },
  {
    icon: Heart,
    title: "Akıllı Eşleşme",
    description: "Okuduğunuz kitaplara göre size en uygun kişilerle tanışın"
  },
  {
    icon: Users,
    title: "Kitap Topluluğu",
    description: "Hediye, ödünç, kiralama ve satış ile kitap ekonomisine katılın"
  },
  {
    icon: Shield,
    title: "Güvenli Platform",
    description: "SMS doğrulama ve güvenli buluşma noktaları"
  }
];

const membershipTiers = [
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
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container flex items-center justify-between h-16">
          <Link href="/">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Heart className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-serif text-xl font-bold">BookMate</span>
            </div>
          </Link>
          
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/prd" className="text-muted-foreground hover:text-foreground transition-colors">
              PRD Dokümanı
            </Link>
            <Link href="/login">
              <Button variant="ghost">Giriş Yap</Button>
            </Link>
            <Link href="/register">
              <Button>Kayıt Ol</Button>
            </Link>
          </nav>
          
          <div className="md:hidden flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm">Giriş</Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Kayıt</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-24 pb-16 md:pt-32 md:pb-24">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                <BookOpen className="w-4 h-4" />
                Kitap Severler İçin
              </span>
              
              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
                Kitaplar Aracılığıyla <span className="text-primary">Anlamlı Bağlar</span> Kurun
              </h1>
              
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                BookMate, kitap zevklerinize göre size en uygun kişilerle tanışmanızı sağlayan 
                yapay zeka destekli bir platformdur. Okuduğunuz kitaplar üzerinden sosyal ve 
                romantik bağlar kurun.
              </p>
              
              <div className="flex flex-wrap gap-4">
                <Link href="/register">
                  <Button size="lg" className="gap-2">
                    Hemen Başla
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/prd">
                  <Button size="lg" variant="outline" className="gap-2">
                    Nasıl Çalışır?
                  </Button>
                </Link>
              </div>
              
              <div className="flex items-center gap-6 mt-8 pt-8 border-t border-border">
                <div className="text-center">
                  <p className="font-serif text-2xl font-bold text-primary">%30</p>
                  <p className="text-sm text-muted-foreground">Min. Kitap Uyumu</p>
                </div>
                <div className="text-center">
                  <p className="font-serif text-2xl font-bold text-primary">20 km</p>
                  <p className="text-sm text-muted-foreground">Max. Mesafe</p>
                </div>
                <div className="text-center">
                  <p className="font-serif text-2xl font-bold text-primary">5 yıl</p>
                  <p className="text-sm text-muted-foreground">Max. Yaş Farkı</p>
                </div>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              {/* Phone mockup */}
              <div className="relative mx-auto w-[280px]">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-[3rem] blur-3xl" />
                <div className="relative bg-card rounded-[2.5rem] border-8 border-foreground/10 shadow-2xl overflow-hidden">
                  <div className="aspect-[9/19] bg-gradient-to-b from-primary/5 to-accent/5 p-4">
                    {/* Mock profile card */}
                    <div className="bg-card rounded-2xl shadow-lg overflow-hidden h-full">
                      <div className="h-2/3 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                        <BookOpen className="w-20 h-20 text-primary/40" />
                      </div>
                      <div className="p-4">
                        <h3 className="font-serif text-lg font-bold">Elif, 28</h3>
                        <p className="text-sm text-muted-foreground">%45 Kitap Uyumu</p>
                        <div className="flex gap-1 mt-2">
                          {[1,2,3].map(i => (
                            <span key={i} className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
                              Roman
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-secondary/30">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
              Neden <span className="text-primary">BookMate</span>?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Kitap severlere özel tasarlanmış benzersiz özellikler
            </p>
          </motion.div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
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
                      <h3 className="font-serif text-xl font-bold mb-2">{feature.title}</h3>
                      <p className="text-muted-foreground text-sm">{feature.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
              Nasıl <span className="text-primary">Çalışır</span>?
            </h2>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { step: "1", title: "Kitaplarınızı Ekleyin", desc: "Kapak fotoğrafı çekerek AI ile otomatik bilgi çıkarın" },
              { step: "2", title: "Eşleşmeleri Keşfedin", desc: "Kitap zevklerinize uygun kişileri görün ve beğenin" },
              { step: "3", title: "Bağlantı Kurun", desc: "Karşılıklı beğeni ile eşleşin ve sohbet edin" }
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground font-serif text-2xl font-bold flex items-center justify-center mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="font-serif text-xl font-bold mb-2">{item.title}</h3>
                <p className="text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Membership Tiers */}
      <section className="py-16 bg-secondary/30">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
              Üyelik <span className="text-primary">Seviyeleri</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              İhtiyacınıza uygun planı seçin
            </p>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {membershipTiers.map((tier, index) => (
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
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-gradient-to-r from-primary to-primary/80 rounded-3xl p-8 md:p-12 text-center"
          >
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              Kitap Yolculuğunuza Başlayın
            </h2>
            <p className="text-primary-foreground/80 max-w-2xl mx-auto mb-8">
              Binlerce kitap sever sizi bekliyor. Hemen ücretsiz hesap oluşturun ve 
              kitaplar aracılığıyla anlamlı bağlar kurmaya başlayın.
            </p>
            <Link href="/register">
              <Button size="lg" variant="secondary" className="gap-2">
                Ücretsiz Başla
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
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
              <span className="font-serif font-bold">BookMate</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <Link href="/prd" className="hover:text-foreground transition-colors">PRD Dokümanı</Link>
              <span>© 2026 BookMate</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
