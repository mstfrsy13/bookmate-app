import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Heart, ArrowLeft, Loader2, User, Lock } from "lucide-react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

type Step = "phone" | "otp" | "password" | "profile";

export default function Register() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<Step>("phone");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profile, setProfile] = useState({
    name: "",
    birthDate: "",
    gender: "" as "male" | "female" | "other" | ""
  });
  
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
      if (!data.isNewUser) {
        toast.info("Zaten bir hesabınız var. Giriş yapılıyor...");
        setLocation("/login");
      } else {
        toast.success("Telefon doğrulandı!");
        setStep("password");
      }
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });
  
  const registerMutation = trpc.auth.register.useMutation({
    onSuccess: () => {
      toast.success("Hesap oluşturuldu! Profil bilgilerinizi tamamlayın.");
      setStep("profile");
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });
  
  const updateProfileMutation = trpc.user.updateProfile.useMutation({
    onSuccess: () => {
      toast.success("Profil oluşturuldu! Hoş geldiniz!");
      setLocation("/app");
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });
  
  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    // Sadece 10 haneli numara gönder, backend +90 ekleyecek
    const cleanPhone = phoneNumber.replace(/^0/, "").slice(0, 10);
    sendOtpMutation.mutate({ phoneNumber: cleanPhone });
  };
  
  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    // Sadece 10 haneli numara gönder, backend +90 ekleyecek
    const cleanPhone = phoneNumber.replace(/^0/, "").slice(0, 10);
    verifyOtpMutation.mutate({ phoneNumber: cleanPhone, code: otp });
  };
  
  const handleCreatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("Şifre en az 6 karakter olmalı");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Şifreler eşleşmiyor");
      return;
    }
    const cleanPhone = phoneNumber.replace(/^0/, "").slice(0, 10);
    registerMutation.mutate({ phoneNumber: cleanPhone, password, name: "Yeni Kullanıcı" });
  };
  
  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.gender) {
      toast.error("Lütfen cinsiyetinizi seçin");
      return;
    }
    updateProfileMutation.mutate({
      name: profile.name,
      birthDate: profile.birthDate,
      gender: profile.gender as "male" | "female" | "other"
    });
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
              {step === "password" ? (
                <Lock className="w-8 h-8 text-primary-foreground" />
              ) : step === "profile" ? (
                <User className="w-8 h-8 text-primary-foreground" />
              ) : (
                <Heart className="w-8 h-8 text-primary-foreground" />
              )}
            </div>
            <CardTitle className="font-serif text-2xl">
              {step === "phone" && "Kayıt Ol"}
              {step === "otp" && "Doğrulama"}
              {step === "password" && "Şifre Oluştur"}
              {step === "profile" && "Profilinizi Oluşturun"}
            </CardTitle>
            <CardDescription>
              {step === "phone" && "Telefon numaranızla kayıt olun"}
              {step === "otp" && "Telefonunuza gelen kodu girin"}
              {step === "password" && "Güvenli bir şifre oluşturun"}
              {step === "profile" && "Eşleşme için temel bilgilerinizi girin"}
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            {step === "phone" && (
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
            )}
            
            {step === "otp" && (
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
                    "Doğrula"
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
            
            {step === "password" && (
              <form onSubmit={handleCreatePassword} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="password">Şifre</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="En az 6 karakter"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <p className="text-xs text-muted-foreground">En az 6 karakter olmalı</p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Şifreyi Onayla</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Şifrenizi tekrar girin"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={password.length < 6 || password !== confirmPassword || registerMutation.isPending}
                >
                  {registerMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Oluşturuluyor...
                    </>
                  ) : (
                    "Devam Et"
                  )}
                </Button>
              </form>
            )}
            
            {step === "profile" && (
              <form onSubmit={handleCreateProfile} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Adınız</Label>
                  <Input
                    id="name"
                    placeholder="Adınızı girin"
                    value={profile.name}
                    onChange={(e) => setProfile(p => ({ ...p, name: e.target.value }))}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="birthDate">Doğum Tarihi</Label>
                  <Input
                    id="birthDate"
                    type="date"
                    value={profile.birthDate}
                    onChange={(e) => setProfile(p => ({ ...p, birthDate: e.target.value }))}
                    max={new Date(Date.now() - 18 * 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]}
                    required
                  />
                  <p className="text-xs text-muted-foreground">18 yaşından büyük olmalısınız</p>
                </div>
                
                <div className="space-y-2">
                  <Label>Cinsiyet</Label>
                  <RadioGroup 
                    value={profile.gender} 
                    onValueChange={(value) => setProfile(p => ({ ...p, gender: value as any }))}
                    className="flex gap-4"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="male" id="male" />
                      <Label htmlFor="male" className="font-normal">Erkek</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="female" id="female" />
                      <Label htmlFor="female" className="font-normal">Kadın</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="other" id="other" />
                      <Label htmlFor="other" className="font-normal">Diğer</Label>
                    </div>
                  </RadioGroup>
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={!profile.name || !profile.birthDate || !profile.gender || updateProfileMutation.isPending}
                >
                  {updateProfileMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Oluşturuluyor...
                    </>
                  ) : (
                    "Profili Oluştur"
                  )}
                </Button>
              </form>
            )}
            
            {step !== "profile" && (
              <div className="mt-6 text-center text-sm">
                <span className="text-muted-foreground">Zaten hesabınız var mı? </span>
                <Link href="/login" className="text-primary hover:underline">
                  Giriş Yap
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
