import { OnWorkerEvent, Processor, WorkerHost } from "@nestjs/bullmq";
import { Inject, Logger } from "@nestjs/common";
import { Job } from "bullmq";
import { EmailOptions, EmailService } from "../../core/interfaces/email.interface";
import { EMAIL_SERVICE } from "../../core/tokens";
import { MAIL_QUEUE } from "../queue.constants";

/** Consumer: retries with exponential backoff (see defaultJobOptions in QueuesModule). */
@Processor(MAIL_QUEUE, { concurrency: 5 })
export class MailProcessor extends WorkerHost {
  private readonly logger = new Logger(MailProcessor.name);

  constructor(@Inject(EMAIL_SERVICE) private readonly email: EmailService) {
    super();
  }

  async process(job: Job<EmailOptions>): Promise<void> {
    await this.email.send(job.data);
  }

  @OnWorkerEvent("failed")
  onFailed(job: Job<EmailOptions>, error: Error): void {
    this.logger.error(
      `Mail job ${job.id} to ${job.data.to} failed (attempt ${job.attemptsMade}): ${error.message}`,
    );
  }
}
