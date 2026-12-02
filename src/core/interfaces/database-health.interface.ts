/** Resolves when the active database answers a trivial query; rejects otherwise. */
export type DatabaseHealthCheck = () => Promise<void>;
