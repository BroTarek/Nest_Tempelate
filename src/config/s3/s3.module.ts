import { DynamicModule, Inject, Module, OnApplicationShutdown } from "@nestjs/common";
import { S3Client } from "@aws-sdk/client-s3";
import { AsyncModuleOptions } from "../async-module-options";

export const S3_CLIENT = Symbol("S3_CLIENT");

export interface S3ModuleOptions {
  region: string;
  /** Set for MinIO / LocalStack / R2. */
  endpoint?: string;
  forcePathStyle?: boolean;
  /** Omit to use the default AWS credential chain (IAM role, ~/.aws, env). */
  credentials?: { accessKeyId: string; secretAccessKey: string };
}

@Module({})
export class S3Module implements OnApplicationShutdown {
  constructor(@Inject(S3_CLIENT) private readonly client: S3Client) {}

  static registerAsync(options: AsyncModuleOptions<S3ModuleOptions>): DynamicModule {
    return {
      module: S3Module,
      imports: options.imports ?? [],
      providers: [
        {
          provide: S3_CLIENT,
          inject: options.inject ?? [],
          useFactory: async (...args: unknown[]) => new S3Client(await options.useFactory(...args)),
        },
      ],
      exports: [S3_CLIENT],
    };
  }

  onApplicationShutdown(): void {
    this.client.destroy();
  }
}
