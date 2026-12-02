import { Inject, Injectable } from "@nestjs/common";
import { MediaService, StoredFile } from "../../core/interfaces/storage.interface";
import { CLOUDINARY_CLIENT, CloudinaryClient } from "../../config/cloudinary/cloudinary.module";

@Injectable()
export class CloudinaryMediaService implements MediaService {
  constructor(@Inject(CLOUDINARY_CLIENT) private readonly cloudinary: CloudinaryClient) {}

  /** Uploads the original; the returned URL serves an auto-format / auto-quality variant. */
  upload(file: Buffer, options: { folder?: string } = {}): Promise<StoredFile> {
    return new Promise((resolve, reject) => {
      const stream = this.cloudinary.uploader.upload_stream(
        { folder: options.folder ?? "uploads", resource_type: "auto" },
        (error, result) => {
          if (error || !result) return reject(error ?? new Error("Cloudinary upload failed"));
          resolve({
            key: result.public_id,
            url: this.cloudinary.url(result.public_id, {
              secure: true,
              fetch_format: "auto",
              quality: "auto",
            }),
          });
        },
      );
      stream.end(file);
    });
  }

  async delete(key: string): Promise<void> {
    await this.cloudinary.uploader.destroy(key);
  }
}
