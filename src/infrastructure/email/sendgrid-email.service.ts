import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { EmailOptions, EmailService } from "../../core/interfaces/email.interface";
import { SENDGRID_CLIENT, SendGridClient } from "../../config/email/sendgrid.module";

@Injectable()
export class SendGridEmailService implements EmailService {
  constructor(
    @Inject(SENDGRID_CLIENT) private readonly sendgrid: SendGridClient,
    private readonly config: ConfigService,
  ) {}

  async send(options: EmailOptions): Promise<void> {
    await this.sendgrid.send({
      to: options.to,
      from: options.from ?? this.config.getOrThrow<string>("MAIL_FROM"),
      subject: options.subject,
      text: options.text ?? "",
      html: options.html,
    });
  }
}
