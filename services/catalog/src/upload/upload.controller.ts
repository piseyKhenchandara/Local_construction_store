import { Controller, Post, Body } from '@nestjs/common';
import { UploadService } from './upload.service';

@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('presign')
  getPresignedUrl(@Body() body: { filename: string; contentType: string }) {
    return this.uploadService.getPresignedUrl(body.filename, body.contentType);
  }
}
