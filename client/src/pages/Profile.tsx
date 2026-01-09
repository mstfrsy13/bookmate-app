import { useState, useRef } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft,
  User,
  Camera,
  Star,
  BookOpen,
  Heart,
  Loader2,
  Save,
  MapPin
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Profile() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    bio: ""
  });
  
  const { data: books } = trpc.book.list.useQuery(undefined, {
    enabled: !!user
  });
  
  const { data: matches } = trpc.discovery.getMatches.useQuery(undefined, {
    enabled: !!user
  });
  
  const updateProfileMutation = trpc.user.updateProfile.useMutation({
    onSuccess: () => {
      toast.success("Profil güncellendi!");
      setIsEditing(false);
    },
    onError: (error: { message: string }) => {
      toast.error(error.message);
    }
  });
  
  const updateLocationMutation = trpc.user.updateLocation.useMutation({
    onSuccess: () => {
      toast.success("Konum güncellendi!");
    },
    onError: (error: { message: string }) => {
      toast.error(error.message);
    }
  });

  const handleUpdateLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          updateLocationMutation.mutate({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (error) => {
          toast.error("Konum alınamadı: " + error.message);
        }
      );
    } else {
      toast.error("Tarayıcınız konum özelliğini desteklemiyor");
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

  const getMembershipName = () => {
    switch (user.membershipTier) {
      case "kitap_kurdu": return "Kitap Kurdu";
      case "edebiyatci": return "Edebiyatçı";
      case "filozof": return "Filozof";
      default: return "Kitap Kurdu";
    }
  };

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
          <h1 className="font-serif text-xl font-bold">Profilim</h1>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => isEditing ? updateProfileMutation.mutate(formData) : setIsEditing(true)}
          >
            {isEditing ? <Save className="w-4 h-4" /> : "Düzenle"}
          </Button>
        </div>
      </header>

      <main className="container py-6 max-w-2xl mx-auto">
        {/* Profile Header */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              {/* Profile Photo */}
              <div className="relative">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center overflow-hidden">
                  {user.profilePhotoUrl ? (
                    <img 
                      src={user.profilePhotoUrl} 
                      alt={user.name || "Profil"} 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-12 h-12 text-primary/50" />
                  )}
                </div>
                <button 
                  className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera className="w-4 h-4" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                />
              </div>
              
              {/* Profile Info */}
              <div className="flex-1 text-center sm:text-left">
                {isEditing ? (
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData(f => ({ ...f, name: e.target.value }))}
                    className="font-serif text-2xl font-bold mb-2"
                    placeholder="Adınız"
                  />
                ) : (
                  <h2 className="font-serif text-2xl font-bold mb-2">{user.name || "İsimsiz"}</h2>
                )}
                <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                  <Badge variant="secondary">{getMembershipName()}</Badge>
                  <Badge variant="outline" className="gap-1">
                    <Star className="w-3 h-3 text-yellow-500" />
                    {user.trustPoints} Puan
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <BookOpen className="w-6 h-6 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold">{books?.length || 0}</p>
              <p className="text-xs text-muted-foreground">Kitap</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Heart className="w-6 h-6 text-red-500 mx-auto mb-2" />
              <p className="text-2xl font-bold">{matches?.length || 0}</p>
              <p className="text-xs text-muted-foreground">Eşleşme</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Star className="w-6 h-6 text-yellow-500 mx-auto mb-2" />
              <p className="text-2xl font-bold">{user.matchesLeft}</p>
              <p className="text-xs text-muted-foreground">Kalan Hak</p>
            </CardContent>
          </Card>
        </div>

        {/* Location */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Konum
            </CardTitle>
            <CardDescription>
              Yakınındaki kullanıcıları görebilmek için konumunuzu güncelleyin
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={handleUpdateLocation}
              disabled={updateLocationMutation.isPending}
              className="w-full"
            >
              {updateLocationMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Güncelleniyor...
                </>
              ) : (
                <>
                  <MapPin className="w-4 h-4 mr-2" />
                  Konumu Güncelle
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Membership Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Üyelik Bilgileri</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Üyelik Tipi</span>
              <Badge>{getMembershipName()}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Aylık Eşleşme Hakkı</span>
              <span className="font-medium">{user.matchesLeft} kaldı</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Güven Puanı</span>
              <span className="font-medium">{user.trustPoints}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Cüzdan Bakiyesi</span>
              <span className="font-medium">{user.walletBalance} ₺</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Depozito</span>
              <span className="font-medium">{user.depositBalance} ₺</span>
            </div>
            
            {user.membershipTier === "kitap_kurdu" && (
              <Link href="/app/settings">
                <Button className="w-full mt-4">Üyeliği Yükselt</Button>
              </Link>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
