import { InjectQueue } from "@nestjs/bullmq";
import { Injectable } from "@nestjs/common";
import { JobsOptions, Queue } from "bullmq";
import { EmailOptions } from "../../core/interfaces/email.interface";
import { MAIL_QUEUE, MailJob } from "../queue.constants";

/** Producer: features enqueue emails here instead of sending synchronously. */
@Injectable()
export class MailQueueService {
  constructor(@InjectQueue(MAIL_QUEUE) private readonly queue: Queue<EmailOptions>) {}

  async enqueue(email: EmailOptions, options?: JobsOptions): Promise<void> {
    await this.queue.add(MailJob.SEND, email, options);
  }

  enqueueWelcome(user: { email: string; name: string }): Promise<void> {
    return this.enqueue({
      to: user.email,
      subject: "Welcome!",
      text: `Hi ${user.name}, your account has been created.`,
    });
  }
}
