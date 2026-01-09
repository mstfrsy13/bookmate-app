import axios from "axios";

const NETGSM_API_URL = "https://api.netgsm.com.tr/sms/rest/v2/send";

interface SendSmsParams {
  phone: string;
  message: string;
}

interface NetgsmResponse {
  code: string;
  jobid?: string;
  description?: string;
  error?: string;
}

/**
 * Netgsm API kullanarak SMS gönderir
 * @param phone - Telefon numarası (5XX formatında veya +90 ile başlayan)
 * @param message - Gönderilecek mesaj
 * @returns Başarı durumu ve jobid
 */
export async function sendSms({ phone, message }: SendSmsParams): Promise<{ success: boolean; jobId?: string; error?: string }> {
  const username = process.env.NETGSM_USERNAME;
  const password = process.env.NETGSM_PASSWORD;
  const header = process.env.NETGSM_HEADER;

  if (!username || !password || !header) {
    console.error("[SMS] Netgsm credentials not configured");
    return { success: false, error: "SMS servisi yapılandırılmamış" };
  }

  // Telefon numarasını normalize et (sadece rakamlar, başında 0 olmadan)
  let normalizedPhone = phone.replace(/\D/g, "");
  if (normalizedPhone.startsWith("90")) {
    normalizedPhone = normalizedPhone.substring(2);
  }
  if (normalizedPhone.startsWith("0")) {
    normalizedPhone = normalizedPhone.substring(1);
  }

  const data = {
    msgheader: header,
    messages: [
      {
        msg: message,
        no: normalizedPhone,
      },
    ],
    encoding: "TR",
    iysfilter: "0",
    partnercode: "",
  };

  try {
    const response = await axios.post<NetgsmResponse>(NETGSM_API_URL, data, {
      headers: {
        "Content-Type": "application/json",
        Authorization: "Basic " + Buffer.from(`${username}:${password}`).toString("base64"),
      },
      timeout: 30000,
    });

    console.log("[SMS] Netgsm response:", response.data);

    if (response.data.code === "00") {
      return { success: true, jobId: response.data.jobid };
    } else {
      return { 
        success: false, 
        error: `Netgsm error: ${response.data.code} - ${response.data.description || response.data.error}` 
      };
    }
  } catch (error: any) {
    console.error("[SMS] Error sending SMS:", error.message);
    return { success: false, error: error.message };
  }
}

/**
 * OTP kodu oluşturur (6 haneli)
 */
export function generateOtpCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * OTP mesajı oluşturur
 */
export function createOtpMessage(code: string): string {
  return `BookMate dogrulama kodunuz: ${code}. Bu kodu kimseyle paylasmayiniz. Kod 5 dakika gecerlidir.`;
}
