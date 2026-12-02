export interface StoredFile {
  key: string;
  url: string;
}

/** Generic object storage (S3, MinIO, GCS...). */
export interface StorageService {
  upload(file: Buffer, fileName: string, mimeType: string): Promise<StoredFile>;
  delete(key: string): Promise<void>;
  getSignedUrl(key: string, expiresInSeconds?: number): Promise<string>;
}

/** Media pipeline with on-the-fly optimisation (Cloudinary, imgix...). */
export interface MediaService {
  upload(file: Buffer, options?: { folder?: string }): Promise<StoredFile>;
  delete(key: string): Promise<void>;
}
