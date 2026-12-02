import { randomUUID } from "crypto";
import { extname } from "path";
import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { StorageService, StoredFile } from "../../core/interfaces/storage.interface";
import { S3_CLIENT } from "../../config/s3/s3.module";

@Injectable()
export class S3StorageService implements StorageService {
  private readonly bucket: string;

  constructor(
    @Inject(S3_CLIENT) private readonly s3: S3Client,
    config: ConfigService,
  ) {
    this.bucket = config.getOrThrow<string>("S3_BUCKET");
  }

  async upload(file: Buffer, fileName: string, mimeType: string): Promise<StoredFile> {
    const extension = extname(fileName).toLowerCase().replace(/[^a-z0-9.]/g, "");
    const key = `uploads/${randomUUID()}${extension}`;
    await this.s3.send(
      new PutObjectCommand({ Bucket: this.bucket, Key: key, Body: file, ContentType: mimeType }),
    );
    return { key, url: await this.getSignedUrl(key) };
  }

  async delete(key: string): Promise<void> {
    await this.s3.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
  }

  getSignedUrl(key: string, expiresInSeconds = 3600): Promise<string> {
    return getSignedUrl(this.s3, new GetObjectCommand({ Bucket: this.bucket, Key: key }), {
      expiresIn: expiresInSeconds,
    });
  }
}
