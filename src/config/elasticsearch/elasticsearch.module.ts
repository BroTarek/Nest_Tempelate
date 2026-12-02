import { DynamicModule, Inject, Module, OnApplicationShutdown } from "@nestjs/common";
import { Client } from "@elastic/elasticsearch";
import { AsyncModuleOptions } from "../async-module-options";

export const ELASTICSEARCH_CLIENT = Symbol("ELASTICSEARCH_CLIENT");

export interface ElasticsearchModuleOptions {
  node: string;
  apiKey?: string;
}

@Module({})
export class ElasticsearchModule implements OnApplicationShutdown {
  constructor(@Inject(ELASTICSEARCH_CLIENT) private readonly client: Client) {}

  static registerAsync(options: AsyncModuleOptions<ElasticsearchModuleOptions>): DynamicModule {
    return {
      module: ElasticsearchModule,
      imports: options.imports ?? [],
      providers: [
        {
          provide: ELASTICSEARCH_CLIENT,
          inject: options.inject ?? [],
          useFactory: async (...args: unknown[]) => {
            const { node, apiKey } = await options.useFactory(...args);
            return new Client({ node, auth: apiKey ? { apiKey } : undefined });
          },
        },
      ],
      exports: [ELASTICSEARCH_CLIENT],
    };
  }

  async onApplicationShutdown(): Promise<void> {
    await this.client.close();
  }
}
