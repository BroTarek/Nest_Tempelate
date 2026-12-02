import { Module } from "@nestjs/common";
import { RabbitMQPdfWatcher } from "./rabbitmq-pdf.watcher";

/** Long-running consumers. MESSAGE_BROKER comes from the global MessagingModule. */
@Module({
  providers: [RabbitMQPdfWatcher],
  exports: [RabbitMQPdfWatcher],
})
export class WatchersModule {}
