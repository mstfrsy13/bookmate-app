import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft,
  Bell,
  Shield,
  CreditCard,
  LogOut,
  Crown,
  Star,
  Check,
  Loader2
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Settings() {
  const { user, loading: authLoading, logout } = useAuth();
  const [, setLocation] = useLocation();
  
  // Toggle matching will be handled via updateProfile
  const updateProfileMutation = trpc.user.updateProfile.useMutation({
    onSuccess: () => {
      toast.success("Ayar güncellendi!");
    },
    onError: (error: { message: string }) => {
      toast.error(error.message);
    }
  });

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    setLocation("/login");
    return null;
  }

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  const membershipPlans = [
    {
      id: "kitap_kurdu",
      name: "Kitap Kurdu",
      price: "Ücretsiz",
      matches: 2,
      features: ["Temel özellikler", "2 eşleşme/ay", "Kitap ekleme"],
      current: user.membershipTier === "kitap_kurdu"
    },
    {
      id: "edebiyatci",
      name: "Edebiyatçı",
      price: "100 ₺",
      matches: 4,
      features: ["Tüm temel özellikler", "4 eşleşme/ay", "Beğenenleri görme"],
      current: user.membershipTier === "edebiyatci",
      popular: true
    },
    {
      id: "filozof",
      name: "Filozof",
      price: "200 ₺",
      matches: 8,
      features: ["Tüm özellikler", "8 eşleşme/ay", "Öncelikli destek"],
      current: user.membershipTier === "filozof"
    }
  ];

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container flex items-center justify-between h-16">
          <Link href="/app">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Geri
            </Button>
          </Link>
          <h1 className="font-serif text-xl font-bold">Ayarlar</h1>
          <div className="w-16" />
        </div>
      </header>

      <main className="container py-6 max-w-2xl mx-auto space-y-6">
        {/* Matching Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Eşleşme Ayarları
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Eşleşmeye Açık</p>
                <p className="text-sm text-muted-foreground">
                  Diğer kullanıcılar sizi keşfedebilir
                </p>
              </div>
              <Switch 
                checked={user.matchingEnabled}
                onCheckedChange={(checked) => updateProfileMutation.mutate({ matchingEnabled: checked })}
                disabled={updateProfileMutation.isPending}
              />
            </div>
          </CardContent>
        </Card>

        {/* Membership Plans */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Crown className="w-5 h-5 text-yellow-500" />
              Üyelik Planları
            </CardTitle>
            <CardDescription>
              Daha fazla eşleşme hakkı için üyeliğinizi yükseltin
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {membershipPlans.map((plan) => (
                <div 
                  key={plan.id}
                  className={`relative p-4 rounded-xl border-2 transition-colors ${
                    plan.current 
                      ? "border-primary bg-primary/5" 
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  {plan.popular && (
                    <Badge className="absolute -top-2 right-4 bg-primary">
                      Popüler
                    </Badge>
                  )}
                  
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="font-serif font-bold text-lg">{plan.name}</h3>
                      <p className="text-2xl font-bold text-primary">{plan.price}</p>
                    </div>
                    {plan.current && (
                      <Badge variant="secondary" className="gap-1">
                        <Check className="w-3 h-3" />
                        Mevcut
                      </Badge>
                    )}
                  </div>
                  
                  <ul className="space-y-2 mb-4">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <Check className="w-4 h-4 text-primary" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  
                  {!plan.current && plan.id !== "kitap_kurdu" && (
                    <Button className="w-full">
                      Yükselt
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Wallet */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Cüzdan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-secondary/50 rounded-xl">
              <div>
                <p className="text-sm text-muted-foreground">Bakiye</p>
                <p className="text-2xl font-bold">{user.walletBalance} ₺</p>
              </div>
              <Button>Yükle</Button>
            </div>
            <div className="flex justify-between items-center p-4 bg-secondary/50 rounded-xl">
              <div>
                <p className="text-sm text-muted-foreground">Depozito</p>
                <p className="text-2xl font-bold">{user.depositBalance} ₺</p>
              </div>
              <Button variant="outline">Detay</Button>
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Bildirimler
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Eşleşme Bildirimleri</p>
                <p className="text-sm text-muted-foreground">
                  Yeni eşleşmelerde bildirim al
                </p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Mesaj Bildirimleri</p>
                <p className="text-sm text-muted-foreground">
                  Yeni mesajlarda bildirim al
                </p>
              </div>
              <Switch defaultChecked />
            </div>
          </CardContent>
        </Card>

        {/* Logout */}
        <Button 
          variant="destructive" 
          className="w-full gap-2"
          onClick={handleLogout}
        >
          <LogOut className="w-4 h-4" />
          Çıkış Yap
        </Button>
      </main>
    </div>
  );
}
