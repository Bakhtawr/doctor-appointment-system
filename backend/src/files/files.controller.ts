import { Controller, Get, NotFoundException, Param, Res } from '@nestjs/common';
import type { Response } from 'express';
import { existsSync } from 'fs';
import { join } from 'path';
import { UPLOADS_ROOT } from '../uploads.config';

/**
 * Patient documents (CNIC copies, insurance cards, reports, photos) are only served to
 * logged-in users. The global JwtAuthGuard protects this route. The URL matches the paths
 * already stored on patient records ("/uploads/patients/<file>").
 */
@Controller('uploads/patients')
export class FilesController {
  @Get(':filename')
  getPatientFile(@Param('filename') filename: string, @Res() res: Response) {
    // Only plain file names: no slashes, no "..", nothing that could leave the folder.
    if (!/^[A-Za-z0-9_-]+(\.[A-Za-z0-9]+)?$/.test(filename)) {
      throw new NotFoundException();
    }
    const root = join(UPLOADS_ROOT, 'patients');
    if (!existsSync(join(root, filename))) throw new NotFoundException();

    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.sendFile(filename, { root });
  }
}
