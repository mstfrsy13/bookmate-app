import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft,
  Gift,
  Clock,
  DollarSign,
  ArrowUpRight,
  ArrowDownLeft,
  Loader2,
  BookOpen
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function Transactions() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  
  const { data: transactions, isLoading } = trpc.transaction.list.useQuery(undefined, {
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

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "gift": return <Gift className="w-4 h-4" />;
      case "lend": return <Clock className="w-4 h-4" />;
      case "rent": return <Clock className="w-4 h-4" />;
      case "sell": return <DollarSign className="w-4 h-4" />;
      default: return <BookOpen className="w-4 h-4" />;
    }
  };

  const getTypeName = (type: string) => {
    switch (type) {
      case "gift": return "Hediye";
      case "lend": return "Ödünç";
      case "rent": return "Kiralama";
      case "sell": return "Satış";
      default: return type;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline">Bekliyor</Badge>;
      case "accepted":
        return <Badge variant="secondary">Kabul Edildi</Badge>;
      case "in_progress":
        return <Badge variant="default">Devam Ediyor</Badge>;
      case "completed":
        return <Badge className="bg-green-500">Tamamlandı</Badge>;
      case "cancelled":
        return <Badge variant="destructive">İptal</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const outgoing = transactions?.filter(t => t.sellerId === user.id) || [];
  const incoming = transactions?.filter(t => t.buyerId === user.id) || [];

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
          <h1 className="font-serif text-xl font-bold">İşlemlerim</h1>
          <div className="w-16" />
        </div>
      </header>

      <main className="container py-6">
        {isLoading ? (
          <div className="flex flex-col items-center gap-4 py-12">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
            <p className="text-muted-foreground">İşlemler yükleniyor...</p>
          </div>
        ) : !transactions || transactions.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-10 h-10 text-primary" />
              </div>
              <h2 className="font-serif text-xl font-bold mb-2">Henüz işlem yok</h2>
              <p className="text-muted-foreground mb-4">
                Kitap hediye ederek, ödünç vererek veya satarak işlem geçmişinizi oluşturun.
              </p>
              <Link href="/app/library">
                <Button>Kitaplığıma Git</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="w-full justify-start mb-6">
              <TabsTrigger value="all">
                Tümü ({transactions.length})
              </TabsTrigger>
              <TabsTrigger value="outgoing" className="gap-2">
                <ArrowUpRight className="w-4 h-4" />
                Giden ({outgoing.length})
              </TabsTrigger>
              <TabsTrigger value="incoming" className="gap-2">
                <ArrowDownLeft className="w-4 h-4" />
                Gelen ({incoming.length})
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="all">
              <div className="space-y-4">
                {transactions.map((tx) => (
                  <TransactionCard 
                    key={tx.id} 
                    transaction={tx} 
                    isOutgoing={tx.sellerId === user.id}
                    getTypeIcon={getTypeIcon}
                    getTypeName={getTypeName}
                    getStatusBadge={getStatusBadge}
                  />
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="outgoing">
              <div className="space-y-4">
                {outgoing.map((tx) => (
                  <TransactionCard 
                    key={tx.id} 
                    transaction={tx} 
                    isOutgoing={true}
                    getTypeIcon={getTypeIcon}
                    getTypeName={getTypeName}
                    getStatusBadge={getStatusBadge}
                  />
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="incoming">
              <div className="space-y-4">
                {incoming.map((tx) => (
                  <TransactionCard 
                    key={tx.id} 
                    transaction={tx} 
                    isOutgoing={false}
                    getTypeIcon={getTypeIcon}
                    getTypeName={getTypeName}
                    getStatusBadge={getStatusBadge}
                  />
                ))}
              </div>
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
}

function TransactionCard({ 
  transaction, 
  isOutgoing,
  getTypeIcon,
  getTypeName,
  getStatusBadge
}: { 
  transaction: any;
  isOutgoing: boolean;
  getTypeIcon: (type: string) => React.ReactNode;
  getTypeName: (type: string) => string;
  getStatusBadge: (status: string) => React.ReactNode;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
            isOutgoing ? "bg-blue-500/10 text-blue-500" : "bg-green-500/10 text-green-500"
          }`}>
            {isOutgoing ? <ArrowUpRight className="w-6 h-6" /> : <ArrowDownLeft className="w-6 h-6" />}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              {getTypeIcon(transaction.type)}
              <span className="font-medium">{getTypeName(transaction.type)}</span>
              {getStatusBadge(transaction.status)}
            </div>
            <p className="text-sm text-muted-foreground truncate">
              Kitap ID: {transaction.bookId}
            </p>
            <p className="text-xs text-muted-foreground">
              {new Date(transaction.createdAt).toLocaleDateString("tr-TR", {
                day: "numeric",
                month: "long",
                year: "numeric"
              })}
            </p>
          </div>
          
          {transaction.price && (
            <div className="text-right">
              <p className="font-bold text-primary">{transaction.price} ₺</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
