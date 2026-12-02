export interface CreatePaymentIntentInput {
  /** Amount in the smallest currency unit (e.g. cents). */
  amount: number;
  currency: string;
  metadata?: Record<string, string>;
}

export interface PaymentIntentResult {
  id: string;
  clientSecret: string;
}

export interface PaymentWebhookEvent {
  id: string;
  type: string;
  data: unknown;
}

export interface PaymentService {
  createPaymentIntent(input: CreatePaymentIntentInput): Promise<PaymentIntentResult>;
  refundPayment(paymentIntentId: string): Promise<void>;
  /** Verifies the provider signature and parses the raw webhook body. */
  constructWebhookEvent(rawBody: Buffer, signature: string): PaymentWebhookEvent;
}
