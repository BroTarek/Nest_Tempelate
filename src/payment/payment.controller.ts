import {
  BadRequestException,
  Body,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Inject,
  Logger,
  Post,
  RawBodyRequest,
  Req,
} from "@nestjs/common";
import { ApiBearerAuth, ApiExcludeEndpoint, ApiTags } from "@nestjs/swagger";
import { SkipThrottle } from "@nestjs/throttler";
import type { Request } from "express";
import { CurrentUser } from "../core/decorators/current-user.decorator";
import { Public } from "../core/decorators/public.decorator";
import { AuthUser } from "../core/interfaces/auth-user.interface";
import { PaymentIntentResult, PaymentService } from "../core/interfaces/payment.interface";
import { PAYMENT_SERVICE } from "../core/tokens";
import { CreatePaymentIntentDto } from "./dto/create-payment-intent.dto";

@ApiTags("payments")
@Controller({ path: "payments", version: "1" })
export class PaymentController {
  private readonly logger = new Logger(PaymentController.name);

  constructor(@Inject(PAYMENT_SERVICE) private readonly payments: PaymentService) {}

  @ApiBearerAuth()
  @Post("intents")
  createIntent(
    @Body() dto: CreatePaymentIntentDto,
    @CurrentUser() user: AuthUser,
  ): Promise<PaymentIntentResult> {
    return this.payments.createPaymentIntent({
      ...dto,
      metadata: { ...dto.metadata, userId: user.id },
    });
  }

  /** Stripe webhook. Needs the raw body (rawBody: true in main.ts) for signature verification. */
  @Public()
  @SkipThrottle()
  @ApiExcludeEndpoint()
  @Post("webhook")
  @HttpCode(HttpStatus.OK)
  async webhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers("stripe-signature") signature: string,
  ): Promise<{ received: true }> {
    if (!signature || !req.rawBody) throw new BadRequestException("Missing signature or body");
    const event = this.payments.constructWebhookEvent(req.rawBody, signature);

    switch (event.type) {
      case "payment_intent.succeeded":
        // TODO: fulfil the order (mark paid, enqueue receipt email, ...)
        this.logger.log(`Payment succeeded: ${event.id}`);
        break;
      case "payment_intent.payment_failed":
        this.logger.warn(`Payment failed: ${event.id}`);
        break;
      default:
        this.logger.debug(`Unhandled Stripe event ${event.type}`);
    }
    return { received: true };
  }
}
