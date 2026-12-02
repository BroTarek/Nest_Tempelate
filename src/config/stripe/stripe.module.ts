import { DynamicModule, Logger, Module } from "@nestjs/common";
import Stripe from "stripe";
import { AsyncModuleOptions } from "../async-module-options";

export const STRIPE_CLIENT = Symbol("STRIPE_CLIENT");

export interface StripeModuleOptions {
  apiKey?: string;
  config?: Stripe.StripeConfig;
}

/** Provides `null` when no API key is set so the app still boots; payment calls then return 503. */
@Module({})
export class StripeModule {
  static registerAsync(options: AsyncModuleOptions<StripeModuleOptions>): DynamicModule {
    return {
      module: StripeModule,
      imports: options.imports ?? [],
      providers: [
        {
          provide: STRIPE_CLIENT,
          inject: options.inject ?? [],
          useFactory: async (...args: unknown[]): Promise<Stripe | null> => {
            const { apiKey, config } = await options.useFactory(...args);
            if (!apiKey) {
              new Logger(StripeModule.name).warn("STRIPE_SECRET_KEY not set: payments disabled");
              return null;
            }
            return new Stripe(apiKey, config);
          },
        },
      ],
      exports: [STRIPE_CLIENT],
    };
  }
}
