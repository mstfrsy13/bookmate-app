import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  BookOpen, 
  Heart, 
  MessageCircle, 
  User, 
  Compass,
  Library,
  Plus,
  Settings,
  LogOut,
  Star,
  TrendingUp
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function Dashboard() {
  const { user, loading, logout } = useAuth();
  const [, setLocation] = useLocation();
  
  const { data: matches } = trpc.discovery.getMatches.useQuery(undefined, {
    enabled: !!user
  });
  
  const { data: books } = trpc.book.list.useQuery(undefined, {
    enabled: !!user
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Yükleniyor...</div>
      </div>
    );
  }

  if (!user) {
    setLocation("/login");
    return null;
  }

  const menuItems = [
    { icon: Compass, label: "Keşfet", href: "/app/discover", color: "text-pink-500" },
    { icon: Heart, label: "Eşleşmeler", href: "/app/matches", color: "text-red-500", badge: matches?.length },
    { icon: Library, label: "Kitaplığım", href: "/app/library", color: "text-blue-500", badge: books?.length },
    { icon: Plus, label: "Kitap Ekle", href: "/app/add-book", color: "text-green-500" },
    { icon: User, label: "Profil", href: "/app/profile", color: "text-purple-500" },
    { icon: Settings, label: "Ayarlar", href: "/app/settings", color: "text-gray-500" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container flex items-center justify-between h-16">
          <Link href="/app">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Heart className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-serif text-xl font-bold">BookMate</span>
            </div>
          </Link>
          
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:block">
              Merhaba, {user.name || "Kullanıcı"}
            </span>
            <Button variant="ghost" size="icon" onClick={() => logout()}>
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container py-6">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="font-serif text-3xl font-bold mb-2">
            Hoş Geldin, {user.name || "Kitap Sever"}! 📚
          </h1>
          <p className="text-muted-foreground">
            Bugün yeni kitap severlerle tanışmaya hazır mısın?
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{books?.length || 0}</p>
                  <p className="text-xs text-muted-foreground">Kitap</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center">
                  <Heart className="w-5 h-5 text-red-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{matches?.length || 0}</p>
                  <p className="text-xs text-muted-foreground">Eşleşme</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                  <Star className="w-5 h-5 text-yellow-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{user.trustPoints || 0}</p>
                  <p className="text-xs text-muted-foreground">Puan</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{user.matchesLeft || 0}</p>
                  <p className="text-xs text-muted-foreground">Kalan Hak</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href}>
                <Card className="h-full card-hover cursor-pointer">
                  <CardContent className="p-6 flex flex-col items-center text-center">
                    <div className={`w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-3 ${item.color}`}>
                      <Icon className="w-7 h-7" />
                    </div>
                    <h3 className="font-medium">{item.label}</h3>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="mt-1 px-2 py-0.5 bg-primary text-primary-foreground text-xs rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        {/* Recent Matches */}
        {matches && matches.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="font-serif text-xl">Son Eşleşmeler</CardTitle>
              <CardDescription>Yeni bağlantılarınız</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 overflow-x-auto pb-2">
                {matches.slice(0, 5).map((match) => (
                  <Link key={match.matchId} href={`/app/chat/${match.matchId}`}>
                    <div className="flex flex-col items-center min-w-[80px] cursor-pointer">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-2">
                        <User className="w-8 h-8 text-primary/50" />
                      </div>
                      <span className="text-sm font-medium truncate max-w-[80px]">
                        {match.otherUser?.name || "Kullanıcı"}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        %{match.commonBooksPercentage} uyum
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Membership Info */}
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-xl">Üyelik Durumu</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium capitalize">
                  {user.membershipTier === "kitap_kurdu" && "Kitap Kurdu"}
                  {user.membershipTier === "edebiyatci" && "Edebiyatçı"}
                  {user.membershipTier === "filozof" && "Filozof"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {user.matchesLeft} eşleşme hakkınız kaldı
                </p>
              </div>
              {user.membershipTier === "kitap_kurdu" && (
                <Link href="/app/settings">
                  <Button variant="outline" size="sm">
                    Yükselt
                  </Button>
                </Link>
              )}
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Bottom Navigation (Mobile) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-background border-t border-border md:hidden">
        <div className="flex justify-around py-2">
          <Link href="/app/discover">
            <Button variant="ghost" size="sm" className="flex-col h-auto py-2">
              <Compass className="w-5 h-5 mb-1" />
              <span className="text-xs">Keşfet</span>
            </Button>
          </Link>
          <Link href="/app/matches">
            <Button variant="ghost" size="sm" className="flex-col h-auto py-2">
              <Heart className="w-5 h-5 mb-1" />
              <span className="text-xs">Eşleşmeler</span>
            </Button>
          </Link>
          <Link href="/app/library">
            <Button variant="ghost" size="sm" className="flex-col h-auto py-2">
              <Library className="w-5 h-5 mb-1" />
              <span className="text-xs">Kitaplık</span>
            </Button>
          </Link>
          <Link href="/app/profile">
            <Button variant="ghost" size="sm" className="flex-col h-auto py-2">
              <User className="w-5 h-5 mb-1" />
              <span className="text-xs">Profil</span>
            </Button>
          </Link>
        </div>
      </nav>
    </div>
  );
}
