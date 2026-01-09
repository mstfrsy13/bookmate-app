import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Heart, ArrowLeft, Loader2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Login() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  
  const sendOtpMutation = trpc.auth.sendOtp.useMutation({
    onSuccess: () => {
      toast.success("Doğrulama kodu gönderildi");
      setStep("otp");
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });
  
  const verifyOtpMutation = trpc.auth.verifyOtp.useMutation({
    onSuccess: (data) => {
      if (data.isNewUser) {
        toast.info("Hesabınız bulunamadı. Lütfen kayıt olun.");
        setLocation("/register");
      } else {
        toast.success("Giriş başarılı!");
        setLocation("/app");
      }
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });
  
  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const formattedPhone = phoneNumber.startsWith("+90") ? phoneNumber : `+90${phoneNumber.replace(/^0/, "")}`;
    sendOtpMutation.mutate({ phoneNumber: formattedPhone });
  };
  
  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const formattedPhone = phoneNumber.startsWith("+90") ? phoneNumber : `+90${phoneNumber.replace(/^0/, "")}`;
    verifyOtpMutation.mutate({ phoneNumber: formattedPhone, code: otp });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="p-4">
        <Link href="/">
          <Button variant="ghost" size="sm" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Geri
          </Button>
        </Link>
      </header>
      
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8 text-primary-foreground" />
            </div>
            <CardTitle className="font-serif text-2xl">Hoş Geldiniz</CardTitle>
            <CardDescription>
              {step === "phone" 
                ? "Telefon numaranızla giriş yapın" 
                : "Telefonunuza gelen kodu girin"}
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            {step === "phone" ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefon Numarası</Label>
                  <div className="flex gap-2">
                    <div className="flex items-center px-3 bg-muted rounded-md border border-input text-sm">
                      +90
                    </div>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="5XX XXX XX XX"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                      className="flex-1"
                    />
                  </div>
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={phoneNumber.length < 10 || sendOtpMutation.isPending}
                >
                  {sendOtpMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Gönderiliyor...
                    </>
                  ) : (
                    "Doğrulama Kodu Gönder"
                  )}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="space-y-2">
                  <Label>Doğrulama Kodu</Label>
                  <div className="flex justify-center">
                    <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                      <InputOTPGroup>
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                        <InputOTPSlot index={3} />
                        <InputOTPSlot index={4} />
                        <InputOTPSlot index={5} />
                      </InputOTPGroup>
                    </InputOTP>
                  </div>
                  <p className="text-sm text-muted-foreground text-center">
                    +90 {phoneNumber} numarasına gönderildi
                  </p>
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={otp.length < 6 || verifyOtpMutation.isPending}
                >
                  {verifyOtpMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Doğrulanıyor...
                    </>
                  ) : (
                    "Giriş Yap"
                  )}
                </Button>
                
                <Button 
                  type="button" 
                  variant="ghost" 
                  className="w-full"
                  onClick={() => setStep("phone")}
                >
                  Numarayı Değiştir
                </Button>
              </form>
            )}
            
            <div className="mt-6 text-center text-sm">
              <span className="text-muted-foreground">Hesabınız yok mu? </span>
              <Link href="/register" className="text-primary hover:underline">
                Kayıt Ol
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
