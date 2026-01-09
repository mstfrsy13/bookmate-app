import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft,
  Users,
  BookOpen,
  Coffee,
  AlertTriangle,
  Settings,
  Loader2,
  Search,
  Ban,
  CheckCircle
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminPanel() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  
  const { data: reports, isLoading: reportsLoading } = trpc.admin.getReports.useQuery(undefined, {
    enabled: !!user && user.role === "admin"
  });
  
  const { data: settings } = trpc.admin.getSettings.useQuery(undefined, {
    enabled: !!user && user.role === "admin"
  });
  
  const handleReportMutation = trpc.admin.resolveReport.useMutation({
    onSuccess: () => {
      toast.success("Şikayet işlendi!");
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

  if (user.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
          <Ban className="w-10 h-10 text-destructive" />
        </div>
        <h1 className="font-serif text-2xl font-bold mb-2">Erişim Engellendi</h1>
        <p className="text-muted-foreground text-center mb-4">
          Bu sayfaya erişim yetkiniz bulunmamaktadır.
        </p>
        <Link href="/app">
          <Button>Ana Sayfaya Dön</Button>
        </Link>
      </div>
    );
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
          <h1 className="font-serif text-xl font-bold">Admin Paneli</h1>
          <Badge variant="destructive">Admin</Badge>
        </div>
      </header>

      <main className="container py-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <Users className="w-6 h-6 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold">-</p>
              <p className="text-xs text-muted-foreground">Kullanıcı</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <BookOpen className="w-6 h-6 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold">-</p>
              <p className="text-xs text-muted-foreground">Kitap</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Coffee className="w-6 h-6 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold">-</p>
              <p className="text-xs text-muted-foreground">Kafe</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <AlertTriangle className="w-6 h-6 text-yellow-500 mx-auto mb-2" />
              <p className="text-2xl font-bold">{reports?.length || 0}</p>
              <p className="text-xs text-muted-foreground">Bekleyen Şikayet</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="reports" className="w-full">
          <TabsList className="w-full justify-start mb-6">
            <TabsTrigger value="reports" className="gap-2">
              <AlertTriangle className="w-4 h-4" />
              Şikayetler
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-2">
              <Settings className="w-4 h-4" />
              Ayarlar
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="reports">
            {reportsLoading ? (
              <div className="flex flex-col items-center gap-4 py-12">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
                <p className="text-muted-foreground">Şikayetler yükleniyor...</p>
              </div>
            ) : !reports || reports.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-10 h-10 text-green-500" />
                  </div>
                  <h2 className="font-serif text-xl font-bold mb-2">Bekleyen şikayet yok</h2>
                  <p className="text-muted-foreground">
                    Tüm şikayetler işlenmiş durumda.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {reports.map((report: any) => (
                  <Card key={report.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline">{report.reason}</Badge>
                            <span className="text-xs text-muted-foreground">
                              {new Date(report.createdAt).toLocaleDateString("tr-TR")}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {report.description || "Açıklama yok"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Şikayet eden: #{report.reporterId} → Şikayet edilen: #{report.reportedId}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleReportMutation.mutate({ 
                              reportId: report.id, 
                              decision: "dismiss" 
                            })}
                            disabled={handleReportMutation.isPending}
                          >
                            Reddet
                          </Button>
                          <Button 
                            size="sm"
                            onClick={() => handleReportMutation.mutate({ 
                              reportId: report.id, 
                              decision: "suspend_week" 
                            })}
                            disabled={handleReportMutation.isPending}
                          >
                            1 Hafta Ban
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Eşleşme Ayarları</CardTitle>
                <CardDescription>
                  Sistem genelinde eşleşme parametrelerini ayarlayın
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Min. Kitap Uyumu (%)</label>
                    <Input 
                      type="number" 
                      defaultValue={settings?.find(s => s.key === 'minBookMatchPercentage')?.value || '30'}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Max. Yaş Farkı</label>
                    <Input 
                      type="number" 
                      defaultValue={settings?.find(s => s.key === 'maxAgeDifference')?.value || '5'}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Max. Mesafe (km)</label>
                    <Input 
                      type="number" 
                      defaultValue={settings?.find(s => s.key === 'maxDistance')?.value || '20'}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Komisyon Oranı (%)</label>
                    <Input 
                      type="number" 
                      defaultValue={settings?.find(s => s.key === 'commissionRate')?.value || '10'}
                      className="mt-1"
                    />
                  </div>
                </div>
                <Button className="w-full">Ayarları Kaydet</Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
