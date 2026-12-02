import { Global, Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { SendGridModule } from "../../config/email/sendgrid.module";
import { EmailService } from "../../core/interfaces/email.interface";
import { EMAIL_SERVICE } from "../../core/tokens";
import { ConsoleEmailService } from "./console-email.service";
import { SendGridEmailService } from "./sendgrid-email.service";

@Global()
@Module({
  imports: [
    SendGridModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({ apiKey: config.get<string>("SENDGRID_API_KEY") }),
    }),
  ],
  providers: [
    SendGridEmailService,
    ConsoleEmailService,
    {
      provide: EMAIL_SERVICE,
      inject: [ConfigService, SendGridEmailService, ConsoleEmailService],
      useFactory: (
        config: ConfigService,
        sendgrid: SendGridEmailService,
        console: ConsoleEmailService,
      ): EmailService => (config.get("SENDGRID_API_KEY") ? sendgrid : console),
    },
  ],
  exports: [EMAIL_SERVICE],
})
export class EmailModule {}
