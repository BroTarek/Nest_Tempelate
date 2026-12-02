/**
 * DI tokens for every port (interface) in core/interfaces.
 * Features depend on these tokens, never on concrete adapters, so an adapter
 * can be swapped (e.g. S3 -> GCS, SendGrid -> SES) by changing one provider.
 */
export const CACHE_SERVICE = Symbol("CACHE_SERVICE");
export const EMAIL_SERVICE = Symbol("EMAIL_SERVICE");
export const MESSAGE_BROKER = Symbol("MESSAGE_BROKER");
export const PAYMENT_SERVICE = Symbol("PAYMENT_SERVICE");
export const SEARCH_SERVICE = Symbol("SEARCH_SERVICE");
export const STORAGE_SERVICE = Symbol("STORAGE_SERVICE");
export const MEDIA_SERVICE = Symbol("MEDIA_SERVICE");
export const PASSWORD_HASHER = Symbol("PASSWORD_HASHER");
export const DATABASE_HEALTH = Symbol("DATABASE_HEALTH");
export const USER_REPOSITORY = Symbol("USER_REPOSITORY");