import { useState, useRef } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  ArrowLeft,
  Camera,
  Upload,
  Sparkles,
  Loader2,
  BookOpen,
  Check
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function AddBook() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [step, setStep] = useState<"upload" | "review" | "success">("upload");
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [bookData, setBookData] = useState({
    title: "",
    author: "",
    description: "",
    genre: "",
    aiReview: "",
    coverImageUrl: ""
  });
  const [bookStatus, setBookStatus] = useState<"private" | "gift" | "lend" | "rent" | "sell">("private");
  const [price, setPrice] = useState("");
  const [rentDays, setRentDays] = useState("7");
  const [isRead, setIsRead] = useState(false);
  
  // AI analiz mutation
  const analyzeMutation = trpc.book.analyzeFromImage.useMutation({
    onSuccess: (data) => {
      setBookData({
        title: data.title || "",
        author: data.author || "",
        description: data.description || "",
        genre: data.genre || "",
        aiReview: data.review || "",
        coverImageUrl: data.coverImageUrl || ""
      });
      setIsAnalyzing(false);
      setStep("review");
    },
    onError: (error: { message: string }) => {
      toast.error(error.message);
      setIsAnalyzing(false);
    }
  });
  
  // Kitap ekleme mutation
  const addBookMutation = trpc.book.add.useMutation({
    onSuccess: () => {
      toast.success("Kitap başarıyla eklendi!");
      setStep("success");
    },
    onError: (error: { message: string }) => {
      toast.error(error.message);
    }
  });

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Convert to base64
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      setCoverImage(base64);
      setIsAnalyzing(true);
      
      // Call AI to analyze
      const base64Data = base64.split(',')[1] || base64;
      const mimeType = base64.split(';')[0].split(':')[1] || 'image/jpeg';
      analyzeMutation.mutate({ imageBase64: base64Data, mimeType });
    };
    reader.readAsDataURL(file);
  };
  
  const handleSaveBook = () => {
    addBookMutation.mutate({
      title: bookData.title,
      author: bookData.author || undefined,
      genre: bookData.genre || undefined,
      description: bookData.description || undefined,
      aiGeneratedReview: bookData.aiReview || undefined,
      coverImageUrl: bookData.coverImageUrl || undefined,
      isRead,
      status: bookStatus,
      price: price ? parseFloat(price) : undefined,
      rentDays: bookStatus === "rent" ? parseInt(rentDays) : undefined,
    });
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
          <h1 className="font-serif text-xl font-bold">Kitap Ekle</h1>
          <div className="w-16" />
        </div>
      </header>

      <main className="container py-6 max-w-lg mx-auto">
        {step === "upload" && (
          <Card>
            <CardHeader className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Camera className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="font-serif">Kitap Kapağı Fotoğrafı</CardTitle>
              <CardDescription>
                Kitap kapağının fotoğrafını çekin veya yükleyin. 
                Yapay zeka kitap bilgilerini otomatik olarak çıkaracak.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleFileSelect}
              />
              
              {coverImage ? (
                <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-muted">
                  <img 
                    src={coverImage} 
                    alt="Kitap kapağı" 
                    className="w-full h-full object-cover"
                  />
                  {isAnalyzing && (
                    <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center">
                      <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
                      <p className="text-sm text-muted-foreground">
                        <Sparkles className="w-4 h-4 inline mr-1" />
                        AI kitabı analiz ediyor...
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-[3/4] rounded-lg border-2 border-dashed border-border hover:border-primary/50 transition-colors cursor-pointer flex flex-col items-center justify-center gap-4 bg-muted/30"
                >
                  <Upload className="w-12 h-12 text-muted-foreground" />
                  <div className="text-center">
                    <p className="font-medium">Fotoğraf Yükle</p>
                    <p className="text-sm text-muted-foreground">veya kamera ile çek</p>
                  </div>
                </div>
              )}
              
              {!isAnalyzing && coverImage && (
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => {
                    setCoverImage(null);
                    setBookData({ title: "", author: "", description: "", genre: "", aiReview: "", coverImageUrl: "" });
                  }}
                >
                  Farklı Fotoğraf Seç
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {step === "review" && (
          <Card>
            <CardHeader>
              <CardTitle className="font-serif flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                AI Tarafından Çıkarılan Bilgiler
              </CardTitle>
              <CardDescription>
                Bilgileri kontrol edin ve gerekirse düzenleyin
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {coverImage && (
                <div className="aspect-[3/4] w-32 rounded-lg overflow-hidden bg-muted mx-auto mb-4">
                  <img 
                    src={coverImage} 
                    alt="Kitap kapağı" 
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="title">Kitap Adı</Label>
                <Input 
                  id="title"
                  value={bookData.title}
                  onChange={(e) => setBookData(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="author">Yazar</Label>
                <Input 
                  id="author"
                  value={bookData.author}
                  onChange={(e) => setBookData(prev => ({ ...prev, author: e.target.value }))}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="genre">Tür</Label>
                <Input 
                  id="genre"
                  value={bookData.genre}
                  onChange={(e) => setBookData(prev => ({ ...prev, genre: e.target.value }))}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Açıklama</Label>
                <Textarea 
                  id="description"
                  value={bookData.description}
                  onChange={(e) => setBookData(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                />
              </div>
              
              {bookData.aiReview && (
                <div className="space-y-2">
                  <Label>AI Yorumu</Label>
                  <div className="p-3 bg-primary/5 rounded-lg text-sm">
                    {bookData.aiReview}
                  </div>
                </div>
              )}
              
              <div className="border-t pt-4 space-y-4">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isRead"
                    checked={isRead}
                    onChange={(e) => setIsRead(e.target.checked)}
                    className="rounded"
                  />
                  <Label htmlFor="isRead">Bu kitabı okudum</Label>
                </div>
                
                <div className="space-y-2">
                  <Label>Kitap Durumu</Label>
                  <Select value={bookStatus} onValueChange={(v) => setBookStatus(v as typeof bookStatus)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="private">Özel (Sadece Bende)</SelectItem>
                      <SelectItem value="gift">Hediye Edilebilir</SelectItem>
                      <SelectItem value="lend">Ödünç Verilebilir</SelectItem>
                      <SelectItem value="rent">Kiralanabilir</SelectItem>
                      <SelectItem value="sell">Satılık</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                {(bookStatus === "rent" || bookStatus === "sell") && (
                  <div className="space-y-2">
                    <Label htmlFor="price">Fiyat (TL)</Label>
                    <Input 
                      id="price"
                      type="number"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="0.00"
                    />
                  </div>
                )}
                
                {bookStatus === "rent" && (
                  <div className="space-y-2">
                    <Label htmlFor="rentDays">Kiralama Süresi (Gün)</Label>
                    <Select value={rentDays} onValueChange={setRentDays}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5 Gün</SelectItem>
                        <SelectItem value="6">6 Gün</SelectItem>
                        <SelectItem value="7">7 Gün</SelectItem>
                        <SelectItem value="8">8 Gün</SelectItem>
                        <SelectItem value="9">9 Gün</SelectItem>
                        <SelectItem value="10">10 Gün</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => {
                    setStep("upload");
                    setCoverImage(null);
                  }}
                >
                  Geri
                </Button>
                <Button 
                  className="flex-1"
                  onClick={handleSaveBook}
                  disabled={!bookData.title || addBookMutation.isPending}
                >
                  {addBookMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <BookOpen className="w-4 h-4 mr-2" />
                  )}
                  Kitabı Ekle
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {step === "success" && (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <Check className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="font-serif text-2xl font-bold mb-2">Kitap Eklendi!</h2>
              <p className="text-muted-foreground mb-6">
                Kitabınız başarıyla kütüphanenize eklendi.
              </p>
              <div className="flex gap-2">
                <Link href="/app/library" className="flex-1">
                  <Button variant="outline" className="w-full">
                    Kütüphaneye Git
                  </Button>
                </Link>
                <Button 
                  className="flex-1"
                  onClick={() => {
                    setStep("upload");
                    setCoverImage(null);
                    setBookData({ title: "", author: "", description: "", genre: "", aiReview: "", coverImageUrl: "" });
                    setBookStatus("private");
                    setPrice("");
                    setIsRead(false);
                  }}
                >
                  Başka Kitap Ekle
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
