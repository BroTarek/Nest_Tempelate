import {
  Controller,
  FileTypeValidator,
  Inject,
  ParseFilePipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from "@nestjs/swagger";
import { MediaService, StorageService, StoredFile } from "../core/interfaces/storage.interface";
import { MEDIA_SERVICE, STORAGE_SERVICE } from "../core/tokens";

const FILE_BODY = {
  schema: { type: "object", properties: { file: { type: "string", format: "binary" } } },
};

@ApiTags("files")
@ApiBearerAuth()
@Controller({ path: "files", version: "1" })
export class FilesController {
  constructor(
    @Inject(STORAGE_SERVICE) private readonly storage: StorageService,
    @Inject(MEDIA_SERVICE) private readonly media: MediaService,
  ) {}

  /** Generic file -> S3 (or MinIO). Size limit comes from UPLOAD_MAX_FILE_SIZE_MB. */
  @Post()
  @ApiConsumes("multipart/form-data")
  @ApiBody(FILE_BODY)
  @UseInterceptors(FileInterceptor("file"))
  upload(@UploadedFile(new ParseFilePipe()) file: Express.Multer.File): Promise<StoredFile> {
    return this.storage.upload(file.buffer, file.originalname, file.mimetype);
  }

  /** Images -> Cloudinary, returns an optimised delivery URL. */
  @Post("images")
  @ApiConsumes("multipart/form-data")
  @ApiBody(FILE_BODY)
  @UseInterceptors(FileInterceptor("file"))
  uploadImage(
    @UploadedFile(
      new ParseFilePipe({ validators: [new FileTypeValidator({ fileType: /^image\// })] }),
    )
    file: Express.Multer.File,
  ): Promise<StoredFile> {
    return this.media.upload(file.buffer);
  }
}
