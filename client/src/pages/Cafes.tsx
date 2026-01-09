import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft,
  Coffee,
  MapPin,
  Star,
  Navigation,
  Search,
  Loader2,
  Clock
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";

export default function Cafes() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  
  const { data: cafes, isLoading } = trpc.cafe.list.useQuery(undefined, {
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

  const filteredCafes = cafes?.filter(cafe => 
    cafe.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    cafe.address?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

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
          <h1 className="font-serif text-xl font-bold">Buluşma Noktaları</h1>
          <div className="w-16" />
        </div>
      </header>

      <main className="container py-6">
        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Kafe ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Info Card */}
        <Card className="mb-6 bg-primary/5 border-primary/20">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Coffee className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-medium mb-1">Güvenli Buluşma Noktaları</h3>
                <p className="text-sm text-muted-foreground">
                  Kitap teslimi için anlaşmalı kafelerimizi kullanabilirsiniz. 
                  Bu noktalar güvenli ve halka açık alanlardır.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="flex flex-col items-center gap-4 py-12">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
            <p className="text-muted-foreground">Kafeler yükleniyor...</p>
          </div>
        ) : filteredCafes.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Coffee className="w-10 h-10 text-primary" />
              </div>
              <h2 className="font-serif text-xl font-bold mb-2">
                {searchQuery ? "Sonuç bulunamadı" : "Henüz kafe yok"}
              </h2>
              <p className="text-muted-foreground">
                {searchQuery 
                  ? "Farklı bir arama terimi deneyin" 
                  : "Yakında anlaşmalı kafeler eklenecek"
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredCafes.map((cafe) => (
              <Card key={cafe.id} className="card-hover">
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    {/* Cafe Image */}
                    <div className="w-24 h-24 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {cafe.imageUrl ? (
                        <img 
                          src={cafe.imageUrl} 
                          alt={cafe.name} 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Coffee className="w-10 h-10 text-primary/30" />
                      )}
                    </div>
                    
                    {/* Cafe Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-serif font-bold truncate">{cafe.name}</h3>
                        {cafe.isActive && (
                          <Badge variant="secondary" className="text-xs">Partner</Badge>
                        )}
                      </div>
                      
                      <p className="text-sm text-muted-foreground flex items-center gap-1 mb-2">
                        <MapPin className="w-3 h-3" />
                        <span className="truncate">{cafe.address || "Adres bilgisi yok"}</span>
                      </p>
                      
                      <div className="flex items-center gap-3 text-sm">
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          09:00 - 22:00
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Actions */}
                  <div className="flex gap-2 mt-4">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1 gap-2"
                      onClick={() => {
                        if (cafe.latitude && cafe.longitude) {
                          window.open(
                            `https://www.google.com/maps/dir/?api=1&destination=${cafe.latitude},${cafe.longitude}`,
                            "_blank"
                          );
                        }
                      }}
                    >
                      <Navigation className="w-4 h-4" />
                      Yol Tarifi
                    </Button>
                    <Button size="sm" className="flex-1">
                      Buluşma Ayarla
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
