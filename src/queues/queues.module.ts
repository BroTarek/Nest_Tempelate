import { BullModule } from "@nestjs/bullmq";
import { Global, Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { parseRedisUrl } from "../config/redis/redis-url";
import { MailQueueService } from "./mail/mail-queue.service";
import { MailProcessor } from "./mail/mail.processor";
import { MAIL_QUEUE } from "./queue.constants";

/**
 * BullMQ (Redis-backed) background jobs. To add a queue:
 *   1. add its name to queue.constants.ts
 *   2. BullModule.registerQueue({ name }) below
 *   3. write a producer service (@InjectQueue) and a @Processor (extends WorkerHost)
 * To run workers in a separate process, move the processors into a worker entrypoint.
 */
@Global()
@Module({
  imports: [
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: parseRedisUrl(config.getOrThrow<string>("REDIS_URL")),
        defaultJobOptions: {
          attempts: 3,
          backoff: { type: "exponential", delay: 1000 },
          removeOnComplete: 1000,
          removeOnFail: 5000,
        },
      }),
    }),
    BullModule.registerQueue({ name: MAIL_QUEUE }),
  ],
  providers: [MailQueueService, MailProcessor],
  exports: [MailQueueService],
})
export class QueuesModule {}
