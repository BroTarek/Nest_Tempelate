import { Global, Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { RabbitMQModule } from "../../config/rabbitmq/rabbitmq.module";
import { MESSAGE_BROKER } from "../../core/tokens";
import { RabbitMQBrokerService } from "./rabbitmq-broker.service";

@Global()
@Module({
  imports: [
    RabbitMQModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({ urls: [config.getOrThrow<string>("RABBITMQ_URL")] }),
    }),
  ],
  providers: [{ provide: MESSAGE_BROKER, useClass: RabbitMQBrokerService }],
  exports: [MESSAGE_BROKER],
})
export class MessagingModule {}
