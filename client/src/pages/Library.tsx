import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BookOpen, 
  Plus,
  ArrowLeft,
  CheckCircle,
  Loader2,
  Star
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

type BookType = {
  id: number;
  title: string;
  author: string | null;
  coverImageUrl: string | null;
  isRead: boolean;
  quizPassed: boolean;
  quizScore: number | null;
};

export default function Library() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  
  const { data: books, isLoading } = trpc.book.list.useQuery(undefined, {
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

  const readBooks = books?.filter(b => b.isRead) || [];
  const unreadBooks = books?.filter(b => !b.isRead) || [];

  const BookCard = ({ book }: { book: BookType }) => (
    <Link href={`/app/book/${book.id}`}>
      <Card className="card-hover cursor-pointer overflow-hidden">
        <div className="aspect-[2/3] bg-gradient-to-br from-primary/10 to-accent/10 relative">
          {book.coverImageUrl ? (
            <img 
              src={book.coverImageUrl} 
              alt={book.title} 
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <BookOpen className="w-12 h-12 text-primary/30" />
            </div>
          )}
          {book.quizPassed && (
            <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
              <CheckCircle className="w-4 h-4 text-white" />
            </div>
          )}
        </div>
        <CardContent className="p-3">
          <h3 className="font-medium text-sm truncate">{book.title}</h3>
          <p className="text-xs text-muted-foreground truncate">{book.author}</p>
          {book.quizScore !== null && (
            <div className="flex items-center gap-1 mt-1">
              <Star className="w-3 h-3 text-yellow-500" />
              <span className="text-xs">{book.quizScore}/100</span>
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );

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
          <h1 className="font-serif text-xl font-bold">Kitaplığım</h1>
          <Link href="/app/add-book">
            <Button size="sm" className="gap-2">
              <Plus className="w-4 h-4" />
              Ekle
            </Button>
          </Link>
        </div>
      </header>

      <main className="container py-6">
        {isLoading ? (
          <div className="flex flex-col items-center gap-4 py-12">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
            <p className="text-muted-foreground">Kitaplar yükleniyor...</p>
          </div>
        ) : !books || books.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-10 h-10 text-primary" />
              </div>
              <h2 className="font-serif text-xl font-bold mb-2">Kitaplığınız boş</h2>
              <p className="text-muted-foreground mb-4">
                Kitap ekleyerek eşleşme şansınızı artırın ve okuma yolculuğunuza başlayın.
              </p>
              <Link href="/app/add-book">
                <Button>İlk Kitabınızı Ekleyin</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="w-full justify-start mb-6 overflow-x-auto">
              <TabsTrigger value="all" className="gap-2">
                Tümü ({books.length})
              </TabsTrigger>
              <TabsTrigger value="read" className="gap-2">
                <CheckCircle className="w-4 h-4" />
                Okudum ({readBooks.length})
              </TabsTrigger>
              <TabsTrigger value="unread" className="gap-2">
                <BookOpen className="w-4 h-4" />
                Okunmadı ({unreadBooks.length})
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="all">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {books.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="read">
              {readBooks.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  Henüz okuduğunuz kitap yok
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {readBooks.map((book) => (
                    <BookCard key={book.id} book={book} />
                  ))}
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="unread">
              {unreadBooks.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  Tüm kitaplarınızı okudunuz!
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {unreadBooks.map((book) => (
                    <BookCard key={book.id} book={book} />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
}
