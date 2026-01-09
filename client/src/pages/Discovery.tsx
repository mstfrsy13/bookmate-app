import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Heart, 
  X, 
  BookOpen, 
  ArrowLeft,
  MapPin,
  Star,
  RefreshCw,
  Loader2
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { motion, AnimatePresence, PanInfo } from "framer-motion";

export default function Discovery() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<"left" | "right" | null>(null);
  
  const { data: candidates, isLoading, refetch } = trpc.discovery.getPotentialMatches.useQuery(undefined, {
    enabled: !!user
  });
  
  const swipeMutation = trpc.discovery.swipe.useMutation({
    onSuccess: (data) => {
      if (data.isMatch) {
        toast.success("🎉 Eşleşme! Artık sohbet edebilirsiniz.", {
          action: {
            label: "Mesaj Gönder",
            onClick: () => setLocation("/app/matches")
          }
        });
      }
      setCurrentIndex(prev => prev + 1);
      setDirection(null);
    },
    onError: (error) => {
      toast.error(error.message);
      setDirection(null);
    }
  });

  const currentCandidate = candidates?.[currentIndex];

  const handleSwipe = (liked: boolean) => {
    if (!currentCandidate) return;
    setDirection(liked ? "right" : "left");
    swipeMutation.mutate({ targetUserId: currentCandidate.id, liked });
  };

  const handleDragEnd = (event: any, info: PanInfo) => {
    const threshold = 100;
    if (info.offset.x > threshold) {
      handleSwipe(true);
    } else if (info.offset.x < -threshold) {
      handleSwipe(false);
    }
  };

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
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container flex items-center justify-between h-16">
          <Link href="/app">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Geri
            </Button>
          </Link>
          <h1 className="font-serif text-xl font-bold">Keşfet</h1>
          <Button variant="ghost" size="icon" onClick={() => refetch()}>
            <RefreshCw className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <main className="flex-1 container py-6 flex flex-col items-center justify-center">
        {isLoading ? (
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
            <p className="text-muted-foreground">Eşleşmeler yükleniyor...</p>
          </div>
        ) : !candidates || candidates.length === 0 ? (
          <Card className="w-full max-w-md">
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-10 h-10 text-muted-foreground" />
              </div>
              <h2 className="font-serif text-xl font-bold mb-2">Şu an kimse yok</h2>
              <p className="text-muted-foreground mb-4">
                Kriterlere uyan kullanıcı bulunamadı. Daha fazla kitap ekleyerek eşleşme şansınızı artırabilirsiniz.
              </p>
              <Link href="/app/add-book">
                <Button>Kitap Ekle</Button>
              </Link>
            </CardContent>
          </Card>
        ) : currentIndex >= candidates.length ? (
          <Card className="w-full max-w-md">
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Heart className="w-10 h-10 text-primary" />
              </div>
              <h2 className="font-serif text-xl font-bold mb-2">Hepsi bu kadar!</h2>
              <p className="text-muted-foreground mb-4">
                Şimdilik tüm profilleri gördünüz. Daha sonra tekrar kontrol edin.
              </p>
              <Button onClick={() => { setCurrentIndex(0); refetch(); }}>
                Yenile
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="w-full max-w-md">
            {/* Card Stack */}
            <div className="relative h-[500px] mb-6">
              <AnimatePresence>
                {currentCandidate && (
                  <motion.div
                    key={currentCandidate.id}
                    className="absolute inset-0"
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ 
                      scale: 1, 
                      opacity: 1,
                      x: direction === "left" ? -300 : direction === "right" ? 300 : 0,
                      rotate: direction === "left" ? -20 : direction === "right" ? 20 : 0
                    }}
                    exit={{ 
                      x: direction === "left" ? -500 : 500,
                      opacity: 0,
                      rotate: direction === "left" ? -30 : 30
                    }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    onDragEnd={handleDragEnd}
                    whileDrag={{ cursor: "grabbing" }}
                  >
                    <Card className="h-full overflow-hidden shadow-2xl cursor-grab active:cursor-grabbing">
                      {/* Profile Image */}
                      <div className="h-2/3 bg-gradient-to-br from-primary/20 to-accent/20 relative">
                        {currentCandidate.profilePhotoUrl ? (
                          <img 
                            src={currentCandidate.profilePhotoUrl} 
                            alt={currentCandidate.name || "Profil"} 
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <BookOpen className="w-24 h-24 text-primary/30" />
                          </div>
                        )}
                        
                        {/* Overlay gradient */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                        
                        {/* Name and info */}
                        <div className="absolute bottom-4 left-4 right-4 text-white">
                          <h2 className="font-serif text-2xl font-bold">
                            {currentCandidate.name || "Anonim"}
                          </h2>
                          <div className="flex items-center gap-4 mt-1 text-sm text-white/80">
                            <span className="flex items-center gap-1">
                              <Heart className="w-4 h-4" />
                              %{currentCandidate.commonBooksPercentage?.toFixed(0)} Uyum
                            </span>
                            <span className="flex items-center gap-1">
                              <BookOpen className="w-4 h-4" />
                              {currentCandidate.books?.length || 0} Kitap
                            </span>
                          </div>
                        </div>
                        
                        {/* Swipe indicators */}
                        <AnimatePresence>
                          {direction === "right" && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.5 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0 }}
                              className="absolute top-8 left-8 px-4 py-2 bg-green-500 text-white font-bold rounded-lg rotate-[-20deg] border-4 border-white"
                            >
                              BEĞENDİM
                            </motion.div>
                          )}
                          {direction === "left" && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.5 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0 }}
                              className="absolute top-8 right-8 px-4 py-2 bg-red-500 text-white font-bold rounded-lg rotate-[20deg] border-4 border-white"
                            >
                              GEÇ
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                      
                      {/* Profile Details */}
                      <CardContent className="h-1/3 p-4 overflow-y-auto">
                        <div className="flex items-center gap-2 mb-3">
                          <Star className="w-4 h-4 text-yellow-500" />
                          <span className="text-sm">{currentCandidate.trustPoints} Güven Puanı</span>
                        </div>
                        
                        {currentCandidate.books && currentCandidate.books.length > 0 && (
                          <div>
                            <p className="text-sm font-medium mb-2">Okuduğu Kitaplar:</p>
                            <div className="flex flex-wrap gap-2">
                              {currentCandidate.books.map((book: { title: string }, i: number) => (
                                <span 
                                  key={i} 
                                  className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full"
                                >
                                  {book.title}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center gap-6">
              <Button
                variant="outline"
                size="lg"
                className="w-16 h-16 rounded-full border-2 border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                onClick={() => handleSwipe(false)}
                disabled={swipeMutation.isPending}
              >
                <X className="w-8 h-8" />
              </Button>
              
              <Button
                size="lg"
                className="w-16 h-16 rounded-full bg-green-500 hover:bg-green-600"
                onClick={() => handleSwipe(true)}
                disabled={swipeMutation.isPending}
              >
                <Heart className="w-8 h-8" />
              </Button>
            </div>
            
            <p className="text-center text-sm text-muted-foreground mt-4">
              Kartı sola veya sağa sürükleyebilirsiniz
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
