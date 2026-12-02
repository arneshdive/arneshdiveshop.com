import crypto from 'crypto';
import type {
  PaymentProvider,
  CreateTransactionInput,
  CreateTransactionResult,
  WebhookPayload,
  PaymentStatusType,
} from './types';

// Local type for Midtrans transaction request
// The midtrans-client package doesn't export types properly
interface TransactionRequestBody {
  transaction_details: {
    order_id: string;
    gross_amount: number;
  };
  customer_details?: {
    email?: string;
    phone?: string;
    first_name?: string;
    last_name?: string;
    billing_address?: {
      address?: string;
      city?: string;
      postal_code?: string;
      country_code?: string;
    };
  };
  item_details?: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
  }>;
  enabled_payments?: string[];
  callbacks?: {
    finish: string;
  };
  expiry?: {
    unit: string;
    duration: number;
  };
}

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { Snap, CoreApi } = require('midtrans-client');

/** How long a Snap transaction stays payable. Also stored as payments.expiredAt. */
export const MIDTRANS_EXPIRY_HOURS = 24;

/**
 * Midtrans sends timestamps as "YYYY-MM-DD HH:mm:ss" in Jakarta time (WIB, UTC+7)
 * with no offset. Returns null for anything unparseable.
 */
export function parseMidtransTime(value: unknown): Date | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  const date = new Date(`${value.trim().replace(' ', 'T')}+07:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Normalized result of Midtrans' GET /v2/<order_id>/status.
 */
export interface MidtransTransactionStatus {
  orderId: string;
  transactionStatus: string;
  statusCode: string | undefined;
  paymentType: string | undefined;
  transactionId: string | undefined;
  grossAmount: string | undefined;
  fraudStatus: string | undefined;
  transactionTime: Date | null;
  settlementTime: Date | null;
  expiryTime: Date | null;
  vaNumbers: { bank: string; va_number: string }[] | undefined;
  permataVaNumber: string | undefined;
  billKey: string | undefined;
  billerCode: string | undefined;
}

/**
 * Map a raw Midtrans HTTP notification body (snake_case, as Midtrans sends it)
 * to our WebhookPayload. Returns null when required fields are missing.
 */
export function parseMidtransNotification(body: unknown): WebhookPayload | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : undefined);

  const orderId = str(b.order_id);
  const transactionStatus = str(b.transaction_status);
  const grossAmount = str(b.gross_amount);
  const signatureKey = str(b.signature_key);
  if (!orderId || !transactionStatus || !grossAmount || !signatureKey) return null;

  return {
    orderId,
    transactionId: str(b.transaction_id) ?? '',
    transactionStatus,
    paymentType: str(b.payment_type) ?? '',
    grossAmount,
    fraudStatus: str(b.fraud_status),
    statusCode: str(b.status_code),
    signatureKey,
    transactionTime: str(b.transaction_time) ?? '',
  };
}

/**
 * Midtrans Snap API Client
 * Handles transaction creation and webhook verification
 */
class MidtransProvider implements PaymentProvider {
  readonly name = 'midtrans';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private snap: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private coreApi: any;
  private serverKey: string;
  /**
   * Keys accepted for notification signatures. Since 28 Oct 2026 Midtrans signs
   * notifications with a separate "Signature Secret Key" (Settings -> Access Keys),
   * not the Server Key. A previous key can be set too, so notifications keep
   * verifying while the key is being rotated. Falls back to the Server Key for
   * accounts whose keys never diverged.
   */
  private signatureKeys: string[];
  private isProduction: boolean;

  constructor() {
    this.serverKey = process.env.MIDTRANS_SERVER_KEY || '';
    this.isProduction = process.env.MIDTRANS_IS_PRODUCTION === 'true';

    if (!this.serverKey) {
      throw new Error('MIDTRANS_SERVER_KEY is not configured');
    }

    const configuredSignatureKeys = [
      process.env.MIDTRANS_SIGNATURE_KEY,
      process.env.MIDTRANS_SIGNATURE_KEY_PREVIOUS,
    ].filter((k): k is string => !!k && k.trim().length > 0);
    this.signatureKeys = configuredSignatureKeys.length > 0 ? configuredSignatureKeys : [this.serverKey];

    this.snap = new Snap({
      isProduction: this.isProduction,
      serverKey: this.serverKey,
      clientKey: process.env.MIDTRANS_CLIENT_KEY || '',
    });

    this.coreApi = new CoreApi({
      isProduction: this.isProduction,
      serverKey: this.serverKey,
      clientKey: process.env.MIDTRANS_CLIENT_KEY || '',
    });
  }

  /**
   * Create a Snap transaction for the given order
   */
  async createTransaction(input: CreateTransactionInput): Promise<CreateTransactionResult> {
    // Midtrans expects amount in full IDR units (not cents)
    const grossAmount = Math.round(input.amountCents / 100);

    const parameter: TransactionRequestBody = {
      transaction_details: {
        order_id: input.providerOrderId ?? input.orderId,
        gross_amount: grossAmount,
      },
      customer_details: {
        email: input.customerEmail,
        phone: input.customerPhone,
        first_name: input.customerName.split(' ')[0] || input.customerName,
        last_name: input.customerName.split(' ').slice(1).join(' ') || undefined,
        billing_address: input.billingAddress ? {
          address: input.billingAddress.address1 + (input.billingAddress.address2 ? `, ${input.billingAddress.address2}` : ''),
          city: input.billingAddress.city,
          postal_code: input.billingAddress.postalCode,
          country_code: input.billingAddress.country === 'Indonesia' ? 'IDN' : 'IDN',
        } : undefined,
      },
      item_details: input.itemDetails?.map(item => ({
        id: item.id,
        name: item.name,
        price: Math.round(item.price / 100), // Convert cents to IDR units
        quantity: item.quantity,
      })),
      // Enable all supported payment methods
      enabled_payments: [
        'credit_card',
        'bca_va',
        'bni_va',
        'bri_va',
        'cimb_va',
        'other_va',
        'gopay',
        'gopay_partner',
        'ovo',
        'shopeepay',
        'qris',
        'danamon_online',
      ],
      callbacks: {
        finish: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/checkout/callback`,
      },
      expiry: {
        unit: 'hours',
        duration: MIDTRANS_EXPIRY_HOURS,
      },
    };

    try {
      const transaction = await this.snap.createTransaction(parameter);

      if (!transaction.token || !transaction.redirect_url) {
        throw new Error('Invalid response from Midtrans: missing token or redirect_url');
      }

      return {
        token: transaction.token,
        redirectUrl: transaction.redirect_url,
        providerTransactionId: input.providerOrderId ?? input.orderId, // Midtrans uses order_id as transaction reference
      };
    } catch (error) {
      console.error('Midtrans createTransaction error:', error);
      throw error;
    }
  }

  /**
   * Verify webhook signature from Midtrans
   * Uses SHA-512 hash of order_id, status_code, gross_amount, and the signature secret key
   */
  verifyWebhookSignature(payload: WebhookPayload): boolean {
    const { orderId, grossAmount, transactionStatus, signatureKey } = payload;

    // Midtrans signs the status_code it actually sent; only guess it from the
    // transaction status if the notification somehow lacks one.
    const statusCode = payload.statusCode ?? this.getStatusCode(transactionStatus);

    if (typeof signatureKey !== 'string' || signatureKey.length !== 128) {
      return false;
    }

    // SHA-512(order_id + status_code + gross_amount + signature secret key)
    return this.signatureKeys.some((key) => {
      const computed = crypto
        .createHash('sha512')
        .update(`${orderId}${statusCode}${grossAmount}${key}`)
        .digest('hex');
      return crypto.timingSafeEqual(Buffer.from(computed), Buffer.from(signatureKey));
    });
  }

  /**
   * Map Midtrans transaction status to our internal payment status
   */
  mapTransactionStatus(transactionStatus: string, fraudStatus?: string): PaymentStatusType {
    // Handle fraud status first for credit card transactions
    if (fraudStatus === 'deny') {
      return 'failed';
    }
    if (fraudStatus === 'challenge') {
      // Payment is challenged - needs manual verification
      // We treat this as pending for now
      return 'pending';
    }

    switch (transactionStatus) {
      case 'capture':
        // Credit card captured
        return fraudStatus === 'accept' ? 'paid' : 'pending';
      case 'settlement':
        // Payment completed successfully
        return 'paid';
      case 'pending':
        // Awaiting payment
        return 'pending';
      case 'deny':
        // Payment denied by bank/provider
        return 'failed';
      case 'cancel':
        // Transaction cancelled
        return 'cancelled';
      case 'expire':
        // Transaction expired
        return 'expired';
      case 'refund':
        // Transaction refunded
        return 'refunded';
      case 'partial_refund':
        // Partially refunded
        return 'refunded';
      default:
        console.warn(`Unknown Midtrans transaction status: ${transactionStatus}`);
        return 'pending';
    }
  }

  /**
   * Get transaction status from Midtrans' Core API.
   * Returns null when Midtrans has no transaction for this order_id - which is
   * the normal case when the customer never picked a payment method in Snap.
   */
  async getTransactionStatus(orderId: string): Promise<MidtransTransactionStatus | null> {
    let response;
    try {
      response = await this.coreApi.transaction.status(orderId);
    } catch (error) {
      const httpStatus = Number((error as { httpStatusCode?: unknown })?.httpStatusCode);
      if (httpStatus === 404) return null;
      throw error;
    }

    return {
      orderId: response.order_id ?? orderId,
      transactionStatus: response.transaction_status,
      statusCode: response.status_code,
      paymentType: response.payment_type,
      transactionId: response.transaction_id,
      grossAmount: response.gross_amount,
      fraudStatus: response.fraud_status,
      transactionTime: parseMidtransTime(response.transaction_time),
      settlementTime: parseMidtransTime(response.settlement_time),
      expiryTime: parseMidtransTime(response.expiry_time),
      vaNumbers: Array.isArray(response.va_numbers) ? response.va_numbers : undefined,
      permataVaNumber: response.permata_va_number,
      billKey: response.bill_key,
      billerCode: response.biller_code,
    };
  }

  /**
   * Get HTTP status code for transaction status (used in signature verification)
   */
  private getStatusCode(transactionStatus: string): string {
    switch (transactionStatus) {
      case 'capture':
      case 'settlement':
        return '200';
      case 'pending':
        return '201';
      case 'deny':
      case 'cancel':
      case 'expire':
      case 'refund':
        return '202';
      default:
        return '200';
    }
  }
}

// Singleton instance
let midtransProvider: MidtransProvider | null = null;

/**
 * Get the Midtrans provider instance
 */
export function getMidtransProvider(): MidtransProvider {
  if (!midtransProvider) {
    midtransProvider = new MidtransProvider();
  }
  return midtransProvider;
}

// Re-export types
export type { PaymentProvider, CreateTransactionInput, CreateTransactionResult, WebhookPayload, PaymentStatusType };
