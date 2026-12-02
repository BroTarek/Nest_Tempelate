import { Module } from "@nestjs/common";
import { PaymentController } from "./payment.controller";

/** PAYMENT_SERVICE is provided globally by infrastructure/payment. */
@Module({ controllers: [PaymentController] })
export class PaymentModule {}
