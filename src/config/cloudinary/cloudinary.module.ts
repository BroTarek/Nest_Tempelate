import { DynamicModule, Module } from "@nestjs/common";
import { v2 as cloudinary } from "cloudinary";
import { AsyncModuleOptions } from "../async-module-options";

export const CLOUDINARY_CLIENT = Symbol("CLOUDINARY_CLIENT");
export type CloudinaryClient = typeof cloudinary;

export interface CloudinaryModuleOptions {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

@Module({})
export class CloudinaryModule {
  static registerAsync(options: AsyncModuleOptions<CloudinaryModuleOptions>): DynamicModule {
    return {
      module: CloudinaryModule,
      imports: options.imports ?? [],
      providers: [
        {
          provide: CLOUDINARY_CLIENT,
          inject: options.inject ?? [],
          useFactory: async (...args: unknown[]): Promise<CloudinaryClient> => {
            const config = await options.useFactory(...args);
            cloudinary.config({
              cloud_name: config.cloudName,
              api_key: config.apiKey,
              api_secret: config.apiSecret,
              secure: true,
            });
            return cloudinary;
          },
        },
      ],
      exports: [CLOUDINARY_CLIENT],
    };
  }
}
