import { Injectable, Logger } from "@nestjs/common";
import { EmailOptions, EmailService } from "../../core/interfaces/email.interface";

/** Development fallback used when SENDGRID_API_KEY is not set: logs instead of sending. */
@Injectable()
export class ConsoleEmailService implements EmailService {
  private readonly logger = new Logger("Email");

  async send(options: EmailOptions): Promise<void> {
    this.logger.log(`[dev] to=${options.to} subject="${options.subject}"\n${options.text ?? options.html ?? ""}`);
  }
}
