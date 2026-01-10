import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Heart, ArrowLeft, Loader2, Eye, EyeOff } from "lucide-react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Login() {
  const [, setLocation] = useLocation();
  const [mode, setMode] = useState<"password" | "forgot">("password");
  const [step, setStep] = useState<"phone" | "otp" | "newPassword">("phone");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  // Normal login with password
  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: () => {
      toast.success("Giriş başarılı!");
      setLocation("/app");
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });
  
  // Send OTP for password reset
  const sendOtpMutation = trpc.auth.sendOtp.useMutation({
    onSuccess: () => {
      toast.success("Doğrulama kodu gönderildi");
      setStep("otp");
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });
  
  // Verify OTP
  const verifyOtpMutation = trpc.auth.verifyOtp.useMutation({
    onSuccess: (data) => {
      if (data.isNewUser) {
        toast.info("Hesabınız bulunamadı. Lütfen kayıt olun.");
        setLocation("/register");
      } else {
        setStep("newPassword");
      }
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });
  
  // Reset password
  const resetPasswordMutation = trpc.auth.resetPassword.useMutation({
    onSuccess: () => {
      toast.success("Şifreniz başarıyla değiştirildi!");
      setMode("password");
      setStep("phone");
      setPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setOtp("");
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });
  
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Sadece 10 haneli numara gönder, backend +90 ekleyecek
    const cleanPhone = phoneNumber.replace(/^0/, "").slice(0, 10);
    loginMutation.mutate({ phoneNumber: cleanPhone, password });
  };
  
  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    // Sadece 10 haneli numara gönder, backend +90 ekleyecek
    const cleanPhone = phoneNumber.replace(/^0/, "").slice(0, 10);
    sendOtpMutation.mutate({ phoneNumber: cleanPhone, purpose: "reset_password" });
  };
  
  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    // Sadece 10 haneli numara gönder, backend +90 ekleyecek
    const cleanPhone = phoneNumber.replace(/^0/, "").slice(0, 10);
    verifyOtpMutation.mutate({ phoneNumber: cleanPhone, code: otp });
  };
  
  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Şifreler eşleşmiyor");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("Şifre en az 6 karakter olmalı");
      return;
    }
    // Sadece 10 haneli numara gönder, backend +90 ekleyecek
    const cleanPhone = phoneNumber.replace(/^0/, "").slice(0, 10);
    resetPasswordMutation.mutate({ phoneNumber: cleanPhone, newPassword });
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
            <CardTitle className="font-serif text-2xl">
              {mode === "password" ? "Hoş Geldiniz" : "Şifre Sıfırlama"}
            </CardTitle>
            <CardDescription>
              {mode === "password" 
                ? "Telefon numaranız ve şifrenizle giriş yapın"
                : step === "phone"
                  ? "Telefon numaranızı girin"
                  : step === "otp"
                    ? "Telefonunuza gelen kodu girin"
                    : "Yeni şifrenizi belirleyin"}
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            {mode === "password" ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefon Numarası</Label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-input bg-muted text-sm text-muted-foreground">
                      +90
                    </span>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="5XX XXX XX XX"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                      className="rounded-l-none"
                      required
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="password">Şifre</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={loginMutation.isPending}
                >
                  {loginMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  Giriş Yap
                </Button>
                
                <Button
                  type="button"
                  variant="link"
                  className="w-full text-sm"
                  onClick={() => {
                    setMode("forgot");
                    setStep("phone");
                  }}
                >
                  Şifremi Unuttum
                </Button>
              </form>
            ) : step === "phone" ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefon Numarası</Label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-input bg-muted text-sm text-muted-foreground">
                      +90
                    </span>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="5XX XXX XX XX"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                      className="rounded-l-none"
                      required
                    />
                  </div>
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={sendOtpMutation.isPending}
                >
                  {sendOtpMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  Doğrulama Kodu Gönder
                </Button>
                
                <Button
                  type="button"
                  variant="link"
                  className="w-full text-sm"
                  onClick={() => setMode("password")}
                >
                  Giriş Sayfasına Dön
                </Button>
              </form>
            ) : step === "otp" ? (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="space-y-2">
                  <Label>Doğrulama Kodu</Label>
                  <InputOTP
                    maxLength={6}
                    value={otp}
                    onChange={(value) => setOtp(value)}
                  >
                    <InputOTPGroup className="justify-center w-full">
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                      <InputOTPSlot index={3} />
                      <InputOTPSlot index={4} />
                      <InputOTPSlot index={5} />
                    </InputOTPGroup>
                  </InputOTP>
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={otp.length !== 6 || verifyOtpMutation.isPending}
                >
                  {verifyOtpMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  Doğrula
                </Button>
                
                <Button
                  type="button"
                  variant="link"
                  className="w-full text-sm"
                  onClick={() => setStep("phone")}
                >
                  Geri
                </Button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="newPassword">Yeni Şifre</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    placeholder="En az 6 karakter"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Şifre Tekrar</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Şifrenizi tekrar girin"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={resetPasswordMutation.isPending}
                >
                  {resetPasswordMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  Şifreyi Değiştir
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
      
      <footer className="p-4 text-center">
        <p className="text-sm text-muted-foreground">
          Hesabınız yok mu?{" "}
          <Link href="/register" className="text-primary hover:underline">
            Kayıt Ol
          </Link>
        </p>
      </footer>
    </div>
  );
}
