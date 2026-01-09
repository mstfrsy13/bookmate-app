import { useState, useRef } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
    aiReview: ""
  });
  
  const addBookMutation = trpc.book.createFromImage.useMutation({
    onSuccess: () => {
      toast.success("Kitap başarıyla eklendi!");
      setStep("success");
    },
    onError: (error: { message: string }) => {
      toast.error(error.message);
      setIsAnalyzing(false);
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
      // Remove data:image/xxx;base64, prefix
      const base64Data = base64.split(',')[1] || base64;
      const mimeType = base64.split(';')[0].split(':')[1] || 'image/jpeg';
      addBookMutation.mutate({ imageBase64: base64Data, mimeType });
    };
    reader.readAsDataURL(file);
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
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="font-serif text-2xl">AI ile Kitap Ekle</CardTitle>
              <CardDescription>
                Kitap kapağının fotoğrafını çekin veya yükleyin. 
                Yapay zeka kitap bilgilerini otomatik olarak çıkaracak.
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {/* Upload Area */}
              <div 
                className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                {coverImage ? (
                  <div className="relative">
                    <img 
                      src={coverImage} 
                      alt="Kitap kapağı" 
                      className="max-h-64 mx-auto rounded-lg shadow-lg"
                    />
                    {isAnalyzing && (
                      <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center rounded-lg">
                        <Loader2 className="w-8 h-8 animate-spin text-primary mb-2" />
                        <p className="text-sm text-muted-foreground">AI analiz ediyor...</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-2">
                      Kapak fotoğrafını yüklemek için tıklayın
                    </p>
                    <p className="text-xs text-muted-foreground">
                      JPG, PNG veya WEBP formatında
                    </p>
                  </>
                )}
              </div>
              
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleFileSelect}
              />
              
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  className="flex-1 gap-2"
                  onClick={() => {
                    if (fileInputRef.current) {
                      fileInputRef.current.removeAttribute("capture");
                      fileInputRef.current.click();
                    }
                  }}
                >
                  <Upload className="w-4 h-4" />
                  Galeriden Seç
                </Button>
                <Button 
                  className="flex-1 gap-2"
                  onClick={() => {
                    if (fileInputRef.current) {
                      fileInputRef.current.setAttribute("capture", "environment");
                      fileInputRef.current.click();
                    }
                  }}
                >
                  <Camera className="w-4 h-4" />
                  Fotoğraf Çek
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {step === "success" && (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
                <Check className="w-10 h-10 text-green-500" />
              </div>
              <h2 className="font-serif text-2xl font-bold mb-2">Kitap Eklendi!</h2>
              <p className="text-muted-foreground mb-6">
                Kitabınız başarıyla kütüphanenize eklendi. Şimdi okuma quizine katılarak 
                puanınızı artırabilirsiniz.
              </p>
              <div className="flex flex-col gap-3">
                <Link href="/app/library">
                  <Button className="w-full">Kitaplığıma Git</Button>
                </Link>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => {
                    setStep("upload");
                    setCoverImage(null);
                    setIsAnalyzing(false);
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
