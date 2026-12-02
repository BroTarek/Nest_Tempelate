import { randomUUID } from "crypto";
import * as fs from "fs";
import * as path from "path";
import { Inject, Injectable, OnApplicationBootstrap, OnApplicationShutdown } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as PDFDocument from "pdfkit";
import { MessageBroker } from "../core/interfaces/message-broker.interface";
import { MESSAGE_BROKER } from "../core/tokens";
import { BaseWatcher } from "./base.watcher";

export const PDF_GENERATION_QUEUE = "pdf_generation_queue";

export interface PdfGenerationMessage {
  id?: string;
  recipient?: string;
  content?: string;
}

/**
 * Consumes PDF jobs from RabbitMQ. Publish with:
 *   broker.publish(PDF_GENERATION_QUEUE, { id, recipient, content })
 */
@Injectable()
export class RabbitMQPdfWatcher
  extends BaseWatcher
  implements OnApplicationBootstrap, OnApplicationShutdown
{
  protected name = "RabbitMQPdfWatcher";
  private readonly outputDir: string;

  constructor(
    @Inject(MESSAGE_BROKER) private readonly broker: MessageBroker,
    config: ConfigService,
  ) {
    super();
    this.outputDir = path.resolve(config.get<string>("PDF_OUTPUT_DIR", "./uploads/pdf"));
  }

  async onApplicationBootstrap(): Promise<void> {
    await this.start();
  }

  async onApplicationShutdown(): Promise<void> {
    await this.stop();
  }

  public async start(): Promise<void> {
    if (this.isRunning) return;
    this.isRunning = true;
    await fs.promises.mkdir(this.outputDir, { recursive: true });

    await this.broker.subscribe<PdfGenerationMessage>(PDF_GENERATION_QUEUE, async (message) => {
      if (!this.isRunning) throw new Error("Watcher is stopping");
      await this.generatePdf(message);
    });
    this.log(`Listening on "${PDF_GENERATION_QUEUE}"`);
  }

  private generatePdf(payload: PdfGenerationMessage): Promise<void> {
    // Sanitise the id: it comes from an external message and ends up in a file path.
    const jobId = String(payload?.id ?? "").replace(/[^a-zA-Z0-9_-]/g, "") || randomUUID();
    const filePath = path.join(this.outputDir, `document_${jobId}.pdf`);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: "A4", margin: 50 });
      const stream = fs.createWriteStream(filePath);
      stream.on("finish", () => {
        this.log(`Generated ${filePath}`);
        resolve();
      });
      stream.on("error", reject);
      doc.pipe(stream);

      doc.fontSize(20).text("Generated Document", { align: "center" }).moveDown();
      doc.fontSize(12).text(`Job ID: ${jobId}`);
      doc.text(`Timestamp: ${new Date().toISOString()}`);
      doc.text(`Recipient: ${payload?.recipient ?? "System Administrator"}`).moveDown();
      doc.fontSize(10).text(payload?.content ?? "Generated asynchronously by RabbitMQPdfWatcher.");
      doc.end();
    });
  }
}
