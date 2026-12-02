import { Global, Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { CloudinaryModule } from "../../config/cloudinary/cloudinary.module";
import { S3Module } from "../../config/s3/s3.module";
import { MEDIA_SERVICE, STORAGE_SERVICE } from "../../core/tokens";
import { CloudinaryMediaService } from "./cloudinary-media.service";
import { S3StorageService } from "./s3-storage.service";

@Global()
@Module({
  imports: [
    S3Module.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const accessKeyId = config.get<string>("AWS_ACCESS_KEY_ID");
        const secretAccessKey = config.get<string>("AWS_SECRET_ACCESS_KEY");
        return {
          region: config.getOrThrow<string>("AWS_REGION"),
          endpoint: config.get<string>("S3_ENDPOINT"),
          forcePathStyle: config.get<boolean>("S3_FORCE_PATH_STYLE"),
          credentials: accessKeyId && secretAccessKey ? { accessKeyId, secretAccessKey } : undefined,
        };
      },
    }),
    CloudinaryModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        cloudName: config.get<string>("CLOUDINARY_CLOUD_NAME"),
        apiKey: config.get<string>("CLOUDINARY_API_KEY"),
        apiSecret: config.get<string>("CLOUDINARY_API_SECRET"),
      }),
    }),
  ],
  providers: [
    { provide: STORAGE_SERVICE, useClass: S3StorageService },
    { provide: MEDIA_SERVICE, useClass: CloudinaryMediaService },
  ],
  exports: [STORAGE_SERVICE, MEDIA_SERVICE],
})
export class StorageModule {}
