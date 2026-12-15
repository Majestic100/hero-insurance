import type { Receipt } from "@/lib/leads/receipt";

/** Handed from the form to the thank-you page in sessionStorage. */
export const RECEIPT_STORAGE_KEY = "bgf:receipt";

export type StoredReceipt = Receipt & {
  receiptEmail: boolean;
  /**
   * The lead's submission id: lets the thank-you page add the optional
   * "Hvad fik dig til at søge tilbud i dag?" to the same lead. A random
   * UUID only this browser knows; never shown or put in the URL.
   */
  submissionId?: string;
};

/** Reads and removes the receipt; null when missing or malformed. */
export function takeStoredReceipt(): StoredReceipt | null {
  try {
    const raw = sessionStorage.getItem(RECEIPT_STORAGE_KEY);
    sessionStorage.removeItem(RECEIPT_STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<StoredReceipt>;
    if (
      typeof value.reference !== "string" ||
      typeof value.submittedAt !== "string" ||
      typeof value.firstName !== "string" ||
      !Array.isArray(value.insuranceTypes)
    ) {
      return null;
    }
    return {
      reference: value.reference,
      submittedAt: value.submittedAt,
      firstName: value.firstName,
      phone: typeof value.phone === "string" ? value.phone : "",
      email: typeof value.email === "string" ? value.email : "",
      insuranceTypes: value.insuranceTypes.filter((t): t is string => typeof t === "string"),
      receiptEmail: value.receiptEmail === true,
      submissionId: typeof value.submissionId === "string" ? value.submissionId : undefined,
    };
  } catch {
    return null;
  }
}
