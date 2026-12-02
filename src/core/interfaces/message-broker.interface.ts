export type MessageHandler<T> = (message: T) => Promise<void> | void;

export interface MessageBroker {
  publish<T>(queue: string, message: T): Promise<void>;
  /** Handler errors nack the message without requeue (route it to a DLQ via queue policy). */
  subscribe<T>(queue: string, handler: MessageHandler<T>): Promise<void>;
}
