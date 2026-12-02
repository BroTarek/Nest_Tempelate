export interface SearchResult<T> {
  total: number;
  hits: Array<T & { _id: string; _score: number | null }>;
}

export interface SearchService {
  indexDocument<T>(index: string, id: string, document: T): Promise<void>;
  /** `query` is the provider's query DSL (Elasticsearch `query` object). */
  search<T>(
    index: string,
    query: Record<string, unknown>,
    options?: { from?: number; size?: number },
  ): Promise<SearchResult<T>>;
  deleteDocument(index: string, id: string): Promise<void>;
}
