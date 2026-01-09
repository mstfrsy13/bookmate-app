import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Heart, 
  MessageCircle, 
  ArrowLeft,
  BookOpen,
  User,
  Loader2
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function Matches() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  
  const { data: matches, isLoading } = trpc.discovery.getMatches.useQuery(undefined, {
    enabled: !!user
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
          <h1 className="font-serif text-xl font-bold">Eşleşmeler</h1>
          <div className="w-16" />
        </div>
      </header>

      <main className="container py-6">
        {isLoading ? (
          <div className="flex flex-col items-center gap-4 py-12">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
            <p className="text-muted-foreground">Eşleşmeler yükleniyor...</p>
          </div>
        ) : !matches || matches.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Heart className="w-10 h-10 text-primary" />
              </div>
              <h2 className="font-serif text-xl font-bold mb-2">Henüz eşleşme yok</h2>
              <p className="text-muted-foreground mb-4">
                Keşfet bölümünden profilleri beğenerek eşleşme şansınızı yakalayın!
              </p>
              <Link href="/app/discover">
                <Button>Keşfetmeye Başla</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground mb-4">
              {matches.length} eşleşmeniz var
            </p>
            
            {matches.map((match) => (
              <Link key={match.matchId} href={`/app/chat/${match.matchId}`}>
                <Card className="card-hover cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      {/* Profile Photo */}
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {match.otherUser?.profilePhotoUrl ? (
                          <img 
                            src={match.otherUser.profilePhotoUrl} 
                            alt={match.otherUser.name || "Profil"} 
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User className="w-8 h-8 text-primary/50" />
                        )}
                      </div>
                      
                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-serif text-lg font-bold truncate">
                          {match.otherUser?.name || "Anonim"}
                        </h3>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Heart className="w-3 h-3 text-red-500" />
                            %{match.commonBooksPercentage} uyum
                          </span>
                          <span className="flex items-center gap-1">
                            <BookOpen className="w-3 h-3" />
                            {match.commonBooksCount} ortak kitap
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(match.createdAt).toLocaleDateString("tr-TR", {
                            day: "numeric",
                            month: "long"
                          })} tarihinde eşleştiniz
                        </p>
                      </div>
                      
                      {/* Action */}
                      <Button variant="ghost" size="icon" className="flex-shrink-0">
                        <MessageCircle className="w-5 h-5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
