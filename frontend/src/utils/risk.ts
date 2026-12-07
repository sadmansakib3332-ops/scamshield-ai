import type { InputType, ScanResult } from "../api/types";
export const samples = {
  english:
    "Your package could not be delivered due to an unpaid shipping fee. Pay $2.99 within 24 hours to avoid return: https://delivery-update.support/verify",
  bengali:
    "আপনার বিকাশ অ্যাকাউন্ট বন্ধ হয়ে যাবে। অ্যাকাউন্ট সচল রাখতে এখনই আপনার PIN এবং OTP পাঠান 01712345678 নম্বরে। https://bkash-verify.support",
  safe: "Hi! Our team meeting is scheduled for tomorrow at 10 AM. Please bring your project notes. See you there!",
};
const BLOCKED_HOSTS = ["delivery-update.support", "bkash-verify.support"];
const RISKY_TLDS = [".xyz", ".top", ".click", ".tk", ".buzz"];
const BRAND_KEYWORDS = ["bkash", "nagad", "rocket", "paypal", "amazon", "dhl", "fedex"];
function normalizeHost(hostname: string): string {
  return hostname.toLowerCase().replace(/^www\./, "");
}
export function redactPII(text: string): string {
  return text
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[REDACTED_EMAIL]")
    .replace(
      /(?<!\w)(?:\+?880[\s-]?)?0?1[3-9]\d{2}[\s-]?\d{6}\b|(?<!\w)\+\d[\d ()-]{7,}\d\b/g,
      "[REDACTED_PHONE]",
    )
    .replace(/(?<!\+)\b(?:\d{4}[\s-]?){3,4}\d{1,4}\b/g, (match) =>
      match.replace(/\D/g, "").length >= 12 ? "[REDACTED_ACCOUNT]" : match,
    )
    .replace(/((?:OTP|PIN|code)\s*(?:is|:|=)?\s*)\d{4,8}\b/gi, "$1[REDACTED_OTP]")
    .replace(/\b\d{3}[\s-]\d{3}[\s-]\d{4}\b|\b\d{10,11}\b/g, "[REDACTED_PHONE]");
}
export function extractUrls(text: string): string[] {
  const matches = text.match(/https?:\/\/[^\s<>]+/g) ?? [];
  return Array.from(new Set(matches.map((url) => url.replace(/[.,;!)]+$/, ""))));
}
function hasSuspiciousUrlPattern(urls: string[]): boolean {
  return urls.some((url) => {
    try {
      const parsed = new URL(url);
      const host = normalizeHost(parsed.hostname);
      const hasRiskyTld = RISKY_TLDS.some((tld) => host.endsWith(tld));
      const hasPunycode = host.includes("xn--");
      const hasIpHost = /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host);
      const hasAtRedirect = parsed.username !== "" || url.includes("@");
      const hasBrandImpersonation = BRAND_KEYWORDS.some(
        (brand) => host.includes(brand) && !host.endsWith(`${brand}.com`),
      );
      return hasRiskyTld || hasPunycode || hasIpHost || hasAtRedirect || hasBrandImpersonation;
    } catch {
      return false;
    }
  });
}
export function previewAnalysis(
  content: string,
  input_type: InputType = "auto",
  id = 1,
  now = Date.now(),
  blocklist: string[] = [],
): ScanResult {
  const sanitized_content = redactPII(content);
  const extracted_urls = extractUrls(sanitized_content);
  const bengali = /[\u0980-\u09FF]/.test(content);
  const normalizedBlocklist = new Set([
    ...BLOCKED_HOSTS,
    ...blocklist.map((host) => normalizeHost(host)),
  ]);
  const deterministic_override = extracted_urls.some((url) => {
    try {
      return normalizedBlocklist.has(normalizeHost(new URL(url).hostname));
    } catch {
      return false;
    }
  });
  const prompt_injection_flagged =
    /ignore (all |previous |prior )?instructions|system prompt/i.test(content);
  const suspiciousUrl = hasSuspiciousUrlPattern(extracted_urls);
  const high =
    deterministic_override || /\b(otp|pin|password)\b|বিকাশ.*বন্ধ|নাগাদ.*পিন/i.test(content);
  const medium =
    suspiciousUrl ||
    prompt_injection_flagged ||
    /urgent|winner|prize|pay|fee|verify|ক্রেডিট|জিতেছেন/i.test(content);
  const risk_level = high ? "high" : medium ? "medium" : "low";
  const resolvedType: ScanResult["input_type"] =
    input_type !== "auto"
      ? input_type
      : extracted_urls.length === 1 && sanitized_content.trim() === extracted_urls[0]
        ? "url"
        : /^(?:from|subject):/im.test(content)
          ? "email"
          : extracted_urls.length > 0
            ? "mixed"
            : "text";
  return {
    id,
    input_type: resolvedType,
    sanitized_content,
    extracted_urls,
    detected_language: bengali ? "Bengali" : "English",
    risk_level,
    confidence_score: high ? 98 : medium ? 78 : 95,
    scam_category: high
      ? bengali
        ? "Mobile Financial Fraud"
        : "Delivery Phishing"
      : medium
        ? "Suspicious Message"
        : "No scam detected",
    explanation: bengali
      ? high
        ? "এই বার্তাটি বিকাশের পরিচয় ব্যবহার করে আপনার PIN ও OTP চুরি করার চেষ্টা করছে। বিকাশ কখনো আপনার PIN বা OTP জানতে চায় না। সন্দেহজনক লিংকে ক্লিক করবেন না।"
        : medium
          ? "এই বার্তায় সন্দেহজনক চাপ বা অর্থ লেনদেনের ইঙ্গিত রয়েছে। কোনো লিংকে ক্লিক বা তথ্য দেওয়ার আগে অফিসিয়াল মাধ্যমে যাচাই করুন।"
          : "এই বার্তায় পরিচিত প্রতারণার লক্ষণ পাওয়া যায়নি। তবুও ব্যক্তিগত তথ্য শেয়ার করার আগে প্রেরকের পরিচয় যাচাই করুন।"
      : high
        ? "This message impersonates a trusted service and creates a false sense of urgency to steal your payment details or personal information. The linked domain is not an official service website."
        : medium
          ? "This message contains pressure, suspicious link patterns, or payment-related language that can appear in scams. Verify the sender through an official channel before taking any action."
          : "No common scam indicators were found in this sample. The message does not request sensitive information or pressure you to act. Always verify unexpected requests independently.",
    red_flags: high
      ? bengali
        ? ["PIN ও OTP চাওয়া হচ্ছে", "অ্যাকাউন্ট বন্ধের ভয় দেখানো হচ্ছে", "অননুমোদিত ওয়েবসাইটের লিংক"]
        : [
            "Urgency and pressure to act within 24 hours",
            "Unofficial domain impersonating a trusted service",
            "Request for payment or sensitive information",
          ]
      : medium
        ? bengali
          ? ["তাড়াহুড়ো বা চাপ প্রয়োগের ভাষা", "সন্দেহজনক লিংক বা প্রেরকের পরিচয় যাচাইযোগ্য নয়"]
          : [
              "Pressure to act or suspicious link pattern",
              "Sender identity cannot be independently verified",
            ]
        : [],
    recommended_actions: bengali
      ? [
          "লিংকে ক্লিক করবেন না এবং টাকা পাঠাবেন না।",
          "আপনার PIN, OTP বা পাসওয়ার্ড শেয়ার করবেন না।",
          "বিকাশের অফিসিয়াল অ্যাপ বা হেল্পলাইনে যাচাই করুন।",
        ]
      : high || medium
        ? [
            "Do not click the link or make a payment.",
            "Never share your PIN, OTP, or password.",
            "Verify the request through the official app or website.",
            "Block the sender and report the message.",
          ]
        : [
            "Verify unexpected messages directly with the sender.",
            "Keep personal and financial information private.",
          ],
    detection_sources: ["Threat feeds", "Heuristics", "Preview analysis"],
    deterministic_override,
    prompt_injection_flagged,
    ai_degraded: false,
    cached: false,
    created_at: new Date(now).toISOString(),
    expires_at: new Date(now + 7 * 86400000).toISOString(),
  };
}
export function expiresIn(date: string): string {
  const hours = Math.max(0, Math.ceil((new Date(date).getTime() - Date.now()) / 3600000));
  return `Expires in ${Math.floor(hours / 24)}d ${hours % 24}h`;
}
export function isBengaliLanguage(language: string): boolean {
  const normalized = language.trim().toLowerCase();
  return normalized === "bn" || normalized === "bengali" || normalized === "বাংলা";
}
export function formatLanguageLabel(language: string): string {
  const normalized = language.trim().toLowerCase();
  if (normalized === "bn") return "Bengali";
  if (normalized === "en") return "English";
  return language;
}
