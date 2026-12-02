export interface EmailOptions {
  to: string;
  from?: string;
  subject: string;
  text?: string;
  html?: string;
}

export interface EmailService {
  send(options: EmailOptions): Promise<void>;
}
