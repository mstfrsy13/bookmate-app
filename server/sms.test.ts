import { describe, expect, it, vi, beforeEach } from "vitest";
import { generateOtpCode, createOtpMessage, sendSms } from "./sms";
import axios from "axios";

// Mock axios
vi.mock("axios");
const mockedAxios = vi.mocked(axios);

describe("SMS Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Set environment variables for tests
    process.env.NETGSM_USERNAME = "8503466377";
    process.env.NETGSM_PASSWORD = "7-99B42";
    process.env.NETGSM_HEADER = "HILALEGITIM";
  });

  describe("generateOtpCode", () => {
    it("generates a 6-digit code", () => {
      const code = generateOtpCode();
      expect(code).toMatch(/^\d{6}$/);
    });

    it("generates different codes on each call", () => {
      const codes = new Set();
      for (let i = 0; i < 10; i++) {
        codes.add(generateOtpCode());
      }
      // At least some codes should be different
      expect(codes.size).toBeGreaterThan(1);
    });
  });

  describe("createOtpMessage", () => {
    it("creates a message with the OTP code", () => {
      const message = createOtpMessage("123456");
      expect(message).toContain("123456");
      expect(message).toContain("BookMate");
      expect(message).toContain("dogrulama");
    });
  });

  describe("sendSms", () => {
    it("returns error when credentials are missing", async () => {
      // Clear environment variables
      delete process.env.NETGSM_USERNAME;
      delete process.env.NETGSM_PASSWORD;
      delete process.env.NETGSM_HEADER;

      const result = await sendSms({ phone: "5551234567", message: "Test" });
      expect(result.success).toBe(false);
      expect(result.error).toContain("yapılandırılmamış");
    });

    it("normalizes phone numbers correctly", async () => {
      // Restore env vars
      process.env.NETGSM_USERNAME = "8503466377";
      process.env.NETGSM_PASSWORD = "7-99B42";
      process.env.NETGSM_HEADER = "HILALEGITIM";

      mockedAxios.post.mockResolvedValueOnce({
        data: { code: "00", jobid: "test-job-id", description: "queued" }
      });

      await sendSms({ phone: "+905551234567", message: "Test" });

      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          messages: expect.arrayContaining([
            expect.objectContaining({ no: "5551234567" })
          ])
        }),
        expect.any(Object)
      );
    });

    it("handles successful SMS send", async () => {
      process.env.NETGSM_USERNAME = "8503466377";
      process.env.NETGSM_PASSWORD = "7-99B42";
      process.env.NETGSM_HEADER = "HILALEGITIM";

      mockedAxios.post.mockResolvedValueOnce({
        data: { code: "00", jobid: "17377215342605050417149344", description: "queued" }
      });

      const result = await sendSms({ phone: "5551234567", message: "Test message" });

      expect(result.success).toBe(true);
      expect(result.jobId).toBe("17377215342605050417149344");
    });

    it("handles API error responses", async () => {
      process.env.NETGSM_USERNAME = "8503466377";
      process.env.NETGSM_PASSWORD = "7-99B42";
      process.env.NETGSM_HEADER = "HILALEGITIM";

      mockedAxios.post.mockResolvedValueOnce({
        data: { code: "30", description: "Invalid credentials" }
      });

      const result = await sendSms({ phone: "5551234567", message: "Test" });

      expect(result.success).toBe(false);
      expect(result.error).toContain("30");
    });

    it("sends correct authorization header", async () => {
      process.env.NETGSM_USERNAME = "8503466377";
      process.env.NETGSM_PASSWORD = "7-99B42";
      process.env.NETGSM_HEADER = "HILALEGITIM";

      mockedAxios.post.mockResolvedValueOnce({
        data: { code: "00", jobid: "test-id", description: "queued" }
      });

      await sendSms({ phone: "5551234567", message: "Test" });

      const expectedAuth = "Basic " + Buffer.from("8503466377:7-99B42").toString("base64");
      
      expect(mockedAxios.post).toHaveBeenCalledWith(
        "https://api.netgsm.com.tr/sms/rest/v2/send",
        expect.any(Object),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: expectedAuth
          })
        })
      );
    });

    it("sends correct iysfilter parameter", async () => {
      process.env.NETGSM_USERNAME = "8503466377";
      process.env.NETGSM_PASSWORD = "7-99B42";
      process.env.NETGSM_HEADER = "HILALEGITIM";

      mockedAxios.post.mockResolvedValueOnce({
        data: { code: "00", jobid: "test-id", description: "queued" }
      });

      await sendSms({ phone: "5551234567", message: "Test" });

      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          iysfilter: "0"
        }),
        expect.any(Object)
      );
    });
  });
});
