import { Global, Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { StripeModule } from "../../config/stripe/stripe.module";
import { PAYMENT_SERVICE } from "../../core/tokens";
import { StripePaymentService } from "./stripe-payment.service";

@Global()
@Module({
  imports: [
    StripeModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        apiKey: config.get<string>("STRIPE_SECRET_KEY"),
        config: { apiVersion: "2024-06-20" },
      }),
    }),
  ],
  providers: [{ provide: PAYMENT_SERVICE, useClass: StripePaymentService }],
  exports: [PAYMENT_SERVICE],
})
export class PaymentInfrastructureModule {}
