import { Inject, Injectable, Logger, OnModuleDestroy } from "@nestjs/common";
import type { AmqpConnectionManager, ChannelWrapper } from "amqp-connection-manager";
import type { ConfirmChannel } from "amqplib";
import { MessageBroker, MessageHandler } from "../../core/interfaces/message-broker.interface";
import { RABBITMQ_CONNECTION } from "../../config/rabbitmq/rabbitmq.module";

@Injectable()
export class RabbitMQBrokerService implements MessageBroker, OnModuleDestroy {
  private readonly logger = new Logger(RabbitMQBrokerService.name);
  private readonly channel: ChannelWrapper;

  constructor(@Inject(RABBITMQ_CONNECTION) connection: AmqpConnectionManager) {
    this.channel = connection.createChannel({ json: true });
  }

  async publish<T>(queue: string, message: T): Promise<void> {
    await this.channel.assertQueue(queue, { durable: true });
    await this.channel.sendToQueue(queue, message, { persistent: true });
  }

  /** Setup functions are re-run on every reconnect, so consumers survive broker restarts. */
  async subscribe<T>(queue: string, handler: MessageHandler<T>): Promise<void> {
    await this.channel.addSetup(async (channel: ConfirmChannel) => {
      await channel.assertQueue(queue, { durable: true });
      await channel.prefetch(10);
      await channel.consume(queue, async (msg) => {
        if (!msg) return;
        try {
          await handler(JSON.parse(msg.content.toString()) as T);
          channel.ack(msg);
        } catch (err) {
          this.logger.error(`Handler for "${queue}" failed: ${(err as Error).message}`);
          channel.nack(msg, false, false);
        }
      });
    });
    this.logger.log(`Subscribed to "${queue}"`);
  }

  async onModuleDestroy(): Promise<void> {
    await this.channel.close();
  }
}
