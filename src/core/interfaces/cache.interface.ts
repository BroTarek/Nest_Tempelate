export interface CacheService {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;
  /** Returns true when a key was actually removed (useful for atomic "consume once" semantics). */
  delete(key: string): Promise<boolean>;
  /** Cache-aside helper: return the cached value or compute, store and return it. */
  wrap<T>(key: string, ttlSeconds: number, factory: () => Promise<T>): Promise<T>;
}
