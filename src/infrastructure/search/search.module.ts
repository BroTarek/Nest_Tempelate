import { Global, Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ElasticsearchModule } from "../../config/elasticsearch/elasticsearch.module";
import { SEARCH_SERVICE } from "../../core/tokens";
import { ElasticsearchService } from "./elasticsearch.service";

@Global()
@Module({
  imports: [
    ElasticsearchModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        node: config.getOrThrow<string>("ELASTICSEARCH_NODE"),
        apiKey: config.get<string>("ELASTICSEARCH_API_KEY"),
      }),
    }),
  ],
  providers: [{ provide: SEARCH_SERVICE, useClass: ElasticsearchService }],
  exports: [SEARCH_SERVICE],
})
export class SearchModule {}
