import { Module } from "@nestjs/common";
import { CacheModule } from "./cache/cache.module";
import { EmailModule } from "./email/email.module";
import { MessagingModule } from "./messaging/messaging.module";
import { MonitoringModule } from "./monitoring/monitoring.module";
import { PaymentInfrastructureModule } from "./payment/payment-infrastructure.module";
import { SearchModule } from "./search/search.module";
import { SecurityModule } from "./security/security.module";
import { StorageModule } from "./storage/storage.module";

/**
 * Every adapter module is @Global and binds one or more port tokens (core/tokens.ts).
 * Remove a line to drop an integration; also remove the feature that depends on it:
 *   CacheModule     -> required by auth (refresh tokens) and health check
 *   MessagingModule -> required by watchers/
 *   StorageModule   -> required by files/
 *   PaymentInfrastructureModule -> required by payment/
 *   EmailModule     -> required by queues/mail
 */
@Module({
  imports: [
    SecurityModule,
    CacheModule,
    EmailModule,
    MessagingModule,
    SearchModule,
    StorageModule,
    PaymentInfrastructureModule,
    MonitoringModule,
  ],
})
export class InfrastructureModule {}
