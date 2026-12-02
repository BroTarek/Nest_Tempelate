import { DynamicModule, Inject, Logger, Module, OnApplicationShutdown } from "@nestjs/common";
import * as amqp from "amqp-connection-manager";
import type { AmqpConnectionManager } from "amqp-connection-manager";
import { AsyncModuleOptions } from "../async-module-options";

export const RABBITMQ_CONNECTION = Symbol("RABBITMQ_CONNECTION");

export interface RabbitMQModuleOptions {
  urls: string[];
}

/** amqp-connection-manager reconnects automatically; boot does not fail if RabbitMQ is down. */
@Module({})
export class RabbitMQModule implements OnApplicationShutdown {
  constructor(@Inject(RABBITMQ_CONNECTION) private readonly connection: AmqpConnectionManager) {}

  static registerAsync(options: AsyncModuleOptions<RabbitMQModuleOptions>): DynamicModule {
    const logger = new Logger(RabbitMQModule.name);
    return {
      module: RabbitMQModule,
      imports: options.imports ?? [],
      providers: [
        {
          provide: RABBITMQ_CONNECTION,
          inject: options.inject ?? [],
          useFactory: async (...args: unknown[]) => {
            const { urls } = await options.useFactory(...args);
            const connection = amqp.connect(urls);
            connection.on("connect", () => logger.log("RabbitMQ connected"));
            connection.on("disconnect", ({ err }) =>
              logger.warn(`RabbitMQ disconnected: ${err?.message ?? "unknown reason"}`),
            );
            return connection;
          },
        },
      ],
      exports: [RABBITMQ_CONNECTION],
    };
  }

  async onApplicationShutdown(): Promise<void> {
    await this.connection.close();
  }
}
