import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft,
  BookOpen,
  Star,
  CheckCircle,
  Gift,
  Clock,
  DollarSign,
  Loader2,
  Play
} from "lucide-react";
import { Link, useLocation, useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function BookDetail() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const params = useParams<{ bookId: string }>();
  const bookId = parseInt(params.bookId || "0");
  
  const { data: book, isLoading } = trpc.book.getById.useQuery(
    { id: bookId },
    { enabled: !!user && bookId > 0 }
  );

  if (authLoading || isLoading) {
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

  if (!book) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
          <div className="container flex items-center h-16">
            <Link href="/app/library">
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Geri
              </Button>
            </Link>
          </div>
        </header>
        <div className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">Kitap bulunamadı</p>
        </div>
      </div>
    );
  }

  const getStatusBadge = () => {
    switch (book.status) {
      case "gift":
        return <Badge variant="secondary" className="gap-1"><Gift className="w-3 h-3" /> Hediye</Badge>;
      case "lend":
        return <Badge variant="secondary" className="gap-1"><Clock className="w-3 h-3" /> Ödünç</Badge>;
      case "rent":
        return <Badge variant="secondary" className="gap-1"><Clock className="w-3 h-3" /> Kiralık</Badge>;
      case "sell":
        return <Badge variant="secondary" className="gap-1"><DollarSign className="w-3 h-3" /> Satılık</Badge>;
      default:
        return <Badge variant="outline">Özel</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container flex items-center justify-between h-16">
          <Link href="/app/library">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Geri
            </Button>
          </Link>
          <h1 className="font-serif text-xl font-bold truncate max-w-[200px]">{book.title}</h1>
          <div className="w-16" />
        </div>
      </header>

      <main className="container py-6">
        <div className="grid md:grid-cols-3 gap-6">
          {/* Book Cover */}
          <div className="md:col-span-1">
            <div className="aspect-[2/3] bg-gradient-to-br from-primary/10 to-accent/10 rounded-xl overflow-hidden shadow-lg relative">
              {book.coverImageUrl ? (
                <img 
                  src={book.coverImageUrl} 
                  alt={book.title} 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <BookOpen className="w-20 h-20 text-primary/30" />
                </div>
              )}
              {book.quizPassed && (
                <div className="absolute top-3 right-3 w-10 h-10 rounded-full bg-green-500 flex items-center justify-center shadow-lg">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
              )}
            </div>
            
            <div className="mt-4 flex flex-wrap gap-2">
              {getStatusBadge()}
              {book.isRead && (
                <Badge variant="default" className="gap-1">
                  <CheckCircle className="w-3 h-3" /> Okundu
                </Badge>
              )}
              {book.genre && (
                <Badge variant="outline">{book.genre}</Badge>
              )}
            </div>
          </div>
          
          {/* Book Info */}
          <div className="md:col-span-2 space-y-6">
            <div>
              <h1 className="font-serif text-3xl font-bold mb-2">{book.title}</h1>
              <p className="text-xl text-muted-foreground">{book.author || "Bilinmeyen Yazar"}</p>
            </div>
            
            {/* Quiz Status */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Okuma Doğrulama</CardTitle>
              </CardHeader>
              <CardContent>
                {book.quizPassed ? (
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-green-500" />
                    </div>
                    <div>
                      <p className="font-medium text-green-600">Quiz Geçildi!</p>
                      <p className="text-sm text-muted-foreground">
                        Puan: {book.quizScore}/100
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Henüz quiz yapılmadı</p>
                      <p className="text-sm text-muted-foreground">
                        Kitabı okuduğunuzu doğrulamak için quiz'e katılın
                      </p>
                    </div>
                    <Button className="gap-2">
                      <Play className="w-4 h-4" />
                      Quiz Başlat
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Description */}
            {book.description && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Açıklama</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{book.description}</p>
                </CardContent>
              </Card>
            )}
            
            {/* AI Review */}
            {book.aiGeneratedReview && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-500" />
                    AI Değerlendirmesi
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground whitespace-pre-wrap">{book.aiGeneratedReview}</p>
                </CardContent>
              </Card>
            )}
            
            {/* Price Info */}
            {book.price && book.status !== "private" && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Fiyat Bilgisi</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-primary">{book.price} ₺</p>
                  {book.rentDays && (
                    <p className="text-sm text-muted-foreground">
                      Kiralama süresi: {book.rentDays} gün
                    </p>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
