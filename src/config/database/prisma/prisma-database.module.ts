import { Global, Module } from "@nestjs/common";
import { DATABASE_HEALTH } from "../../../core/tokens";
import { DatabaseHealthCheck } from "../../../core/interfaces/database-health.interface";
import { PrismaService } from "./prisma.service";

@Global()
@Module({
  providers: [
    PrismaService,
    {
      provide: DATABASE_HEALTH,
      inject: [PrismaService],
      useFactory:
        (prisma: PrismaService): DatabaseHealthCheck =>
        async () => {
          await prisma.$queryRaw`SELECT 1`;
        },
    },
  ],
  exports: [PrismaService, DATABASE_HEALTH],
})
export class PrismaDatabaseModule {}
