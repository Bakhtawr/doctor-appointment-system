import { BadRequestException } from '@nestjs/common';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { randomBytes } from 'crypto';
import { diskStorage } from 'multer';
import { extname, join } from 'path';

/** Uploads live in <backend>/uploads, resolved from the process working directory (run the server from backend/). */
export const UPLOADS_ROOT = join(process.cwd(), 'uploads');

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const IMAGE_TYPES: Record<string, string[]> = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
};
const DOCUMENT_TYPES: Record<string, string[]> = {
  ...IMAGE_TYPES,
  'application/pdf': ['.pdf'],
};

function uploadOptions(
  folder: string,
  allowed: Record<string, string[]>,
): MulterOptions {
  return {
    storage: diskStorage({
      destination: join(UPLOADS_ROOT, folder),
      filename: (_req, file, callback) => {
        // Unguessable name; the extension comes from the checked type list, not from the client.
        const ext = extname(file.originalname).toLowerCase();
        callback(
          null,
          `${file.fieldname}-${randomBytes(16).toString('hex')}${ext}`,
        );
      },
    }),
    limits: { fileSize: MAX_FILE_SIZE },
    fileFilter: (_req, file, callback) => {
      const ext = extname(file.originalname).toLowerCase();
      if (allowed[file.mimetype]?.includes(ext)) {
        callback(null, true);
      } else {
        callback(
          new BadRequestException(
            `${file.fieldname}: only ${Object.values(allowed).flat().join(', ')} files up to 5 MB are allowed.`,
          ),
          false,
        );
      }
    },
  };
}

export const doctorImageUpload = uploadOptions('doctors', IMAGE_TYPES);
export const patientFileUpload = uploadOptions('patients', DOCUMENT_TYPES);
