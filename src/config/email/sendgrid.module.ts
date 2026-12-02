import { DynamicModule, Module } from "@nestjs/common";
import * as sgMail from "@sendgrid/mail";
import { AsyncModuleOptions } from "../async-module-options";

export const SENDGRID_CLIENT = Symbol("SENDGRID_CLIENT");
export type SendGridClient = typeof sgMail;

export interface SendGridModuleOptions {
  apiKey?: string;
}

@Module({})
export class SendGridModule {
  static registerAsync(options: AsyncModuleOptions<SendGridModuleOptions>): DynamicModule {
    return {
      module: SendGridModule,
      imports: options.imports ?? [],
      providers: [
        {
          provide: SENDGRID_CLIENT,
          inject: options.inject ?? [],
          useFactory: async (...args: unknown[]): Promise<SendGridClient> => {
            const { apiKey } = await options.useFactory(...args);
            if (apiKey) sgMail.setApiKey(apiKey);
            return sgMail;
          },
        },
      ],
      exports: [SENDGRID_CLIENT],
    };
  }
}
