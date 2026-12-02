import { Logger } from "@nestjs/common";

export abstract class BaseWatcher {
  protected abstract name: string;
  protected isRunning: boolean = false;
  protected readonly logger: Logger;

  constructor() {
    this.logger = new Logger(this.constructor.name);
  }

  // Starts the background monitoring loop
  public abstract start(): Promise<void>;

  // Gracefully shuts down the watcher to prevent data loss
  public async stop(): Promise<void> {
    this.isRunning = false;
    this.logger.log(`Stopped successfully.`);
  }

  protected log(message: string): void {
    this.logger.log(message);
  }
}
