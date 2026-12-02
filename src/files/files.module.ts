import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { MulterModule } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import { FilesController } from "./files.controller";

@Module({
  imports: [
    // Memory storage: files are streamed to S3/Cloudinary, never written to local disk.
    MulterModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        storage: memoryStorage(),
        limits: { fileSize: config.get<number>("UPLOAD_MAX_FILE_SIZE_MB") * 1024 * 1024, files: 1 },
      }),
    }),
  ],
  controllers: [FilesController],
})
export class FilesModule {}
