import { Inject, Injectable } from "@nestjs/common";
import { Client, estypes } from "@elastic/elasticsearch";
import { SearchResult, SearchService } from "../../core/interfaces/search.interface";
import { ELASTICSEARCH_CLIENT } from "../../config/elasticsearch/elasticsearch.module";

@Injectable()
export class ElasticsearchService implements SearchService {
  constructor(@Inject(ELASTICSEARCH_CLIENT) private readonly es: Client) {}

  async indexDocument<T>(index: string, id: string, document: T): Promise<void> {
    await this.es.index({ index, id, document });
  }

  async search<T>(
    index: string,
    query: Record<string, unknown>,
    options: { from?: number; size?: number } = {},
  ): Promise<SearchResult<T>> {
    const result = await this.es.search<T>({
      index,
      query: query as estypes.QueryDslQueryContainer,
      from: options.from ?? 0,
      size: options.size ?? 20,
    });
    const total = result.hits.total;
    return {
      total: typeof total === "number" ? total : (total?.value ?? 0),
      hits: result.hits.hits.map((hit) => ({ ...hit._source, _id: hit._id, _score: hit._score ?? null })),
    };
  }

  async deleteDocument(index: string, id: string): Promise<void> {
    await this.es.delete({ index, id }, { ignore: [404] });
  }
}
