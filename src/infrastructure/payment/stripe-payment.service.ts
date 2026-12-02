import {
  BadRequestException,
  Inject,
  Injectable,
  ServiceUnavailableException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import Stripe from "stripe";
import {
  CreatePaymentIntentInput,
  PaymentIntentResult,
  PaymentService,
  PaymentWebhookEvent,
} from "../../core/interfaces/payment.interface";
import { STRIPE_CLIENT } from "../../config/stripe/stripe.module";

@Injectable()
export class StripePaymentService implements PaymentService {
  constructor(
    @Inject(STRIPE_CLIENT) private readonly stripe: Stripe | null,
    private readonly config: ConfigService,
  ) {}

  async createPaymentIntent(input: CreatePaymentIntentInput): Promise<PaymentIntentResult> {
    const intent = await this.client.paymentIntents.create({
      amount: input.amount,
      currency: input.currency,
      metadata: input.metadata,
      automatic_payment_methods: { enabled: true },
    });
    return { id: intent.id, clientSecret: intent.client_secret ?? "" };
  }

  async refundPayment(paymentIntentId: string): Promise<void> {
    await this.client.refunds.create({ payment_intent: paymentIntentId });
  }

  constructWebhookEvent(rawBody: Buffer, signature: string): PaymentWebhookEvent {
    const secret = this.config.get<string>("STRIPE_WEBHOOK_SECRET");
    if (!secret) throw new ServiceUnavailableException("STRIPE_WEBHOOK_SECRET is not configured");
    try {
      const event = this.client.webhooks.constructEvent(rawBody, signature, secret);
      return { id: event.id, type: event.type, data: event.data.object };
    } catch {
      throw new BadRequestException("Invalid Stripe webhook signature");
    }
  }

  private get client(): Stripe {
    if (!this.stripe) throw new ServiceUnavailableException("Payments are not configured");
    return this.stripe;
  }
}
